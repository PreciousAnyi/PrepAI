import { z } from "zod";

import { CODING_TOPICS, INTERVIEW_TYPES, LEVELS, MAX_CV_BYTES } from "./options";

/** Images are uploaded straight to Cloudinary; accept nothing else. */
export const imageUrlSchema = z
  .union([z.literal(""), z.string().startsWith("https://res.cloudinary.com/")])
  .catch("");

const amountError = "Choose between 1 and 15 questions.";

export const interviewSchema = z.object({
  role: z.string().trim().min(1, "Enter the role you want to practise for.").max(100),
  type: z.enum(INTERVIEW_TYPES),
  level: z.enum(LEVELS),
  techstack: z.string().trim().max(300),
  amount: z.coerce.number(amountError).int(amountError).min(1, amountError).max(15, amountError),
  jobDescription: z
    .string()
    .trim()
    .max(8000, "That job advert is too long. Paste just the main part.")
    .optional(),
  brandLogo: imageUrlSchema,
  // An empty file is what a form sends when nothing was chosen.
  cv: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_CV_BYTES, "Choose a CV under 3 MB.")
    .optional(),
});

export const CATEGORIES = [
  "Communication Skills",
  "Technical Knowledge",
  "Problem-Solving",
  "Cultural & Role Fit",
  "Confidence & Clarity",
] as const;

const score = z.number().min(0).max(100);

export const feedbackSchema = z.object({
  totalScore: score,
  categoryScores: z
    .array(z.object({ name: z.enum(CATEGORIES), score, comment: z.string() }))
    .length(CATEGORIES.length),
  strengths: z.array(z.string()),
  areasForImprovement: z.array(z.string()),
  finalAssessment: z.string(),
  answers: z.array(
    z.object({
      question: z.string(),
      answer: z.string(),
      score,
      note: z.string(),
      better: z.string(),
    })
  ),
});

export const codingInputSchema = z.object({
  topic: z.enum(CODING_TOPICS),
  level: z.enum(LEVELS),
});

const isJson = (text: string) => {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
};

/** A coding task, as Gemini writes it. */
export const codingTaskSchema = z.object({
  title: z.string().max(100),
  statement: z.string(),
  functionName: z.string().regex(/^[a-zA-Z_$][\w$]*$/),
  starterCode: z.string(),
  solution: z.string(),
  tests: z
    .array(z.object({ args: z.string(), expected: z.string() }))
    .min(3)
    .transform((tests) =>
      tests.filter(({ args, expected }) => isJson(expected) && isJson(args) && Array.isArray(JSON.parse(args)))
    ),
});

export const codeReviewSchema = z.object({
  score,
  summary: z.string(),
  time: z.string(),
  space: z.string(),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
});
