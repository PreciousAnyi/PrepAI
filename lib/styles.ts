export type ButtonStyle = "primary" | "secondary" | "danger";

const looks: Record<ButtonStyle, string> = {
  primary: "bg-brand text-white hover:bg-[#8f3b93]",
  secondary: "border border-line bg-surface text-ink hover:bg-raised",
  danger: "bg-[#b3392b] text-white hover:bg-[#c44536]",
};

export const buttonClass = (look: ButtonStyle = "primary") =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${looks[look]}`;

export const scoreColour = (score: number) =>
  score >= 75 ? "text-good" : score >= 60 ? "text-warn" : "text-bad";

export const verdict = (score: number) =>
  score >= 85
    ? "Ready for the real thing"
    : score >= 75
    ? "Strong, with small gaps"
    : score >= 60
    ? "Promising, keep going"
    : "Needs more practice";

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso)
  );
