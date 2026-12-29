import type { Metadata } from "next";
import Link from "next/link";

import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="mb-2 text-3xl">Create your account</h1>
      <p className="mb-8 text-soft">It&apos;s free, and your interviews stay private to you.</p>
      <SignUpForm />
      <p className="mt-6 text-soft">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-lilac hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
