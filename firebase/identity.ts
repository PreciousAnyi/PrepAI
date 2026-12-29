import "server-only";

// Firebase's sign-in REST API, called from the server so that visitors don't
// have to download the Firebase SDK. This key only identifies the project; it
// is public by design and grants no access by itself.
const API_KEY = "AIzaSyCPWnDjFlfA9RcskBylO4_jVSlKy04HGwU";

export class IdentityError extends Error {}

async function call(method: string, body: Record<string, unknown>) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:${method}?key=${API_KEY}`,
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
