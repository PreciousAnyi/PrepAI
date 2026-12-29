"use client";

import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";

import { buttonClass, type ButtonStyle } from "@/lib/styles";

type Props = ComponentProps<"button"> & {
  look?: ButtonStyle;
  pending?: boolean;
  pendingText?: string;
};

export function Button({ look, pending, pendingText, className = "", children, ...props }: Props) {
  return (
    <button
      type="button"
      {...props}
      disabled={pending || props.disabled}
      className={`${buttonClass(look)} ${className}`}
    >
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {pending ? (pendingText ?? children) : children}
    </button>
  );
}

/** A form's submit button. Shows that the form is being sent by itself. */
export function SubmitButton(props: Props) {
  const { pending } = useFormStatus();
  return <Button {...props} type="submit" pending={pending} />;
}
