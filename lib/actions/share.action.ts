"use server";

import { randomBytes } from "node:crypto";

import { FieldValue } from "firebase-admin/firestore";

import { db } from "@/firebase/admin";
import { getFeedback } from "@/lib/data";

/** Turns a report's public link on or off, and returns its secret part. */
export async function setShared(
  feedbackId: string,
  shared: boolean
): Promise<{ token: string | null } | Failure> {
  const feedback = await getFeedback(feedbackId);
  if (!feedback) return { success: false, message: "We couldn't find this report." };

  // Sharing again after stopping makes a new link, so an old one stays dead.
  const token = shared ? (feedback.shareToken ?? randomBytes(16).toString("base64url")) : null;
  await db
    .collection("feedback")
    .doc(feedbackId)
    .update({ shareToken: token ?? FieldValue.delete() });

  return { token };
}
