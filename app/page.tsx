import Image from "next/image";
import Link from "next/link";

import { Logo } from "@/components/brand";
import { DemoButton } from "@/components/demo-button";
import { AnswerCard } from "@/components/report";
import { sampleFeedback } from "@/lib/sample";
import { buttonClass } from "@/lib/styles";

const features = [
  {
    title: "It talks like an interviewer",
    text: "PrepAI greets you, listens, and asks a follow-up when an answer is thin. Interrupt it and it stops to listen.",
  },
  {
    title: "Questions about you and the job",
    text: "Paste the job advert or add your CV, and it asks about that role and your own projects.",
  },
  {
    title: "Coaching on every answer",
    text: "See what you said, what was missing, and a stronger version built from your own words.",
  },
  {
    title: "A coding round too",
    text: "Solve a fresh task in a real editor, run the tests, and get a review of your code.",
  },
  {
    title: "Proof that you're improving",
    text: "Retake an interview and watch your scores change, with the one skill to work on next.",
  },
  {
    title: "Reports you can share",
    text: "Send a private link to a mentor or a friend, and switch it off whenever you like.",
  },
];

const engineering = [
  {
    title: "Live voice, straight to the model",
    text: "The browser streams 16 kHz audio to Gemini Live over a WebSocket. The server hands out a pass that works once, so the API key never leaves it.",
  },
  {
    title: "The server decides who sees what",
    text: "Every read and write checks the session and the owner. Each person has daily limits, counted in a transaction, so one visitor can't use up the free tier.",
  },
  {
    title: "Answers from AI, checked by code",
    text: "Everything Gemini writes must match a strict schema. For a coding task, its own solution has to pass its tests in a sandbox before you see it.",
  },
];

export default function LandingPage() {
  return (
    <>
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <Link href="/sign-in" className="rounded-lg px-3 py-2 font-semibold hover:text-lilac">
          Log in
        </Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-20 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-20 lg:pb-28">
          <div>
            <h1 className="text-4xl leading-[1.12] sm:text-5xl lg:text-[3.4rem]">
              Practise your interview out loud, before the real one
            </h1>
            <p className="mt-6 max-w-xl text-lg text-soft">
              Talk to an AI interviewer for the job you want. When you finish, it shows you how
              every answer could have been stronger.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <DemoButton />
              <Link href="/sign-up" className={`${buttonClass("secondary")} self-stretch sm:self-start`}>
                Create a free account
              </Link>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-end justify-between gap-4">
              <p className="pb-2 text-soft">From an example report</p>
              <Image src="/bot.png" alt="" width={104} height={104} priority className="-mb-1" />
            </div>
            <AnswerCard review={sampleFeedback.answers![2]} heading="h2" />
            <Link
              href="/sample-report"
              className="mt-4 inline-block py-2 font-semibold text-lilac hover:underline"
            >
              Read the whole report
            </Link>
          </div>
        </section>

        <section className="border-y border-line bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
            <h2 className="max-w-xl text-3xl">Reading questions isn&apos;t the same as answering them</h2>
            <dl className="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ title, text }) => (
                <div key={title}>
                  <dt className="font-sora text-lg font-semibold">{title}</dt>
                  <dd className="mt-2 max-w-md text-soft">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <h2 className="text-3xl">How it&apos;s built</h2>
          <p className="mt-3 max-w-xl text-soft">
            Next.js, TypeScript, Firebase and Gemini Live, designed and built by{" "}
            <a href="https://www.preciousifeanyi.com" className="font-semibold text-lilac hover:underline">
              Precious Ifeanyi
            </a>
            .
          </p>
          <div className="mt-10 grid gap-10 lg:grid-cols-3">
            {engineering.map(({ title, text }) => (
              <div key={title} className="border-t border-line pt-5">
                <h3 className="text-lg">{title}</h3>
                <p className="mt-2 text-soft">{text}</p>
              </div>
            ))}
          </div>
          <a
            href="https://github.com/PreciousAnyi/PrepAI"
            className="mt-10 inline-block py-2 font-semibold text-lilac hover:underline"
          >
            Read the code on GitHub
          </a>
        </section>
      </main>
    </>
  );
}
