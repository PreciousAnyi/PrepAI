import "server-only";

import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, initializeFirestore } from "firebase-admin/firestore";

function init() {
  const existing = getApps()[0];
  if (existing) return { auth: getAuth(existing), db: getFirestore(existing) };

  const app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });

  // REST avoids loading gRPC, which makes the first request after a quiet
  // spell noticeably faster on serverless.
  return { auth: getAuth(app), db: initializeFirestore(app, { preferRest: true }) };
}

export const { auth, db } = init();
