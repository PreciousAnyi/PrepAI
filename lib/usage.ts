import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { db } from "@/firebase/admin";

type Kind = "call" | "questions" | "feedback" | "coding" | "review";

const PER_PERSON: Record<Kind, { member: number; guest: number }> = {
  call: { member: 3, guest: 2 },
  questions: { member: 15, guest: 5 },
  feedback: { member: 8, guest: 4 },
  coding: { member: 8, guest: 3 },
  review: { member: 15, guest: 5 },
};

// Gemini's free tier allows about 20 voice calls a day for the whole app.
const CALLS_PER_DAY = Number(process.env.VOICE_CALLS_PER_DAY) || 18;

// Members can never use the calls kept for guests, so someone trying the demo
// late in the day still gets to talk to PrepAI.
const GUESTS_KEPT = 3;
const MEMBER_CALLS_PER_DAY = Math.max(
  0,
  CALLS_PER_DAY - GUESTS_KEPT * PER_PERSON.call.guest
);
const GUESTS_PER_DAY = 60;

/** Google resets its daily limits at midnight Pacific time, so we do too. */
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format();

const usageDoc = () => db.collection("usage").doc(today());

const change = (user: User, kind: Kind, by: 1 | -1) => ({
  [`${kind}_${user.id}`]: FieldValue.increment(by),
  ...(kind === "call" && {
    calls: FieldValue.increment(by),
    ...(!user.isGuest && { memberCalls: FieldValue.increment(by) }),
  }),
});

/** Counts one use. Returns a message instead if today's limit is reached. */
export async function takeUse(user: User, kind: Kind): Promise<string | null> {
  const doc = usageDoc();
  const limit = PER_PERSON[kind][user.isGuest ? "guest" : "member"];

  return db.runTransaction(async (transaction) => {
    const used = (await transaction.get(doc)).data() ?? {};

    if ((used[`${kind}_${user.id}`] ?? 0) >= limit)
      return user.isGuest
        ? "You've used today's guest limit. Create a free account to keep practising."
        : "You've reached today's limit. It resets tomorrow.";
    if (
      kind === "call" &&
      ((used.calls ?? 0) >= CALLS_PER_DAY ||
        (!user.isGuest && (used.memberCalls ?? 0) >= MEMBER_CALLS_PER_DAY))
    )
      return "All of today's free voice interviews have been used. Please come back tomorrow, or try a coding round.";

    transaction.set(doc, change(user, kind, 1), { merge: true });
    return null;
  });
}

/** Gives a use back when we failed, not the person. */
export async function returnUse(user: User, kind: Kind) {
  await usageDoc().set(change(user, kind, -1), { merge: true });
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
