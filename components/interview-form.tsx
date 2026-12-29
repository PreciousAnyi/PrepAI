"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState } from "react";

import { FormMessage } from "@/components/brand";
import { Button } from "@/components/button";
import { ImagePicker } from "@/components/image-picker";
import { createInterview } from "@/lib/actions/interview.action";
import { INTERVIEW_TYPES, LEVELS } from "@/lib/options";

function Choice({ name, label, options }: { name: string; label: string; options: readonly string[] }) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option, index) => (
          <label
            key={option}
            className="cursor-pointer rounded-xl border border-line px-4 py-3 hover:border-soft has-checked:border-lilac has-checked:bg-brand-deep has-focus-visible:outline-2 has-focus-visible:outline-lilac"
          >
            <input type="radio" name={name} value={option} defaultChecked={index === 0} className="sr-only" />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function InterviewForm() {
  const router = useRouter();
  const [state, submit, pending] = useActionState(
    async (_: FormState, input: CreateInterviewInput): Promise<FormState> => {
      const result = await createInterview(input).catch(() => ({
        success: false as const,
        message: "We couldn't reach PrepAI. Check your connection and try again.",
      }));
      if (!result.success) return { error: result.message };
      router.push(`/create-interview/${result.interviewId}`);
      return null;
    },
    null
  );

  return (
    <form
      className="space-y-7"
      // Not a form action, because React would clear what was typed on an error.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const input = Object.fromEntries(form) as unknown as CreateInterviewInput;
        startTransition(() => submit(input));
      }}
    >
      <label className="block">
        <span className="mb-2 block font-medium">Role</span>
        <input className="field" name="role" required maxLength={100} placeholder="Frontend engineer" />
      </label>

      <Choice name="level" label="Level" options={LEVELS} />
      <Choice name="type" label="Focus" options={INTERVIEW_TYPES} />

      <div className="grid gap-6 sm:grid-cols-[1fr_9rem]">
        <label className="block">
          <span className="mb-2 block font-medium">Skills to cover</span>
          <input className="field" name="techstack" maxLength={300} placeholder="React, TypeScript, testing" />
        </label>
        <label className="block">
          <span className="mb-2 block font-medium">Questions</span>
          <input
            className="field"
            name="amount"
            type="number"
            inputMode="numeric"
            min={1}
            max={15}
            defaultValue={5}
            required
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1 block font-medium">Job advert (optional)</span>
        <span className="mb-2 block text-soft">
          Paste it here and your questions will match what the employer is asking for.
        </span>
        <textarea className="field min-h-36" name="jobDescription" maxLength={8000} />
      </label>

      <ImagePicker name="brandLogo" label="Add the company's logo (optional)" />

      <FormMessage state={state} />
      <Button type="submit" pending={pending} pendingText="Writing your questions..." className="w-full sm:w-auto">
        Create interview
      </Button>
    </form>
  );
}
