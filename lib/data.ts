import "server-only";

import { cache } from "react";

import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/session";

// Every function here works out who is asking, and only returns their data.

export const getMyInterviews = cache(async (): Promise<Interview[]> => {
  const user = await getCurrentUser();
  if (!user) return [];

  const { docs } = await db
    .collection("interviews")
    .where("userId", "==", user.id)
    .orderBy("createdAt", "desc")
    .get();
  return docs.map((doc) => ({ ...doc.data(), id: doc.id }) as Interview);
});

/** Every finished attempt, oldest first, without the long text fields. */
export const getMyAttempts = cache(async (): Promise<Attempt[]> => {
  const user = await getCurrentUser();
  if (!user) return [];

  const { docs } = await db
    .collection("feedback")
    .where("userId", "==", user.id)
    .select("interviewId", "totalScore", "categoryScores", "createdAt")
    .get();
  return docs
    .map((doc) => ({ ...doc.data(), id: doc.id }) as Attempt)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
});

export const getInterview = cache(
  async (id: string): Promise<Interview | null> => {
    const user = await getCurrentUser();
    if (!user) return null;

    const doc = await db.collection("interviews").doc(id).get();
    if (doc.data()?.userId !== user.id) return null;
    return { ...doc.data(), id: doc.id } as Interview;
  }
);

export async function getFeedback(id: string): Promise<Feedback | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const doc = await db.collection("feedback").doc(id).get();
  if (doc.data()?.userId !== user.id) return null;
  return { ...doc.data(), id: doc.id } as Feedback;
}
