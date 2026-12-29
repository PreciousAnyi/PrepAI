import type { Metadata } from "next";
import Link from "next/link";

import { ResetPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mb-2 text-3xl">Reset your password</h1>
      <p className="mb-8 text-soft">We&apos;ll email you a link to choose a new one.</p>
      <ResetPasswordForm />
      <Link href="/sign-in" className="mt-6 self-start py-2.5 font-semibold text-lilac hover:underline">
        Back to log in
      </Link>
    </>
  );
}
