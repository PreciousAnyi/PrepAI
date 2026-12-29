import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PrintButton } from "@/components/print-button";
import { Report } from "@/components/report";
import { ShareButton } from "@/components/share-button";
import { getFeedback, getInterview, getMyAttempts } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { buttonClass, formatDate } from "@/lib/styles";

export const metadata: Metadata = { title: "Your report" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attempt?: string }>;
};

export default async function FeedbackPage({ params, searchParams }: Props) {
  await requireUser();
  const [{ id }, { attempt }] = await Promise.all([params, searchParams]);
  const [interview, all] = await Promise.all([getInterview(id), getMyAttempts()]);
  if (!interview) notFound();

  const attempts = all.filter(({ interviewId }) => interviewId === id);
  if (attempts.length === 0) redirect(`/create-interview/${id}`);

  const chosen = attempts.find((item) => item.id === attempt) ?? attempts[attempts.length - 1];
  const feedback = await getFeedback(chosen.id);
  if (!feedback) notFound();

  return (
    <Report
      role={interview.role}
      details={`${interview.level}, ${interview.type.toLowerCase()}, ${formatDate(feedback.createdAt)}`}
      feedback={feedback}
    >
      <Link href={`/create-interview/${id}`} className={buttonClass()}>
        Practise again
      </Link>
      <PrintButton />
      <ShareButton key={feedback.id} feedbackId={feedback.id} token={feedback.shareToken} />
      {attempts.length > 1 && (
        <nav aria-label="Your attempts" className="flex w-full flex-wrap items-center gap-2 pt-2">
          <span className="text-soft">Attempts:</span>
          {attempts.map((item, index) => (
            <Link
              key={item.id}
              href={`?attempt=${item.id}`}
              aria-current={item.id === chosen.id ? "page" : undefined}
              className="rounded-lg border border-line px-3 py-2 hover:bg-raised aria-[current]:border-lilac aria-[current]:bg-brand-deep"
            >
              {index + 1}: {item.totalScore}
            </Link>
          ))}
        </nav>
      )}
    </Report>
  );
}
