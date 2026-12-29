"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { auth, db } from "@/firebase/admin";
import {
  IdentityError,
  sendPasswordReset,
  signInWithCustomToken,
  signInWithPassword,
} from "@/firebase/identity";
import { createGuest, removeExpiredGuests } from "@/lib/guest";
import { imageUrlSchema } from "@/lib/schemas";
import { SESSION_COOKIE, startSession } from "@/lib/session";
import { takeGuestPlace } from "@/lib/usage";

const TRY_AGAIN = "Something went wrong on our side. Please try again.";

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());
const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(60, "That name is too long."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z
    .string()
    .min(8, "Use at least 8 characters for your password.")
    .max(128, "That password is too long."),
  profileImageUrl: imageUrlSchema,
});

const field = (form: FormData, name: string) => String(form.get(name) ?? "");

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").trim().toLowerCase();
  const password = field(form, "password");
  if (!email || !password)
    return { error: "Enter your email and password.", email };

  try {
    const idToken = await signInWithPassword(email, password);

    // Repair accounts whose profile was never saved, or they couldn't get in.
    const { uid } = await auth.verifyIdToken(idToken);
    const profile = db.collection("users").doc(uid);
    if (!(await profile.get()).exists)
      await profile.set({ name: email.split("@")[0], email, profileImageUrl: "" });

    await startSession(idToken);
  } catch (error) {
    if (error instanceof IdentityError) {
      if (error.message === "TOO_MANY_ATTEMPTS_TRY_LATER")
        return { error: "Too many attempts. Wait a few minutes, or reset your password.", email };
      if (error.message === "USER_DISABLED")
        return { error: "This account has been disabled.", email };
      return { error: "That email and password don't match.", email };
    }
    console.error("Sign-in failed:", error);
    return { error: TRY_AGAIN, email };
  }
  redirect("/dashboard");
}

/** Finishes a Google sign-in that happened in the browser. */
export async function signInWithGoogle(idToken: string): Promise<FormState> {
  try {
    const { uid, email, name, picture, firebase } = await auth.verifyIdToken(idToken);
    if (firebase.sign_in_provider !== "google.com" || !email)
      return { error: TRY_AGAIN };

    const profile = db.collection("users").doc(uid);
    if (!(await profile.get()).exists)
      await profile.set({
        name: name ?? email.split("@")[0],
        email,
        profileImageUrl: picture ?? "",
      });
    await startSession(idToken);
  } catch (error) {
    console.error("Google sign-in failed:", error);
    return { error: TRY_AGAIN };
  }
  redirect("/dashboard");
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const typed = { name: field(form, "name"), email: field(form, "email") };
  const parsed = signUpSchema.safeParse({
    ...typed,
    password: field(form, "password"),
    profileImageUrl: field(form, "profileImageUrl"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message, ...typed };

  const { name, email, password, profileImageUrl } = parsed.data;
  try {
    const { uid } = await auth.createUser({ email, password, displayName: name });
    await db.collection("users").doc(uid).set({ name, email, profileImageUrl });
    await startSession(await signInWithPassword(email, password));
  } catch (error) {
    if ((error as { code?: string }).code === "auth/email-already-exists")
      return { error: "You already have an account with this email. Log in instead.", ...typed };
    console.error("Sign-up failed:", error);
    return { error: TRY_AGAIN, ...typed };
  }
  redirect("/dashboard");
}

/** Lets someone look around without an account. */
export async function startDemo(): Promise<FormState> {
  try {
    if (!(await takeGuestPlace()))
      return { error: "The demo is full today. You can still create a free account." };

    const guest = await createGuest();
    const token = await auth.createCustomToken(guest);
    await startSession(await signInWithCustomToken(token), 1);

    after(() =>
      removeExpiredGuests().catch((error) =>
        console.error("Could not remove old guests:", error)
      )
    );
  } catch (error) {
    console.error("Could not start the demo:", error);
    return { error: TRY_AGAIN };
  }
  redirect("/dashboard");
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(field(form, "email"));
  if (!email.success)
    return { error: "Enter a valid email address.", email: field(form, "email") };

  try {
    await sendPasswordReset(email.data);
  } catch (error) {
    // Don't reveal whether an account exists for this address.
    if (!(error instanceof IdentityError) || error.message !== "EMAIL_NOT_FOUND") {
      console.error("Password reset failed:", error);
      return { error: TRY_AGAIN, email: email.data };
    }
  }
  return {
    message: `If ${email.data} has an account, a reset link is on its way. Check your spam folder too.`,
  };
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
