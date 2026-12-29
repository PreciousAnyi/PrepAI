"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";

import { FormMessage } from "@/components/brand";
import { SubmitButton } from "@/components/button";
import { ImagePicker } from "@/components/image-picker";
import { resetPassword, signIn, signUp } from "@/lib/actions/auth.action";

const EmailField = ({ value }: { value?: string }) => (
  <label className="block">
    <span className="mb-2 block font-medium">Email</span>
    <input
      className="field"
      type="email"
      name="email"
      autoComplete="email"
      required
      defaultValue={value}
      placeholder="you@example.com"
    />
  </label>
);

function PasswordField({ isNew }: { isNew?: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor="password" className="mb-2 block font-medium">
        Password
      </label>
      <div className="relative">
        <input
          id="password"
          className="field pr-14"
          type={visible ? "text" : "password"}
          name="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          minLength={isNew ? 8 : undefined}
          aria-describedby={isNew ? "password-help" : undefined}
          required
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-soft hover:text-ink"
        >
          {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      </div>
      {isNew && (
        <p id="password-help" className="mt-2 text-sm text-soft">
          At least 8 characters.
        </p>
      )}
    </div>
  );
}

export function SignInForm() {
  const [state, action] = useActionState(signIn, null);
  return (
    <form action={action} className="space-y-5">
      <EmailField value={state?.email} />
      <PasswordField />
      <Link href="/forgot-password" className="inline-block py-2.5 text-lilac hover:underline">
        Forgot your password?
      </Link>
      <FormMessage state={state} />
      <SubmitButton className="w-full" pendingText="Logging in...">
        Log in
      </SubmitButton>
    </form>
  );
}

export function SignUpForm() {
  const [state, action] = useActionState(signUp, null);
  return (
    <form action={action} className="space-y-5">
      <label className="block">
        <span className="mb-2 block font-medium">Name</span>
        <input
          className="field"
          name="name"
          autoComplete="name"
          maxLength={60}
          required
          defaultValue={state?.name}
          placeholder="Ada Obi"
        />
      </label>
      <EmailField value={state?.email} />
      <PasswordField isNew />
      <ImagePicker name="profileImageUrl" label="Add a profile picture (optional)" />
      <FormMessage state={state} />
      <SubmitButton className="w-full" pendingText="Creating your account...">
        Create account
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPassword, null);
  return (
    <form action={action} className="space-y-5">
      <EmailField value={state?.email} />
      <FormMessage state={state} />
      <SubmitButton className="w-full" pendingText="Sending...">
        Send reset link
      </SubmitButton>
    </form>
  );
}
