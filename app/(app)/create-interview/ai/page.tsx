import type { Metadata } from "next";

import { CallRoom } from "@/components/call-room";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Set up by voice" };
export const maxDuration = 60; // Gemini can take a while to write.

export default async function VoiceSetupPage() {
  await requireUser();
  return <CallRoom />;
}
