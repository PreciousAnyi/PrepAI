// Kept apart from the schemas so the form doesn't download the validator.
export const INTERVIEW_TYPES = ["Technical", "Non-technical"] as const;
export const LEVELS = ["Junior", "Mid-level", "Senior"] as const;
export const CODING_TOPICS = [
  "Arrays and strings",
  "Objects and maps",
  "Recursion and trees",
  "Real product code",
] as const;
export const MAX_CV_BYTES = 3 * 1024 * 1024;
export const MAX_CODE_LENGTH = 10_000;
