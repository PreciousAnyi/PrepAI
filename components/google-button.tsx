"use client";

import { useEffect, useState } from "react";

import { FormMessage } from "@/components/brand";
import { Button } from "@/components/button";
import { firebaseConfig } from "@/firebase/config";
import { signInWithGoogle } from "@/lib/actions/auth.action";

const loadFirebase = () => Promise.all([import("firebase/app"), import("firebase/auth")]);

const messages: Record<string, string> = {
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/unauthorized-domain": "Google sign-in isn't set up for this address yet. Use your email instead.",
  "auth/network-request-failed": "We couldn't reach Google. Check your connection and try again.",
};

export function GoogleButton() {
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<FormState>(null);

  // Fetched once the page is idle: Safari blocks the Google window if it has
  // to wait for a download after the tap.
  useEffect(() => {
    const timer = setTimeout(() => void loadFirebase().catch(() => {}), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleClick = async () => {
    setPending(true);
    setState(null);
    try {
      const [{ getApps, initializeApp }, firebaseAuth] = await loadFirebase();
      const app = getApps()[0] ?? initializeApp(firebaseConfig);
      const auth = firebaseAuth.getAuth(app);
      // Our own cookie is the session, so Firebase shouldn't keep one too.
      await firebaseAuth.setPersistence(auth, firebaseAuth.inMemoryPersistence);
      const provider = new firebaseAuth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const { user } = await firebaseAuth.signInWithPopup(auth, provider);
      setState(await signInWithGoogle(await user.getIdToken()));
    } catch (error) {
      const code = (error as { code?: string }).code ?? "";
      const closed = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(code);
      if (!closed)
        setState({ error: messages[code] ?? "Google sign-in didn't work. Please try again." });
    }
    setPending(false);
  };

  return (
    <div className="mb-7 space-y-4">
      <Button look="secondary" className="w-full" onClick={handleClick} pending={pending} pendingText="Waiting for Google...">
        <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9A24 24 0 0 0 2.6 13.2l8 6.2C12.5 13.7 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9a11 11 0 0 1-4.8 7.2l7.7 6C44.4 38 47 32 47 24.6z" />
          <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2A24 24 0 0 0 24 48z" />
        </svg>
        Continue with Google
      </Button>
      <FormMessage state={state} />
      <p className="flex items-center gap-4 text-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        or use your email
      </p>
    </div>
  );
}
