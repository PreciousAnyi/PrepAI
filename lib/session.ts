import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth, db } from "@/firebase/admin";

export const SESSION_COOKIE = "session";
const DAY = 60 * 60 * 24;

export async function startSession(idToken: string, days = 7) {
  const cookie = await auth.createSessionCookie(idToken, {
    expiresIn: days * DAY * 1000,
  });
  (await cookies()).set(SESSION_COOKIE, cookie, {
    maxAge: days * DAY,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    sameSite: "lax",
  });
}

/**
 * The signed-in user, or null. Cached per request, so the header, the page
 * and the data functions can all ask without repeating the lookup.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;

  try {
    const { uid } = await auth.verifySessionCookie(cookie);
    const doc = await db.collection("users").doc(uid).get();
    return doc.exists ? ({ ...doc.data(), id: doc.id } as User) : null;
  } catch (error) {
    // An expired session is normal; anything else is worth seeing in the logs.
    if ((error as { code?: string }).code !== "auth/session-cookie-expired")
      console.error("Could not read the session:", error);
    return null;
  }
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}
