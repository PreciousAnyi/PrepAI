"use client";

import { useEffect } from "react";

import { Button } from "@/components/button";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-start justify-center px-5">
      <h1 className="text-3xl">Something went wrong</h1>
      <p className="mt-3 mb-6 text-soft">This page didn&apos;t load. Your interviews are safe.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
