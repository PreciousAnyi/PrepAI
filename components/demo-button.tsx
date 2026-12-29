"use client";

import { useActionState } from "react";

import { FormMessage } from "@/components/brand";
import { SubmitButton } from "@/components/button";
import { startDemo } from "@/lib/actions/auth.action";
import type { ButtonStyle } from "@/lib/styles";

export function DemoButton({ look, className }: { look?: ButtonStyle; className?: string }) {
  const [state, action] = useActionState(startDemo, null);
  return (
    <form action={action} className={className}>
      <SubmitButton look={look} className="w-full" pendingText="Opening the demo...">
        Try it without an account
      </SubmitButton>
      {state?.error && <div className="mt-3"><FormMessage state={state} /></div>}
    </form>
  );
}
