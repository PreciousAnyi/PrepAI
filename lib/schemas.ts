import { z } from "zod";

import { INTERVIEW_TYPES, LEVELS } from "./options";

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
