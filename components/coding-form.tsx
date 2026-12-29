"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState } from "react";

import { FormMessage } from "@/components/brand";
import { Button } from "@/components/button";
import { Choice } from "@/components/choice";
import { confirmCodingRound, createCodingRound } from "@/lib/actions/coding.action";
import { CODING_TOPICS, LEVELS } from "@/lib/options";
import { runTests } from "@/lib/runCode";

type Input = Parameters<typeof createCodingRound>[0];

async function makeRound(input: Input) {
  const created = await createCodingRound(input);
  if (!created.success) return created;

  // Check the AI's own work before showing it to anyone.
  const { id, solution, functionName, tests } = created.draft;
  const { results } = await runTests(solution, functionName, tests);
  const passed = results.flatMap((result, index) => (result.passed ? [index] : []));

  const confirmed = await confirmCodingRound(id, passed);
  return confirmed.success ? { success: true as const, id } : confirmed;
}

export function CodingForm() {
  const router = useRouter();
  const [state, submit, pending] = useActionState(
    async (_: FormState, input: Input): Promise<FormState> => {
      const result = await makeRound(input).catch(() => ({
        success: false as const,
        message: "We couldn't reach PrepAI. Check your connection and try again.",
      }));
      if (!result.success) return { error: result.message };
      router.push(`/coding/${result.id}`);
      return null;
    },
    null
  );

  return (
    <form
      className="space-y-7"
      onSubmit={(event) => {
        event.preventDefault();
        const input = Object.fromEntries(new FormData(event.currentTarget)) as Input;
        startTransition(() => submit(input));
      }}
    >
      <Choice name="topic" label="Topic" options={CODING_TOPICS} />
      <Choice name="level" label="Level" options={LEVELS} />
      <FormMessage state={state} />
      <Button type="submit" pending={pending} pendingText="Writing and checking your task..." className="w-full sm:w-auto">
        Start coding round
      </Button>
    </form>
  );
}
