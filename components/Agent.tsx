"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { createFeedback } from "@/lib/actions/general.action";
import { createInterview } from "@/lib/actions/interview.action";
import { createLiveToken } from "@/lib/actions/live.action";
import { CallError, LiveCall } from "@/lib/liveCall";
import { cn, getLevelBg, getTypeBg } from "@/lib/utils";

type CallStatus =
  | "INACTIVE"
  | "CONNECTING"
  | "ACTIVE"
  | "SAVING" // the call is over and feedback is being written
  | "SAVE_FAILED";

const buttonText: Record<CallStatus, string> = {
  INACTIVE: "Begin Interview",
  CONNECTING: "Connecting...",
  ACTIVE: "Leave Interview",
  SAVING: "Preparing your feedback...",
  SAVE_FAILED: "Try feedback again",
};

const Agent = ({
  userName,
  interviewId,
  interviewType,
  interviewLevel,
  interviewRole,
  type,
  profileImageUrl,
}: AgentProps) => {
  const router = useRouter();
  const callRef = useRef<LiveCall | null>(null);
  const [callStatus, setCallStatus] = useState<CallStatus>("INACTIVE");
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hang up if the user leaves the page mid-call.
  useEffect(() => () => callRef.current?.abandon(), []);

  const saveFeedback = async (transcript: TranscriptMessage[]) => {
    setError(null);
    setCallStatus("SAVING");
    const result = await createFeedback({
      interviewId: interviewId!,
      transcript,
    }).catch(() => ({
      success: false as const,
      message: "We couldn't prepare your feedback. Please try again.",
    }));

    if (result.success) {
      router.push(`/create-interview/${interviewId}/feedback`);
    } else {
      setError(result.message);
      setCallStatus("SAVE_FAILED");
    }
  };

  const handleCallEnd = (transcript: TranscriptMessage[]) => {
    if (type === "generate") return router.push("/");

    if (transcript.some((message) => message.role === "user")) {
      void saveFeedback(transcript);
    } else {
      setCallStatus("INACTIVE");
      setError(
        "The interview ended before we heard an answer, so there is no feedback yet."
      );
    }
  };

  const handleCall = async () => {
    setError(null);
    setMessages([]);
    setCallStatus("CONNECTING");

    const call = new LiveCall({
      getToken: () =>
        createLiveToken(
          type === "generate"
            ? { type }
            : { type, interviewId: interviewId! }
        ),
      onTool: async (name, args) =>
        name === "create_interview"
          ? { ...(await createInterview(args as unknown as CreateInterviewParams)) }
          : { success: false, message: "Unknown tool" },
      onTranscript: setMessages,
      onSpeaking: setIsSpeaking,
      onEnd: handleCallEnd,
    });
    callRef.current = call;

    try {
      await call.start();
      setCallStatus("ACTIVE");
    } catch (error) {
      if (callRef.current !== call) return;
      console.error("Could not start the call:", error);
      setCallStatus("INACTIVE");
      setError(
        error instanceof CallError
          ? error.message
          : /quota|exhausted|rate limit/i.test(String(error))
          ? "PrepAI has reached its free limit for now. Please try again later."
          : "We couldn't start the call. Please try again."
      );
    }
  };

  const handleClick = () => {
    if (callStatus === "ACTIVE") callRef.current?.stop();
    else if (callStatus === "SAVE_FAILED") void saveFeedback(messages);
    else void handleCall();
  };

  const isBusy = callStatus === "CONNECTING" || callStatus === "SAVING";
  const lastMessage = messages[messages.length - 1]?.content ?? "";

  return (
    <div className="px-4 sm:px-10 md:px-16 lg:px-24 xl:px-[100px] pt-16 md:pt-[72px]">
      <h2
        className="text-2xl md:text-3xl font-sora font-bold text-white cursor-pointer"
        onClick={() => router.push("/")}
      >
        PrepAI
      </h2>

      <h2 className="font-sora text-2xl md:text-3xl font-bold text-white pt-10 pb-10">
        {type === "generate" ? (
          "Create an Interview"
        ) : (
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative h-10 w-10">
                <Image
                  src={profileImageUrl}
                  alt="profile"
                  fill
                  className="rounded-full object-cover hidden md:block"
                />
              </div>
              <span>{interviewRole}</span>
              <h3 className="font-sora text-xl md:text-2xl font-bold text-white">
                Interview
              </h3>
              <div
                className={`text-xs ${getLevelBg(
                  interviewLevel ?? "unknown"
                )} w-fit h-6 rounded font-redhat px-3 py-1 flex items-center justify-center hidden sm:block`}
              >
                {interviewLevel}
              </div>
            </div>
            <div
              className={`rounded-bl-2xl ${getTypeBg(
                interviewType ?? ""
              )} flex items-center justify-center font-redhat font-medium text-base w-[118px] rounded-tr-2xl`}
            >
              {interviewType}
            </div>
          </div>
        )}
      </h2>

      <div className="flex flex-col md:flex-row gap-5 pb-8">
        {/* AI card - always shown */}
        <div className="flex justify-center items-center w-full h-[330px] bg-surface-card border border-[#303030] rounded-2xl relative">
          <div className="relative rounded-full w-[150px] h-[150px] overflow-hidden">
            <Image
              src="/bot-head.png"
              alt="bot-head"
              fill
              className="object-cover"
            />
          </div>
          {isSpeaking && (
            <span className="absolute inline-flex w-24 h-24 animate-ping rounded-full bg-primary-200 opacity-75"></span>
          )}
        </div>

        {/* User profile card - hidden on mobile */}
        <div className="hidden md:flex justify-center items-center w-full bg-surface-card border border-[#303030] rounded-2xl">
          <div className="relative rounded-full w-[150px] h-[150px] overflow-hidden">
            <Image
              src={profileImageUrl}
              alt="profile"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <div className="flex px-3 md:px-10 lg:px-48 py-4 font-redhat font-normal text-base md:text-xl text-[#D6E0FF] justify-center items-center w-full min-h-20 bg-surface-card border border-[#303030] rounded-2xl">
        <p
          key={messages.length}
          className={cn(
            "transition-opacity duration-500 opacity-0",
            "animate-fadeIn opacity-100"
          )}
        >
          {lastMessage ||
            (type === "generate"
              ? `Hi ${userName}, tell PrepAI what interview you want to practise.`
              : "Find a quiet place, then begin when you're ready.")}
        </p>
      </div>

      {error && (
        <p role="alert" className="pt-6 text-center font-redhat text-red-400">
          {error}
        </p>
      )}

      <div className="flex w-full justify-center pt-8">
        <button
          type="button"
          disabled={isBusy}
          onClick={handleClick}
          className={`text-white cursor-pointer font-medium text-lg px-8 py-4 rounded-full transition-colors duration-300 ${
            callStatus === "ACTIVE"
              ? "bg-[#EB5757]"
              : isBusy
              ? "bg-gray-500 cursor-not-allowed"
              : "bg-green-500"
          }`}
        >
          {type === "generate" && callStatus === "INACTIVE"
            ? "Start Talking"
            : type === "generate" && callStatus === "ACTIVE"
            ? "End Call"
            : buttonText[callStatus]}
        </button>
      </div>

      <p className="pt-4 text-center font-redhat text-sm text-[#B3B3B3]">
        PrepAI uses Google Gemini. Google may use what you say to improve its
        products, so please don&apos;t share private information.
      </p>
    </div>
  );
};

export default Agent;
