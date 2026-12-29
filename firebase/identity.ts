import "server-only";

import { firebaseConfig } from "./config";

// Firebase's sign-in REST API, called from the server so that visitors don't
// have to download the Firebase SDK.

export class IdentityError extends Error {}

async function call(method: string, body: Record<string, unknown>) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:${method}?key=${firebaseConfig.apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    }
  );
  const data = await response.json();
  // Codes can carry extra detail, e.g. "WEAK_PASSWORD : Password should be…"
  if (!response.ok)
    throw new IdentityError(String(data.error?.message).split(" ")[0]);
  return data;
}

export const signInWithPassword = async (email: string, password: string) =>
  (await call("signInWithPassword", { email, password, returnSecureToken: true }))
    .idToken as string;

export const signInWithCustomToken = async (token: string) =>
  (await call("signInWithCustomToken", { token, returnSecureToken: true }))
    .idToken as string;

export const sendPasswordReset = (email: string) =>
  call("sendOobCode", { requestType: "PASSWORD_RESET", email });

/** Whether Google sign-in is switched on in Firebase. Checked every 5 minutes. */
export async function isGoogleSignInOn() {
  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${firebaseConfig.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: "google.com",
          continueUri: `https://${firebaseConfig.authDomain}`,
        }),
        next: { revalidate: 300 },
      }
    );
    return response.ok;
  } catch {
    return false;
  }
}
