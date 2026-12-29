const FILLERS = [
  "um",
  "uh",
  "erm",
  "you know",
  "sort of",
  "kind of",
  "basically",
  "actually",
  "literally",
  "I mean",
];

const countWords = (text: string) => text.match(/[\p{L}\p{N}'’-]+/gu)?.length ?? 0;

/** Facts about how someone spoke. Counted, not guessed by the AI. */
export function measureDelivery(
  transcript: TranscriptMessage[],
  seconds: number
): Delivery {
  const answers = transcript.filter(({ role }) => role === "user");
  const said = answers.map(({ content }) => content).join("\n");
  const mine = countWords(said);
  const all = transcript.reduce((sum, { content }) => sum + countWords(content), 0);

  return {
    seconds: Math.round(Math.min(Math.max(seconds, 0), 60 * 60)) || 0,
    answers: answers.length,
    wordsPerAnswer: answers.length ? Math.round(mine / answers.length) : 0,
    talkShare: all ? Math.round((mine / all) * 100) : 0,
    fillers: FILLERS.map((word) => ({
      word,
      count: said.match(new RegExp(`\\b${word}\\b`, "gi"))?.length ?? 0,
    }))
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count),
  };
}
