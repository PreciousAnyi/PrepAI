import type { Metadata, Viewport } from "next";
import { Red_Hat_Text, Sora } from "next/font/google";

import { SITE_URL } from "@/lib/site";
import "./globals.css";

const sora = Sora({ variable: "--font-sora-face", subsets: ["latin"] });
const redHat = Red_Hat_Text({ variable: "--font-red-hat-face", subsets: ["latin"] });

const description =
  "Practise a real job interview out loud with an AI interviewer, then get honest coaching on every answer.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "PrepAI: practise your interview out loud", template: "%s | PrepAI" },
  description,
  openGraph: { title: "Practise your interview out loud", description, siteName: "PrepAI", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#131014" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${redHat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
