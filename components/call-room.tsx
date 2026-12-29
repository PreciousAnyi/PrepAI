"use client";

import { Mic, MicOff, PhoneOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/button";
import { createFeedback } from "@/lib/actions/feedback.action";
import { createInterview } from "@/lib/actions/interview.action";
import { createLiveToken } from "@/lib/actions/live.action";
import { CallError, LiveCall } from "@/lib/liveCall";
import { buttonClass } from "@/lib/styles";

type Status =
  | "ready"
  | "connecting"
  | "live"
  | "saving" // the call is over and the report is being written
  | "saveFailed";

type Props = {
  /** Leave out to set up a new interview by voice instead. */
  interview?: Pick<Interview, "id" | "role" | "level" | "type"> & { questionCount: number };
};

const FREE_LIMIT = "PrepAI has reached its free limit for now. Please try again later.";

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function CallRoom({ interview }: Props) {
  const router = useRouter();
  const callRef = useRef<LiveCall | null>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const captionsRef = useRef<HTMLOListElement>(null);
  const createdId = useRef<string | null>(null);
  const duration = useRef(0);

  const [status, setStatus] = useState<Status>("ready");
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Hang up if the person leaves the page during a call.
  useEffect(() => () => callRef.current?.abandon(), []);

  // While live: run the clock, and move the rings with the real sound. The
  // rings are updated outside React because they change on every frame.
  useEffect(() => {
    if (status !== "live") return;
    const startedAt = Date.now();
    const timer = setInterval(
      () => setSeconds(Math.floor((Date.now() - startedAt) / 1000)),
      1000
    );
    let frame = requestAnimationFrame(function draw() {
      const levels = callRef.current?.getLevels();
      const style = roomRef.current?.style;
      style?.setProperty("--interviewer", String(levels?.interviewer ?? 0));
      style?.setProperty("--candidate", String(levels?.candidate ?? 0));
      frame = requestAnimationFrame(draw);
    });
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
    };
  }, [status]);

  useEffect(() => {
    const list = captionsRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const saveFeedback = async (transcript: TranscriptMessage[]) => {
    setError(null);
    setStatus("saving");
    const result = await createFeedback({
      interviewId: interview!.id,
      transcript,
      seconds: duration.current,
    }).catch(() => ({
      success: false as const,
      message: "We couldn't prepare your feedback. Please try again.",
    }));

    if (result.success) {
      router.push(`/create-interview/${interview!.id}/feedback`);
    } else {
      setError(result.message);
      setStatus("saveFailed");
    }
  };

  const handleEnd = (transcript: TranscriptMessage[], length: number) => {
    duration.current = length;

    if (!interview) {
      if (createdId.current) return router.push(`/create-interview/${createdId.current}`);
      setStatus("ready");
      return setError("The call ended before your interview was created.");
    }
    if (transcript.some(({ role }) => role === "user")) return void saveFeedback(transcript);

    setStatus("ready");
    setError("The interview ended before we heard an answer, so there is no feedback yet.");
  };

  const begin = async () => {
    setError(null);
    setMessages([]);
    setSeconds(0);
    setIsMuted(false);
    setStatus("connecting");

    const call = new LiveCall({
      getToken: () =>
        createLiveToken(
          interview ? { type: "interview", interviewId: interview.id } : { type: "generate" }
        ),
      onTool: async (name, args) => {
        if (name !== "create_interview") return { success: false, message: "Unknown tool" };
        const result = await createInterview(args as unknown as CreateInterviewInput);
        if (result.success) createdId.current = result.interviewId;
        return result;
      },
      onTranscript: setMessages,
      onSpeaking: setIsSpeaking,
      onEnd: handleEnd,
    });
    callRef.current = call;

    try {
      await call.start();
      setStatus("live");
    } catch (error) {
      if (callRef.current !== call) return;
      if (!(error instanceof CallError)) console.error("Could not start the call:", error);
      setStatus("ready");
      setError(
        error instanceof CallError
          ? error.message
          : /quota|exhausted|rate limit/i.test(String(error))
          ? FREE_LIMIT
          : "We couldn't start the call. Please try again."
      );
    }
  };

  const toggleMute = () => {
    callRef.current?.setMuted(!isMuted);
    setIsMuted(!isMuted);
  };

  const heading = interview ? `${interview.role} interview` : "Set up by voice";
  const stateText =
    status === "connecting"
      ? "Connecting..."
      : status === "saving"
      ? "Writing your report. This takes a few seconds."
      : status === "live"
      ? isSpeaking
        ? "PrepAI is speaking"
        : isMuted
        ? "You're muted"
        : "Listening to you"
      : null;

  return (
    <div ref={roomRef} className="mx-auto max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl break-words sm:text-3xl">{heading}</h1>
          {interview && (
            <p className="mt-2 text-soft">
              {interview.level}, {interview.type.toLowerCase()}, {interview.questionCount}{" "}
              {interview.questionCount === 1 ? "question" : "questions"}
            </p>
          )}
        </div>
        {status === "live" && (
          <p className="font-sora text-xl tabular-nums" aria-label="Time on the call">
            {clock(seconds)}
          </p>
        )}
      </div>

      <section className="panel mt-6 flex flex-col items-center overflow-hidden px-5 pt-10 pb-6">
        <div className="relative size-36 sm:size-40">
          <span
            aria-hidden
            className="absolute inset-0 rounded-full bg-lilac/25"
            style={{ transform: "scale(calc(1 + var(--interviewer, 0) * 0.55))" }}
          />
          <Image
            src="/bot-head.png"
            alt=""
            width={160}
            height={160}
            priority
            className="relative size-full rounded-full"
          />
        </div>

        <p role="status" className="mt-6 min-h-6 text-center text-soft">
          {stateText}
        </p>

        {status === "live" && (
          <div aria-hidden className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-raised">
            <div
              className="h-full origin-left bg-good"
              style={{ transform: "scaleX(var(--candidate, 0))" }}
            />
          </div>
        )}

        {messages.length > 0 ? (
          <ol
            ref={captionsRef}
            aria-label="Captions"
            tabIndex={0}
            className="mt-6 max-h-64 w-full space-y-4 overflow-y-auto border-t border-line pt-5"
          >
            {messages.map(({ role, content }, index) => (
              <li key={index} className="animate-appear">
                <span className={`block text-sm ${role === "user" ? "text-good" : "text-lilac"}`}>
                  {role === "user" ? "You" : "PrepAI"}
                </span>
                {content}
              </li>
            ))}
          </ol>
        ) : (
          status === "ready" && (
            <p className="max-w-md text-center text-lg">
              {interview
                ? "Find a quiet place and answer out loud, as you would in the real interview. You can interrupt at any time."
                : "PrepAI will ask about the role, your level and the skills to cover, then write your questions."}
            </p>
          )
        )}
      </section>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-bad/40 bg-bad/10 px-4 py-3 text-bad">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {status === "live" ? (
          <>
            <Button look="secondary" onClick={toggleMute} aria-pressed={isMuted}>
              {isMuted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
              {isMuted ? "Unmute" : "Mute"}
            </Button>
            <Button look="danger" onClick={() => callRef.current?.stop()}>
              <PhoneOff className="size-5" />
              {interview ? "End interview" : "End call"}
            </Button>
          </>
        ) : status === "saveFailed" ? (
          <Button onClick={() => saveFeedback(messages)}>Try the report again</Button>
        ) : status === "saving" ? null : (
          <>
            <Link href="/dashboard" className={buttonClass("secondary")}>
              Not now
            </Link>
            <Button onClick={begin} pending={status === "connecting"} pendingText="Connecting...">
              <Mic className="size-5" />
              {interview ? "Begin interview" : "Start talking"}
            </Button>
          </>
        )}
      </div>

      <p className="mt-8 text-center text-sm text-soft">
        PrepAI uses Google Gemini. Google may use what you say to improve its products, so
        please don&apos;t share private information.
      </p>
    </div>
  );
}
