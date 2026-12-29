import type { Metadata } from "next";

import { CodingForm } from "@/components/coding-form";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New coding round" };
export const maxDuration = 60; // Gemini can take a while to write.

export default async function NewCodingRoundPage() {
  await requireUser();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl">New coding round</h1>
      <p className="mt-2 mb-8 text-soft">
        Solve a fresh JavaScript task in the editor, run the tests, then get a review like the one
        an interviewer would give.
      </p>
      <CodingForm />
    </div>
  );
}
