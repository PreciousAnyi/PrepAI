// Turns microphone audio into the 16 kHz, 16-bit sound that Gemini expects.
class MicProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000;
    this.sum = 0;
    this.count = 0;
    this.position = 0;
    this.out = new Int16Array(800); // 50 ms
    this.length = 0;
  }

  process(inputs) {
    const input = inputs[0][0];
    if (!input) return true;

    for (let i = 0; i < input.length; i++) {
      this.sum += input[i];
      this.count++;
      this.position++;
      if (this.position < this.ratio) continue;

      this.position -= this.ratio;
      const sample = Math.max(-1, Math.min(1, this.sum / this.count));
      this.sum = 0;
      this.count = 0;
      this.out[this.length++] = sample * 32767;

      if (this.length === this.out.length) {
        this.port.postMessage(this.out.slice().buffer);
        this.length = 0;
      }
    }
    return true;
  }
}

registerProcessor("mic-processor", MicProcessor);
