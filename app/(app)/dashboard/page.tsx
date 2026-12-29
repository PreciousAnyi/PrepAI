import { Code, FileText, Mic, Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ScoreTrend } from "@/components/score-trend";
import { getMyAttempts, getMyCodingRounds, getMyInterviews } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { buttonClass, formatDate, scoreColour } from "@/lib/styles";

export const metadata: Metadata = { title: "Your interviews" };

/** Reports from before December 2026 used slightly different names. */
const OLD_NAMES: Record<string, string> = {
  "Problem Solving": "Problem-Solving",
  "Cultural Fit": "Cultural & Role Fit",
  "Confidence and Clarity": "Confidence & Clarity",
};

/** The skill with the lowest average over the last three interviews. */
function weakestSkill(attempts: Attempt[]) {
  const totals = new Map<string, number[]>();
  for (const attempt of attempts.slice(-3))
    for (const { name: saved, score } of attempt.categoryScores) {
      const name = OLD_NAMES[saved] ?? saved;
      totals.set(name, [...(totals.get(name) ?? []), score]);
    }

  return [...totals]
    .map(([name, scores]) => ({
      name,
      average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    }))
    .sort((a, b) => a.average - b.average)[0];
}

function Progress({ attempts }: { attempts: Attempt[] }) {
  const latest = attempts[attempts.length - 1];
  const change = latest.totalScore - attempts[0].totalScore;
  const focus = weakestSkill(attempts);

  return (
    <section aria-label="Your progress" className="panel mb-10 grid gap-8 p-6 md:grid-cols-[1fr_1.4fr]">
      <dl className="grid grid-cols-2 gap-6 md:grid-cols-1">
        <div>
          <dt className="text-soft">Latest score</dt>
          <dd className="mt-1 flex flex-wrap items-baseline gap-x-3">
            <span className={`font-sora text-4xl font-semibold ${scoreColour(latest.totalScore)}`}>
              {latest.totalScore}
            </span>
            {attempts.length > 1 && change !== 0 && (
              <span className="text-soft">
                {change > 0 ? `up ${change}` : `down ${-change}`} since your first
              </span>
            )}
          </dd>
        </div>
        {focus && (
          <div>
            <dt className="text-soft">Work on next</dt>
            <dd className="mt-1 text-lg font-semibold">
              {focus.name}
              <span className="block text-base font-normal text-soft">
                averaging {focus.average}
              </span>
            </dd>
          </div>
        )}
      </dl>
      {attempts.length > 1 ? (
        <ScoreTrend attempts={attempts} />
      ) : (
        <p className="self-center text-soft">
          Finish another interview and your progress will be charted here.
        </p>
      )}
    </section>
  );
}

function InterviewRow({ interview, attempts }: { interview: Interview; attempts: Attempt[] }) {
  const latest = attempts[attempts.length - 1];
  return (
    <li className="panel flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
      <Image
        src={interview.coverImage || "/bot-head.png"}
        alt=""
        width={48}
        height={48}
        className="hidden size-12 rounded-full object-cover sm:block"
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-lg break-words">{interview.role}</h3>
        <p className="mt-1 text-soft">
          {interview.level}, {interview.type.toLowerCase()}, {interview.questions.length}{" "}
          {interview.questions.length === 1 ? "question" : "questions"}
          {interview.tailored && ", from a job advert"}
          {interview.fromCv && ", from your CV"}
        </p>
        <p className="mt-1 text-sm text-soft">
          {[interview.techstack.join(", "), formatDate(interview.createdAt)]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <div className="flex items-center gap-3">
        {latest && (
          <Link
            href={`/create-interview/${interview.id}/feedback`}
            className={`${buttonClass("secondary")} flex-1 sm:flex-none`}
          >
            <FileText className="size-4" aria-hidden />
            Report
            <span className={scoreColour(latest.totalScore)}>{latest.totalScore}</span>
          </Link>
        )}
        <Link
          href={`/create-interview/${interview.id}`}
          className={`${buttonClass(latest ? "secondary" : "primary")} flex-1 sm:flex-none`}
        >
          <Mic className="size-4" aria-hidden />
          {latest ? "Retake" : "Start"}
        </Link>
      </div>
    </li>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [interviews, attempts, codingRounds] = await Promise.all([
    getMyInterviews(),
    getMyAttempts(),
    getMyCodingRounds(),
  ]);

  return (
    <>
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl">
            {user.isGuest ? "Welcome to the demo" : `Hi, ${user.name.split(" ")[0]}`}
          </h1>
          <p className="mt-2 max-w-prose text-soft">
            {user.isGuest
              ? "Open the example report, or start the interview and talk to PrepAI yourself. Everything here is deleted after a day."
              : interviews.length
              ? "Pick up where you left off, or practise for something new."
              : "Create your first interview. It takes about a minute."}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Link href="/coding" className={buttonClass("secondary")}>
            <Code className="size-5" aria-hidden />
            Coding round
          </Link>
          <Link href="/create-interview" className={buttonClass()}>
            <Plus className="size-5" aria-hidden />
            New interview
          </Link>
        </div>
      </div>

      {attempts.length > 0 && <Progress attempts={attempts} />}

      <h2 className="mb-4 text-xl">Your interviews</h2>
      {interviews.length ? (
        <ul className="space-y-3">
          {interviews.map((interview) => (
            <InterviewRow
              key={interview.id}
              interview={interview}
              attempts={attempts.filter(({ interviewId }) => interviewId === interview.id)}
            />
          ))}
        </ul>
      ) : (
        <div className="panel flex flex-col items-center px-6 py-12 text-center">
          <Image src="/bot.png" alt="" width={140} height={140} />
          <p className="mt-4 text-soft">Nothing here yet. Your interviews will show up in this list.</p>
        </div>
      )}

      {codingRounds.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl">Your coding rounds</h2>
          <ul className="panel divide-y divide-line">
            {codingRounds.map(({ id, title, topic, level, review }) => (
              <li key={id}>
                <Link
                  href={`/coding/${id}`}
                  className="flex items-center justify-between gap-4 rounded-2xl p-5 hover:bg-raised"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold break-words">{title}</span>
                    <span className="text-soft">
                      {level}, {topic.toLowerCase()}
                    </span>
                  </span>
                  {review ? (
                    <span className={`font-sora text-xl font-semibold ${scoreColour(review.score)}`}>
                      <span className="sr-only">Score: </span>
                      {review.score}
                    </span>
                  ) : (
                    <span className="shrink-0 text-soft">Not handed in</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
