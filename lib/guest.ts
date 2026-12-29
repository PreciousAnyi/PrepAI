import "server-only";

import { randomUUID } from "node:crypto";

import { auth, db } from "@/firebase/admin";
import { sampleFeedback, sampleInterview } from "@/lib/sample";

const DAY = 24 * 60 * 60 * 1000;

/** Creates a one-day guest with an example interview, and returns their id. */
export async function createGuest() {
  const id = `guest_${randomUUID()}`;
  const createdAt = new Date().toISOString();
  const interview = db.collection("interviews").doc();

  const batch = db.batch();
  batch.set(db.collection("users").doc(id), {
    name: "Guest",
    email: "",
    isGuest: true,
    guestExpiresAt: Date.now() + DAY,
  });
  batch.set(interview, { ...sampleInterview, userId: id, createdAt });
  batch.set(db.collection("feedback").doc(), {
    ...sampleFeedback,
    interviewId: interview.id,
    userId: id,
    createdAt,
  });
  await batch.commit();
  return id;
}

/** Deletes a few expired guests and everything they made. */
export async function removeExpiredGuests() {
  const expired = await db
    .collection("users")
    .where("guestExpiresAt", "<", Date.now())
    .limit(5)
    .get();

  for (const guest of expired.docs) {
    // The query already guarantees this; deleting is worth a second check.
    if (!guest.id.startsWith("guest_")) continue;

    const [interviews, feedback] = await Promise.all(
      ["interviews", "feedback"].map((name) =>
        db.collection(name).where("userId", "==", guest.id).get()
      )
    );
    const batch = db.batch();
    [...interviews.docs, ...feedback.docs].forEach((doc) => batch.delete(doc.ref));
    batch.delete(guest.ref);
    await batch.commit();
    await auth.deleteUser(guest.id).catch(() => {});
  }
}
