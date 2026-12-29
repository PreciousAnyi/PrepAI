import type { LiveServerMessage, Session } from "@google/genai";

const OUTPUT_RATE = 24000;

interface LiveCallOptions {
  getToken: () => Promise<LiveTokenResult>;
  /** Runs a tool Gemini asked for and returns what to tell it. */
  onTool: (
    name: string,
    args: Record<string, unknown>
  ) => Promise<Record<string, unknown>>;
  onTranscript: (messages: TranscriptMessage[]) => void;
  onSpeaking: (speaking: boolean) => void;
  /** Called once, when a call that had started is over. */
  onEnd: (messages: TranscriptMessage[], seconds: number) => void;
}

/** An error whose message can be shown to the person on the call. */
export class CallError extends Error {}

const toBase64 = (buffer: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buffer)));

const fromBase64 = (data: string) => {
  const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
  return new Int16Array(bytes.buffer, 0, bytes.length >> 1);
};

/** How loud a sound is right now, from 0 to 1. */
const loudness = (analyser?: AnalyserNode) => {
  if (!analyser) return 0;
  const samples = new Float32Array(analyser.fftSize);
  analyser.getFloatTimeDomainData(samples);
  const power = samples.reduce((sum, sample) => sum + sample * sample, 0);
  return Math.min(1, Math.sqrt(power / samples.length) * 5);
};

/** One voice call between the browser and Gemini Live. */
export class LiveCall {
  private context?: AudioContext;
  private stream?: MediaStream;
  private session?: Session;
  private playing = new Set<AudioBufferSourceNode>();
  private playAt = 0;
  private messages: TranscriptMessage[] = [];
  private voiceOut?: AnalyserNode;
  private voiceIn?: AnalyserNode;
  private startedAt = 0;
  private muted = false;
  private started = false;
  private closed = false;
  private hangUpWhenQuiet = false;

  constructor(private options: LiveCallOptions) {}

