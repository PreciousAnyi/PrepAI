"use client";

import { Check, Copy, Link2 } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/button";
import { setShared } from "@/lib/actions/share.action";

export function ShareButton({ feedbackId, token }: { feedbackId: string; token?: string }) {
  const [link, setLink] = useState(token ? `/r/${token}` : null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const change = (shared: boolean) =>
    startTransition(async () => {
      setError("");
      setCopied(false);
      const result = await setShared(feedbackId, shared).catch(() => null);
      if (!result || "success" in result)
        return setError(result?.message ?? "That didn't work. Please try again.");
      setLink(result.token && `/r/${result.token}`);
    });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.origin + link);
      setCopied(true);
    } catch {
      setError("Your browser didn't let us copy. Open the link and copy its address.");
    }
  };

  return (
    <>
      {!link && (
        <Button look="secondary" onClick={() => change(true)} pending={pending} pendingText="Making a link...">
          <Link2 className="size-4" aria-hidden />
          Share
        </Button>
      )}
      {link && (
        <div className="panel order-last flex w-full flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-soft">
            Anyone with{" "}
            <a href={link} target="_blank" className="font-semibold text-lilac hover:underline">
              this link
            </a>{" "}
            can read the report, but not the full conversation.
          </p>
          <div className="flex shrink-0 gap-2">
            <Button look="secondary" onClick={copy}>
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
            </Button>
            <Button look="secondary" onClick={() => change(false)} pending={pending}>
              Stop sharing
            </Button>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="w-full text-bad">
          {error}
        </p>
      )}
    </>
  );
}
