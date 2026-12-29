"use client";

import { ImagePlus, LoaderCircle } from "lucide-react";
import Image from "next/image";
import { useState, type ChangeEvent } from "react";

const MAX_MB = 5;

/** Uploads a picture to Cloudinary and puts its address in the form. */
export function ImagePicker({ name, label }: { name: string; label: string }) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "uploading" | "failed" | "large">("idle");

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_MB * 1024 * 1024) return setStatus("large");

    setStatus("uploading");
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("upload_preset", process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!);
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body }
      );
      const { secure_url } = await response.json();
      if (!secure_url) throw new Error("No image address returned");
      setUrl(secure_url);
      setStatus("idle");
    } catch (error) {
      console.error("Upload failed:", error);
      setStatus("failed");
    }
  };

  return (
    <div>
      <input type="hidden" name={name} value={url} />
      <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line px-4 py-2 text-soft hover:border-soft has-focus-visible:outline-2 has-focus-visible:outline-lilac">
        {status === "uploading" ? (
          <LoaderCircle className="size-5 animate-spin" aria-hidden />
        ) : url ? (
          <Image src={url} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
        ) : (
          <ImagePlus className="size-5" aria-hidden />
        )}
        <span aria-live="polite">
          {status === "uploading"
            ? "Uploading..."
            : status === "failed"
            ? "That didn't upload. Try again."
            : status === "large"
            ? `Choose a picture under ${MAX_MB} MB.`
            : url
            ? "Picture added. Tap to change it."
            : label}
        </span>
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={upload} />
      </label>
    </div>
  );
}
