# PrepAI

Practise a real job interview out loud with an AI interviewer, then get coaching on every answer.

**Live:** https://prep-ai-nine.vercel.app (try it without an account)

## What it does

- **Live voice interviews** with Gemini Live. It listens, asks follow-ups, and stops when you interrupt.
- **Questions from the actual job.** Fill in a short form, paste a job advert, or set it up by voice.
- **A coaching report** with a stronger version of each answer, filler words, talk time and a full transcript.
- **A coding round** with a real editor, tests and a code review.
- **Questions about your CV**, and private links to share a report.
- **Progress over time**, with the one skill to work on next.

## How it works

```
Browser ── asks for a pass ──▶ Server action ── checks session, owner, daily limit ──▶ Gemini
   │                                                                                     │
   ◀──────────────────────────── one-use pass ◀──────────────────────────────────────────┘
   │
   └── 16 kHz audio over WebSocket ◀──▶ Gemini Live
```

- **The API key never reaches the browser.** The pass works once, and the model, instructions and tools are fixed inside it.
- **No Firebase code in the browser.** Sign-in runs on the server and sets an httpOnly session cookie.
- **Every read and write checks the owner** (`lib/data.ts`).
- **Daily limits** are counted in a Firestore transaction (`lib/usage.ts`), so one person can't use up the free tier, and some calls are always kept for guests.
- **AI output is checked against a schema** before it is saved. Delivery facts are counted in code (`lib/delivery.ts`).
- **Code from the coding round** runs in a worker inside a sandboxed frame (`lib/runCode.ts`), with no access to the page or the network. The AI's solution must pass its own tests there before a task is shown.
- **Guests** get a private demo that is deleted after a day (`lib/guest.ts`).

Built with Next.js 15, React 19, TypeScript, Tailwind CSS 4, Firebase and the Google Gen AI SDK.

## Run it

```bash
npm install
npm run dev
```

Create `.env.local` with:

| Name | What it is |
| --- | --- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | From Google AI Studio |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Firebase service account |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | For profile pictures and logos |
| `GEMINI_TEXT_MODEL`, `GEMINI_LIVE_MODEL`, `VOICE_CALLS_PER_DAY` | Optional overrides |

Check it with `npm run lint`, `npm run typecheck` and `npm test`.
