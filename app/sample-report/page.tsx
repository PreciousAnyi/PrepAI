import type { Metadata } from "next";

import { Logo } from "@/components/brand";
import { DemoButton } from "@/components/demo-button";
import { Report } from "@/components/report";
import { sampleFeedback, sampleInterview } from "@/lib/sample";

export const metadata: Metadata = {
  title: "Example interview report",
  description: "See the coaching PrepAI gives after a mock interview: scores, stronger answers and how you spoke.",
};

export default function SampleReportPage() {
  return (
    <>
      <header className="mx-auto flex h-16 max-w-5xl items-center px-5">
        <Logo />
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
        <Report
          role={sampleInterview.role}
          details="An example, so you can see what you'll get. The candidate isn't a real person."
          feedback={sampleFeedback}
        >
          <DemoButton className="w-full sm:w-auto" />
        </Report>
      </main>
    </>
  );
}
