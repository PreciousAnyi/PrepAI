import type { Metadata } from "next";
import Link from "next/link";

import { SignInForm } from "@/components/auth-forms";
import { DemoButton } from "@/components/demo-button";

export const metadata: Metadata = { title: "Log in" };

export default function SignInPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl">Welcome back</h1>
      <SignInForm />
      <p className="mt-6 text-soft">
        New here?{" "}
        <Link href="/sign-up" className="font-semibold text-lilac hover:underline">
          Create an account
        </Link>
      </p>
      <DemoButton look="secondary" className="mt-8 border-t border-line pt-8" />
    </>
  );
}