  /** Must be called straight from a click, or iPhones will block the sound. */
  async start() {
    try {
      this.context = new AudioContext();
      void this.context.resume();
      this.voiceOut = this.context.createAnalyser();
      this.voiceOut.fftSize = 512;
      this.voiceOut.connect(this.context.destination);

      this.stream = await this.openMicrophone();
      this.throwIfClosed();

      const [pass, { GoogleGenAI, Modality }] = await Promise.all([
        this.options.getToken(),
        import("@google/genai"),
        this.context.audioWorklet.addModule("/mic-worklet.js"),
      ]);
      this.throwIfClosed();
      if (!pass.success) throw new CallError(pass.message);

      const gemini = new GoogleGenAI({
        apiKey: pass.token,
        httpOptions: { apiVersion: "v1beta" },
      });
      const session = await gemini.live.connect({
        model: pass.model,
        // Everything else is fixed on the server, inside the token.
        config: { responseModalities: [Modality.AUDIO] },
        callbacks: {
          onmessage: (message) => this.receive(message),
          onclose: () => this.finish(),
        },
      });
      this.session = session;
      this.throwIfClosed();

      this.started = true;
      this.startedAt = Date.now();
      this.sendMicrophone();
      session.sendRealtimeInput({ text: "Hello, I'm here and ready to start." });
    } catch (error) {
      this.release();
      throw error;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  getLevels() {
    return {
      interviewer: loudness(this.voiceOut),
      candidate: this.muted ? 0 : loudness(this.voiceIn),
    };
  }

  /** Ends the call because the person asked to. */
  stop() {
    this.finish();
  }

  /** Ends the call silently, e.g. when leaving the page. */
  abandon() {
    this.started = false;
    this.release();
  }

  private throwIfClosed() {
    if (this.closed) throw new Error("The call was cancelled");
  }

  private async openMicrophone() {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch {
      throw new CallError(
        "PrepAI needs your microphone. Please allow it in your browser and try again."
      );
    }
  }

  private sendMicrophone() {
    const source = this.context!.createMediaStreamSource(this.stream!);
    const worklet = new AudioWorkletNode(this.context!, "mic-processor");
    worklet.port.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
      if (this.closed) return;
      // Send silence when muted: Google hangs up if nothing arrives for a while.
      if (this.muted) new Uint8Array(data).fill(0);
      this.session?.sendRealtimeInput({
        audio: { data: toBase64(data), mimeType: "audio/pcm;rate=16000" },
      });
    };
    // Connected to the output (it stays silent) so every browser runs it.
    this.voiceIn = this.context!.createAnalyser();
    this.voiceIn.fftSize = 512;
    source.connect(this.voiceIn);
    source.connect(worklet).connect(this.context!.destination);
  }

  private receive(message: LiveServerMessage) {
    if (this.closed) return;
    const content = message.serverContent;

    if (content?.interrupted) this.stopPlaying();
    if (content?.inputTranscription?.text)
      this.addTranscript("user", content.inputTranscription.text);
    if (content?.outputTranscription?.text)
      this.addTranscript("assistant", content.outputTranscription.text);

    for (const part of content?.modelTurn?.parts ?? [])
      if (part.inlineData?.data) this.play(part.inlineData.data);

    for (const call of message.toolCall?.functionCalls ?? [])
      void this.runTool(call.id, call.name ?? "", call.args ?? {});
  }

  private async runTool(
    id: string | undefined,
    name: string,
    args: Record<string, unknown>
  ) {
    if (name === "end_interview") {
      // Let the goodbye finish playing first.
      this.hangUpWhenQuiet = true;
      this.hangUpIfQuiet();
      return;
    }

    const response = await this.options
      .onTool(name, args)
      .catch(() => ({ success: false, message: "Something went wrong." }));
    if (this.closed) return;
    this.session?.sendToolResponse({
      functionResponses: [{ id, name, response }],
    });
  }

  private addTranscript(role: TranscriptMessage["role"], text: string) {
    const last = this.messages[this.messages.length - 1];
    this.messages =
      last?.role === role
        ? [...this.messages.slice(0, -1), { role, content: last.content + text }]
        : [...this.messages, { role, content: text.trimStart() }];
    this.options.onTranscript(this.messages);
  }

  private play(data: string) {
    const context = this.context!;
    const samples = fromBase64(data);
    if (samples.length === 0) return;

    const buffer = context.createBuffer(1, samples.length, OUTPUT_RATE);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = samples[i] / 32768;

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.voiceOut!);
    // A small head start hides gaps between the pieces.
    this.playAt = Math.max(this.playAt, context.currentTime + 0.05);
    source.start(this.playAt);
    this.playAt += buffer.duration;

    if (this.playing.size === 0) this.options.onSpeaking(true);
    this.playing.add(source);
    source.onended = () => {
      if (!this.playing.delete(source) || this.playing.size > 0) return;
      this.options.onSpeaking(false);
      this.hangUpIfQuiet();
    };
  }

  private stopPlaying() {
    const sources = [...this.playing];
    this.playing.clear();
    sources.forEach((source) => source.stop());
    this.playAt = 0;
    this.options.onSpeaking(false);
    this.hangUpIfQuiet();
  }

  private hangUpIfQuiet() {
    if (!this.hangUpWhenQuiet || this.playing.size > 0) return;
    // Wait a moment in case the last words are still on their way.
    setTimeout(() => {
      if (this.playing.size === 0) this.finish();
    }, 800);
  }

  private finish() {
    if (!this.started) return;
    this.started = false;
    this.release();
    this.options.onEnd(this.messages, (Date.now() - this.startedAt) / 1000);
  }

  private release() {
    // Can run twice: parts may still arrive after leaving mid-connection.
    this.closed = true;
    this.playing.forEach((source) => source.stop());
    this.playing.clear();
    this.options.onSpeaking(false);
    this.stream?.getTracks().forEach((track) => track.stop());
    this.session?.close();
    if (this.context?.state !== "closed") void this.context?.close();
  }
}
