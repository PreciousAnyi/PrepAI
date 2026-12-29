import { scoreColour, verdict } from "@/lib/styles";

type Props = {
  role: string;
  /** For example "Junior, technical". */
  details: string;
  feedback: Omit<Feedback, "id" | "interviewId" | "userId" | "createdAt">;
  children?: React.ReactNode;
};

const barColour = (score: number) =>
  score >= 75 ? "bg-good" : score >= 60 ? "bg-warn" : "bg-bad";

export function AnswerCard({
  review,
  heading: Heading = "h3",
}: {
  review: AnswerReview;
  heading?: "h2" | "h3";
}) {
  return (
    <article className="panel break-inside-avoid p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <Heading className="text-lg">{review.question}</Heading>
        <span className={`font-sora text-xl font-semibold ${scoreColour(review.score)}`}>
          <span className="sr-only">Score: </span>
          {review.score}
        </span>
      </div>
      <blockquote className="mt-4 border-l-2 border-line pl-4 text-soft">
        <span className="sr-only">You said: </span>
        &ldquo;{review.answer}&rdquo;
      </blockquote>
      <p className="mt-4">{review.note}</p>
      <div className="mt-4 rounded-xl bg-raised p-4">
        <p className="text-sm font-semibold text-good">A stronger answer</p>
        <p className="mt-1">{review.better}</p>
      </div>
    </article>
  );
}

function DeliveryFacts({ delivery }: { delivery: Delivery }) {
  const minutes = Math.max(1, Math.round(delivery.seconds / 60));
  const facts = [
    [`${minutes} min`, "on the call"],
    [`${delivery.wordsPerAnswer}`, "words in a typical answer"],
    [`${delivery.talkShare}%`, "of the talking was yours"],
  ];
  return (
    <section>
      <h2 className="mb-4 text-xl">How you spoke</h2>
      <div className="panel p-5 sm:p-6">
        <dl className="grid gap-5 sm:grid-cols-3">
          {facts.map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-soft">{label}</dt>
              <dd className="font-sora text-2xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 border-t border-line pt-5">
          {delivery.fillers.length ? (
            <>
              Filler words we heard:{" "}
              {delivery.fillers
                .map(({ word, count }) => `“${word}” ${count === 1 ? "once" : `${count} times`}`)
                .join(", ")}
              .
            </>
          ) : (
            "We didn't hear any filler words. Well done."
          )}
        </p>
      </div>
    </section>
  );
}

const Points = ({ title, items }: { title: string; items: string[] }) => (
  <section className="break-inside-avoid">
    <h2 className="mb-4 text-xl">{title}</h2>
    <ul className="list-disc space-y-2 pl-5 marker:text-lilac">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </section>
);

export function Report({ role, details, feedback, children }: Props) {
  const { totalScore, categoryScores, answers, delivery, transcript } = feedback;

  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <header>
        <h1 className="text-3xl break-words">{role} report</h1>
        <p className="mt-2 text-soft">{details}</p>
        {children && <div className="mt-5 flex flex-wrap gap-3 print:hidden">{children}</div>}
      </header>

      <section className="grid items-center gap-6 sm:grid-cols-[auto_1fr] sm:gap-10">
        <div>
          <p className={`font-sora text-7xl font-semibold ${scoreColour(totalScore)}`}>
            {totalScore}
            <span className="text-2xl text-soft">/100</span>
          </p>
          <p className="mt-2 font-semibold">{verdict(totalScore)}</p>
        </div>
        <p className="text-lg leading-relaxed">{feedback.finalAssessment}</p>
      </section>

      {categoryScores.length > 0 && (
        <section>
          <h2 className="mb-5 text-xl">Skills</h2>
          <ul className="space-y-6">
            {categoryScores.map(({ name, score, comment }) => (
              <li key={name} className="break-inside-avoid">
                <div className="flex justify-between gap-4 font-semibold">
                  <span>{name}</span>
                  <span className={scoreColour(score)}>{score}</span>
                </div>
                <div aria-hidden className="mt-2 h-2 rounded-full bg-raised">
                  <div className={`h-full rounded-full ${barColour(score)}`} style={{ width: `${score}%` }} />
                </div>
                <p className="mt-2 text-soft">{comment}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {answers && answers.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl">Your answers, one by one</h2>
          <div className="space-y-4">
            {answers.map((review, index) => (
              <AnswerCard key={index} review={review} />
            ))}
          </div>
        </section>
      )}

      {delivery && <DeliveryFacts delivery={delivery} />}

      <div className="grid gap-10 sm:grid-cols-2">
        <Points title="What went well" items={feedback.strengths} />
        <Points title="What to improve" items={feedback.areasForImprovement} />
      </div>

      {transcript && (
        <details className="panel p-5 print:hidden">
          <summary className="font-semibold">Read the full conversation</summary>
          <ol className="mt-5 space-y-4">
            {transcript.map(({ role, content }, index) => (
              <li key={index}>
                <span className={`block text-sm ${role === "user" ? "text-good" : "text-lilac"}`}>
                  {role === "user" ? "You" : "PrepAI"}
                </span>
                {content}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
