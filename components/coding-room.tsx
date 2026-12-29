"use client";

import { Check, Play, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/button";
import { reviewCode } from "@/lib/actions/coding.action";
import { runTests, type RunResult } from "@/lib/runCode";
import { buttonClass, scoreColour } from "@/lib/styles";

const CodeEditor = dynamic(() => import("@/components/code-editor"), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-surface" role="status" aria-label="Loading the editor" />,
});

/** The example tests are shown before running. The rest stay a surprise. */
const EXAMPLES = 2;

const callText = (name: string, args: string) => `${name}(${args.trim().slice(1, -1)})`;

function Results({ run, task }: { run: RunResult; task: CodingTask }) {
  const passed = run.results.filter((result) => result.passed).length;
  return (
    <section aria-live="polite" className="panel p-5">
      <h2 className="text-lg">
        {run.error ? "Your code didn't run" : `${passed} of ${task.tests.length} tests passed`}
      </h2>
      {run.error && <p className="mt-2 break-words text-bad">{run.error}</p>}
      <ul className="mt-3 space-y-3">
        {run.results.map((result, index) => (
          <li key={index} className="flex gap-3">
            {result.passed ? (
              <Check className="mt-1 size-4 shrink-0 text-good" aria-label="Passed" />
            ) : (
              <X className="mt-1 size-4 shrink-0 text-bad" aria-label="Failed" />
            )}
            <div className="min-w-0 font-mono text-sm break-words">
              {callText(task.functionName, task.tests[index].args)}
              {!result.passed && (
                <p className="mt-1 text-soft">
                  expected {task.tests[index].expected}, got {result.error ?? result.actual}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
      {run.logs.length > 0 && (
        <pre className="mt-4 max-h-40 overflow-auto rounded-xl bg-raised p-3 text-sm whitespace-pre-wrap">
          {run.logs.join("\n")}
        </pre>
      )}
    </section>
  );
}

function Review({ review, solution }: { review: CodeReview; solution: string }) {
  return (
    <section className="mt-12 border-t border-line pt-10">
      <h2 className="text-2xl">Your code review</h2>
      <div className="mt-5 grid items-center gap-6 sm:grid-cols-[auto_1fr] sm:gap-10">
        <p className={`font-sora text-6xl font-semibold ${scoreColour(review.score)}`}>
          {review.score}
          <span className="text-2xl text-soft">/100</span>
        </p>
        <p className="text-lg leading-relaxed">{review.summary}</p>
      </div>
      <dl className="mt-8 grid gap-6 sm:grid-cols-2">
        {[
          ["Time", review.time],
          ["Memory", review.space],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-soft">{label}</dt>
            <dd className="mt-1 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        {[
          { title: "What's good", items: review.strengths },
          { title: "What to change", items: review.improvements },
        ].map(({ title, items }) => (
          <div key={title}>
            <h3 className="text-lg">{title}</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-lilac">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <details className="panel mt-8 p-5">
        <summary className="font-semibold">Compare with one good solution</summary>
        <pre className="mt-4 overflow-x-auto text-sm">{solution}</pre>
      </details>
      <Link href="/coding" className={`${buttonClass("secondary")} mt-8`}>
        Try another task
      </Link>
    </section>
  );
}

type Props = { task: CodingTask; solution?: string };

export function CodingRoom({ task, solution }: Props) {
  const draftKey = `coding-${task.id}`;
  const [startCode, setStartCode] = useState<string | null>(null);
  const codeRef = useRef("");
  const reviewRef = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState<"running" | "reviewing" | null>(null);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(
    task.review && solution ? { review: task.review, solution } : null
  );

  // A refresh or a dropped connection shouldn't lose anyone's work.
  useEffect(() => {
    let draft: string | null = null;
    try {
      draft = localStorage.getItem(draftKey);
    } catch {} // Private browsing can block storage. The editor still works.
    codeRef.current = draft ?? task.code ?? task.starterCode;
    setStartCode(codeRef.current);
  }, [draftKey, task.code, task.starterCode]);

  const handleChange = (code: string) => {
    codeRef.current = code;
    try {
      localStorage.setItem(draftKey, code);
    } catch {}
  };

  const runAll = async () => {
    const result = await runTests(codeRef.current, task.functionName, task.tests);
    setRun(result);
    return result;
  };

  const handleRun = async () => {
    if (busy) return;
    setBusy("running");
    setError("");
    await runAll();
    setBusy(null);
  };

  const handIn = async () => {
    setBusy("reviewing");
    setError("");
    const { results } = await runAll();
    const result = await reviewCode({
      id: task.id,
      code: codeRef.current,
      passed: results.filter(({ passed }) => passed).length,
    }).catch(() => ({
      success: false as const,
      message: "We couldn't reach PrepAI. Your code is saved here, so try again.",
    }));
    setBusy(null);
    if (!result.success) return setError(result.message);
    setFinished({ review: result.review, solution: result.solution });
    requestAnimationFrame(() => reviewRef.current?.scrollIntoView());
  };

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr]">
        {/* Without min-w-0, a long example makes the page wider than a phone. */}
        <div className="min-w-0">
          <h1 className="text-2xl break-words sm:text-3xl">{task.title}</h1>
          <p className="mt-2 text-soft">
            {task.level}, {task.topic.toLowerCase()}, JavaScript
          </p>
          <p className="mt-6 whitespace-pre-line">{task.statement}</p>
          <h2 className="mt-8 text-lg">Examples</h2>
          <ul className="mt-3 space-y-3">
            {task.tests.slice(0, EXAMPLES).map(({ args, expected }) => (
              <li key={args} className="rounded-xl bg-surface p-4 font-mono text-sm break-words">
                {callText(task.functionName, args)}
                <span className="mt-1 block text-good">returns {expected}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="h-[24rem] overflow-hidden rounded-2xl border border-line focus-within:border-lilac lg:h-[30rem]">
            {startCode !== null && (
              <CodeEditor initialCode={startCode} onChange={handleChange} onRun={handleRun} />
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button look="secondary" onClick={handleRun} disabled={busy !== null} pending={busy === "running"} pendingText="Running...">
              <Play className="size-4" aria-hidden />
              Run tests
            </Button>
            <Button onClick={handIn} disabled={busy !== null} pending={busy === "reviewing"} pendingText="Reviewing your code...">
              {finished ? "Hand in again" : "Hand in for review"}
            </Button>
          </div>
          {error && (
            <p role="alert" className="rounded-xl border border-bad/40 bg-bad/10 px-4 py-3 text-bad">
              {error}
            </p>
          )}
          {run && <Results run={run} task={task} />}
        </div>
      </div>
      <div ref={reviewRef}>{finished && <Review {...finished} />}</div>
    </>
  );
}
