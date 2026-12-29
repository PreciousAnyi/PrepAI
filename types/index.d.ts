interface User {
  id: string;
  name: string;
  email: string;
  profileImageUrl?: string;
  isGuest?: boolean;
}

interface Interview {
  id: string;
  userId: string;
  role: string;
  type: string;
  level: string;
  techstack: string[];
  questions: string[];
  coverImage?: string;
  /** True when the questions were written from a pasted job advert. */
  tailored?: boolean;
  createdAt: string;
}

interface TranscriptMessage {
  role: "user" | "assistant";
  content: string;
}

interface CategoryScore {
  name: string;
  score: number;
  comment: string;
}

interface AnswerReview {
  question: string;
  answer: string;
  score: number;
  note: string;
  better: string;
}

interface Delivery {
  seconds: number;
  answers: number;
  wordsPerAnswer: number;
  /** Share of all the words that the candidate said, 0-100. */
  talkShare: number;
  fillers: { word: string; count: number }[];
}

interface Feedback {
  id: string;
  interviewId: string;
  userId: string;
  totalScore: number;
  categoryScores: CategoryScore[];
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
  // Feedback saved before December 2026 does not have these.
  answers?: AnswerReview[];
  delivery?: Delivery;
  transcript?: TranscriptMessage[];
}

/** The small part of a feedback document that lists and charts need. */
type Attempt = Pick<
  Feedback,
  "id" | "interviewId" | "totalScore" | "categoryScores" | "createdAt"
>;

interface CreateInterviewInput {
  role: string;
  type: string;
  level: string;
  techstack: string;
  amount: string | number;
  jobDescription?: string;
  brandLogo?: string;
}

type Failure = { success: false; message: string };
type CreateInterviewResult = { success: true; interviewId: string } | Failure;
type CreateFeedbackResult = { success: true; feedbackId: string } | Failure;
type LiveTokenResult =
  | { success: true; token: string; model: string }
  | Failure;

/** What the sign-in forms get back when something needs fixing. */
type FormState = {
  error?: string;
  message?: string;
  name?: string;
  email?: string;
} | null;
