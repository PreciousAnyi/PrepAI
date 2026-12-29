import type { Metadata } from "next";
import Link from "next/link";

import { SignUpForm } from "@/components/auth-forms";
import { GoogleButton } from "@/components/google-button";
import { isGoogleSignInOn } from "@/firebase/identity";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage() {
  return (
    <>
      <h1 className="mb-2 text-3xl">Create your account</h1>
      <p className="mb-8 text-soft">It&apos;s free, and your interviews stay private to you.</p>
      {(await isGoogleSignInOn()) && <GoogleButton />}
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
