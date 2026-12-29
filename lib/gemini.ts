import "server-only";

import { ApiError, GoogleGenAI } from "@google/genai";
import { z } from "zod";

// Google retires models regularly. If one stops working, set these in Vercel
// (or change the defaults here) instead of hunting through the code.
export const TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-3.8-flash";
export const LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || "gemini-live-1";

export const getGemini = () =>
  new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    // The Live API and its browser tokens are only served on v1beta.
    httpOptions: { apiVersion: "v1beta" },
  });

/** Ask Gemini for JSON and check that it really has the shape we need. */
export async function generateJson<T extends z.ZodType>(params: {
  schema: T;
  system: string;
  prompt: string;
}): Promise<z.infer<T>> {
  const jsonSchema = z.toJSONSchema(params.schema);
  delete jsonSchema.$schema;

  const response = await getGemini().models.generateContent({
    model: TEXT_MODEL,
    contents: params.prompt,
    config: {
      systemInstruction: params.system,
      responseMimeType: "application/json",
      responseJsonSchema: jsonSchema,
    },
  });

  return params.schema.parse(JSON.parse(response.text ?? ""));
}

/** A message that is safe and useful to show to the person using the app. */
export function friendlyGeminiError(error: unknown, fallback: string) {
  if (error instanceof ApiError && error.status === 429)
    return "PrepAI has reached its free limit for now. Please try again later.";
  return fallback;
}
