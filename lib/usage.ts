import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { db } from "@/firebase/admin";

type Kind = "call" | "questions" | "feedback";

const PER_PERSON: Record<Kind, { member: number; guest: number }> = {
  call: { member: 6, guest: 2 },
  questions: { member: 20, guest: 5 },
  feedback: { member: 12, guest: 4 },
};

// Gemini's free tier allows about 20 voice calls a day for the whole app.
const CALLS_PER_DAY = Number(process.env.VOICE_CALLS_PER_DAY) || 18;
const GUESTS_PER_DAY = 60;

/** Google resets its daily limits at midnight Pacific time, so we do too. */
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format();

const usageDoc = () => db.collection("usage").doc(today());

/** Counts one use. Returns a message instead if today's limit is reached. */
export async function takeUse(user: User, kind: Kind): Promise<string | null> {
  const doc = usageDoc();
  const mine = `${kind}_${user.id}`;
  const limit = PER_PERSON[kind][user.isGuest ? "guest" : "member"];

  return db.runTransaction(async (transaction) => {
    const used = (await transaction.get(doc)).data() ?? {};

    if ((used[mine] ?? 0) >= limit)
      return user.isGuest
        ? "You've used today's guest limit. Create a free account to keep practising."
        : "You've reached today's limit. It resets tomorrow.";
    if (kind === "call" && (used.calls ?? 0) >= CALLS_PER_DAY)
      return "All of today's free voice interviews have been used. Please come back tomorrow.";

    transaction.set(
      doc,
      {
        [mine]: FieldValue.increment(1),
        ...(kind === "call" && { calls: FieldValue.increment(1) }),
      },
      { merge: true }
    );
    return null;
  });
}

/** Gives a use back when we failed, not the person. */
export async function returnUse(user: User, kind: Kind) {
  await usageDoc().set(
    {
      [`${kind}_${user.id}`]: FieldValue.increment(-1),
      ...(kind === "call" && { calls: FieldValue.increment(-1) }),
    },
    { merge: true }
  );
}

export async function takeGuestPlace(): Promise<boolean> {
  const doc = usageDoc();
  return db.runTransaction(async (transaction) => {
    const guests = (await transaction.get(doc)).data()?.guests ?? 0;
    if (guests >= GUESTS_PER_DAY) return false;
    transaction.set(doc, { guests: guests + 1 }, { merge: true });
    return true;
  });
}
