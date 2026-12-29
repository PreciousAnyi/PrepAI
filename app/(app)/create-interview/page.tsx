import { Mic } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { InterviewForm } from "@/components/interview-form";
import { requireUser } from "@/lib/session";
import { buttonClass } from "@/lib/styles";

export const metadata: Metadata = { title: "New interview" };
export const maxDuration = 60; // Gemini can take a while to write.

export default async function NewInterviewPage() {
  await requireUser();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-8 text-3xl">New interview</h1>
      <div className="panel mb-10 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p>
          <strong className="block">Rather not type?</strong>
          <span className="text-soft">Tell PrepAI what you need and it will set this up for you.</span>
        </p>
        <Link href="/create-interview/ai" className={`${buttonClass("secondary")} shrink-0`}>
          <Mic className="size-4" aria-hidden />
          Set up by voice
        </Link>
      </div>
      <InterviewForm />
    </div>
  );
}
