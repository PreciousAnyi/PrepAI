import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CallRoom } from "@/components/call-room";
import { getInterview } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Interview" };
export const maxDuration = 60; // Gemini can take a while to write.

export default async function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const interview = await getInterview((await params).id);
  if (!interview) notFound();

  const { id, role, level, type, questions } = interview;
  // Only the count is sent, so nobody can read the questions beforehand.
  return <CallRoom interview={{ id, role, level, type, questionCount: questions.length }} />;
}
