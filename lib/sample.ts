// The example report on the public site. Guests also start with a copy of it,
// so the dashboard has something to show before their first interview.

export const sampleInterview: Omit<Interview, "id" | "userId" | "createdAt"> = {
  role: "Frontend Engineer",
  type: "Technical",
  level: "Mid-level",
  techstack: ["React", "TypeScript", "Next.js"],
  questions: [
    "Tell me about a slow page you made faster. What did you change?",
    "When would you fetch data on the server instead of in the browser?",
    "How do you decide what to test in a React application?",
  ],
};

const transcript: TranscriptMessage[] = [
  {
    role: "assistant",
    content:
      "Hello, thanks for making the time today. Let's start with some real work. Tell me about a slow page you made faster. What did you change?",
  },
  {
    role: "user",
    content:
      "So, um, our dashboard was basically loading everything in the browser. It took maybe six seconds on a phone. I moved the first query to the server and streamed the rest, and it went down to about two.",
  },
  {
    role: "assistant",
    content:
      "That's a clear improvement. When would you fetch data on the server instead of in the browser?",
  },
  {
    role: "user",
    content:
      "Mostly when the first screen needs it, or when there's a key I can't expose. If it changes after a click, um, I'd keep it in the browser.",
  },
  {
    role: "assistant",
    content: "Good. Last one. How do you decide what to test in a React application?",
  },
  {
    role: "user",
    content:
      "I try to test everything, really. Every component gets a test, and actually we aim for ninety percent coverage.",
  },
  {
    role: "assistant",
    content:
      "Thank you. Your feedback will be ready in a moment. It was good speaking with you. Goodbye.",
  },
];

export const sampleFeedback: Omit<
  Feedback,
  "id" | "interviewId" | "userId" | "createdAt"
> = {
  totalScore: 74,
  categoryScores: [
    {
      name: "Communication Skills",
      score: 80,
      comment: "You answer the question first and explain after, which is easy to follow.",
    },
    {
      name: "Technical Knowledge",
      score: 78,
      comment: "You understand server rendering and streaming, and you use them for the right reasons.",
    },
    {
      name: "Problem-Solving",
      score: 74,
      comment: "You found the real cause of the slow page. Say how you found it, not only what you changed.",
    },
    {
      name: "Cultural & Role Fit",
      score: 72,
      comment: "You clearly care about users. You didn't mention working with anyone else.",
    },
    {
      name: "Confidence & Clarity",
      score: 66,
      comment: "Words like \"maybe\" and \"basically\" make strong results sound uncertain.",
    },
  ],
  strengths: [
    "You gave a real before and after: six seconds down to two.",
    "You chose server or browser based on what the user needs, not on habit.",
  ],
  areasForImprovement: [
    "Explain how you measured the slow page before you changed it.",
    "Talk about what a test protects, rather than a coverage number.",
    "Name who you worked with and what they needed.",
  ],
  finalAssessment:
    "A solid mid-level performance. The performance story was your best answer because it had a real problem and a real number. The testing answer was the weakest: aiming to test everything suggests you haven't had to choose what matters. Fix that one, and drop the hedging words, and this becomes a strong interview.",
  answers: [
    {
      question: "Tell me about a slow page you made faster. What did you change?",
      answer:
        "It took maybe six seconds on a phone. I moved the first query to the server and streamed the rest, and it went down to about two.",
      score: 82,
      note: "Specific and honest. It's missing how you found the cause.",
      better:
        "Our dashboard took six seconds on a mid-range phone. I recorded a performance trace and saw three requests waiting on each other. I moved the first to the server and streamed the other two, and the page was usable in two seconds.",
    },
    {
      question: "When would you fetch data on the server instead of in the browser?",
      answer:
        "Mostly when the first screen needs it, or when there's a key I can't expose.",
      score: 79,
      note: "The right two reasons. One trade-off would show more depth.",
      better:
        "On the server when the first screen needs it or a secret is involved. In the browser when it changes after a click. The cost of the server is that a slow query can hold up the page, so I stream anything that isn't essential.",
    },
    {
      question: "How do you decide what to test in a React application?",
      answer:
        "I try to test everything, really. Every component gets a test, and we aim for ninety percent coverage.",
      score: 58,
      note: "Coverage says what ran, not what is protected. Interviewers listen for judgement here.",
      better:
        "I start with what would hurt most if it broke, like sign-in and checkout, and test those the way a user would. Tricky logic gets unit tests. I skip tests that only repeat the markup.",
    },
  ],
  delivery: {
    seconds: 312,
    answers: 3,
    wordsPerAnswer: 28,
    talkShare: 53,
    fillers: [
      { word: "um", count: 2 },
      { word: "basically", count: 1 },
      { word: "actually", count: 1 },
    ],
  },
  transcript,
};
