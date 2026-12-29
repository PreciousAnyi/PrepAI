import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CodingRoom } from "@/components/coding-room";
import { getCodingRound } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Coding round" };
export const maxDuration = 60; // Gemini can take a while to review.

export default async function CodingRoundPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const round = await getCodingRound((await params).id);
  if (!round) notFound();

  const { id, title, topic, level, statement, functionName, starterCode, tests, createdAt, code, passed, review } = round;
  return (
    <CodingRoom
      task={{ id, title, topic, level, statement, functionName, starterCode, tests, createdAt, code, passed, review }}
      // The solution only leaves the server once the code has been handed in.
      solution={review && round.solution}
    />
  );
}
