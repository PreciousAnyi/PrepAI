import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Logo } from "@/components/brand";
import { Report } from "@/components/report";
import { getSharedReport } from "@/lib/data";
import { buttonClass, formatDate } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Shared interview report",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const dynamic = "force-dynamic"; // Stops working the moment sharing is off.

export default async function SharedReportPage({ params }: { params: Promise<{ token: string }> }) {
  const shared = await getSharedReport((await params).token);
  if (!shared) notFound();
  const { role, level, type, createdAt, feedback } = shared;

  return (
    <>
      <header className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 print:hidden">
        <Logo />
        <Link href="/" className={buttonClass("secondary")}>
          Try PrepAI
        </Link>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
        <Report
          role={role}
          details={`${level}, ${type.toLowerCase()}, ${formatDate(createdAt)}`}
          feedback={feedback}
        />
      </main>
    </>
  );
}
