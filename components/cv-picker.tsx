"use client";

import { FileText } from "lucide-react";
import { useState } from "react";

import { MAX_CV_BYTES } from "@/lib/options";

export function CvPicker() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  return (
    <div>
      <p className="font-medium">Your CV (optional)</p>
      <p id="cv-help" className="mt-1 mb-2 text-soft">
        PrepAI will ask about your own projects. We don&apos;t keep the file, but Google&apos;s AI
        reads it, so take out your address and phone number first.
      </p>
      <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line px-4 py-2 text-soft hover:border-soft has-focus-visible:outline-2 has-focus-visible:outline-lilac">
        <FileText className="size-5 shrink-0" aria-hidden />
        <span aria-live="polite" className="min-w-0 break-words">
          {error || name || "Choose a PDF, up to 3 MB"}
        </span>
        <input
          type="file"
          name="cv"
          accept="application/pdf,.pdf"
          aria-describedby="cv-help"
          className="sr-only"
          onChange={(event) => {
            const input = event.target;
            const file = input.files?.[0];
            const tooBig = file && file.size > MAX_CV_BYTES;
            if (tooBig) input.value = "";
            setError(tooBig ? "That file is over 3 MB. Choose a smaller one." : "");
            setName(file && !tooBig ? file.name : "");
          }}
        />
      </label>
    </div>
  );
}
