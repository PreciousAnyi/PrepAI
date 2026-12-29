"use server";

import {
  Behavior,
  Modality,
  Type,
  type FunctionDeclaration,
  type LiveConnectConfig,
} from "@google/genai";

import { getInterview } from "@/lib/data";
import { friendlyGeminiError, getGemini, LIVE_MODEL } from "@/lib/gemini";
import { getCurrentUser } from "@/lib/session";
import { returnUse, takeUse } from "@/lib/usage";

const interviewerPrompt = (interview: Interview) => `You are a professional job interviewer conducting a real-time voice interview with a candidate for a ${interview.level} ${interview.role} position. Your goal is to assess their qualifications, motivation, and fit for the role.

Ask these questions, one at a time and in this order:
${interview.questions.map((question) => `- ${question}`).join("\n")}

Start by greeting the candidate and thanking them for their time, then ask the first question.

Listen actively and acknowledge each answer before moving on. Ask a brief follow-up question if an answer is vague. Do not give the candidate the answers or score them during the interview.
If you are asked about the company and are unsure, tell the candidate that HR can give more details.
Be professional, warm and welcoming. This is a voice conversation, so keep every response short and natural, and don't ramble.

When all the questions are done, thank the candidate, tell them their feedback will be ready in a moment, say goodbye, and then call end_interview. Also say goodbye and call end_interview if the candidate asks to stop.`;

const creatorPrompt = (name: string) => `You are PrepAI's friendly assistant. You help ${name} set up a practice job interview by voice.

Greet them, then find out these things, asking one short question at a time:
1. The job role they want to practise for.
2. Whether the interview should be technical or non-technical.
3. Their level: junior, mid-level or senior.
4. The tech stack or main skills to cover.
5. How many questions they want, from 1 to 15.

Then briefly repeat the details back. Once they confirm, say you are creating it now and call create_interview.
If it succeeds, tell them their interview is ready and will open next, say goodbye, and then call end_interview. If it fails, apologise, tell them the reason, and offer to try again.
Keep every response short and natural, because this is a voice conversation.`;

const endInterview: FunctionDeclaration = {
  name: "end_interview",
  description:
    "Ends the call. Only call this after you have finished saying goodbye.",
  behavior: Behavior.BLOCKING,
};

const createInterviewTool: FunctionDeclaration = {
  name: "create_interview",
  description:
    "Creates the practice interview. Call it once the user has confirmed the details.",
  behavior: Behavior.BLOCKING,
  parameters: {
    type: Type.OBJECT,
    properties: {
      role: { type: Type.STRING, description: "The job role" },
      type: { type: Type.STRING, enum: ["Technical", "Non-technical"] },
      level: { type: Type.STRING, enum: ["Junior", "Mid-level", "Senior"] },
      techstack: {
        type: Type.STRING,
        description: "Skills or technologies, separated by commas",
      },
      amount: { type: Type.INTEGER, description: "Number of questions, 1-15" },
    },
    required: ["role", "type", "level", "techstack", "amount"],
  },
};

/**
 * Creates a one-use pass that lets this browser start a single voice call.
 * The API key and the instructions stay on the server.
 */
export async function createLiveToken(
  params: { type: "generate" } | { type: "interview"; interviewId: string }
): Promise<LiveTokenResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Please log in again." };

  let systemInstruction = creatorPrompt(user.isGuest ? "the user" : user.name);
  let functionDeclarations = [createInterviewTool, endInterview];

  if (params.type === "interview") {
    const interview = await getInterview(params.interviewId);
    if (!interview)
      return { success: false, message: "We couldn't find this interview." };
    systemInstruction = interviewerPrompt(interview);
    functionDeclarations = [endInterview];
  }

  const limit = await takeUse(user, "call");
  if (limit) return { success: false, message: limit };

  const config: LiveConnectConfig = {
    responseModalities: [Modality.AUDIO],
    systemInstruction,
    tools: [{ functionDeclarations }],
    speechConfig: {
      voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
    },
    inputAudioTranscription: {},
    outputAudioTranscription: {},
    // Without this, Google ends voice calls after 15 minutes.
    contextWindowCompression: { slidingWindow: {} },
  };

  try {
    const token = await getGemini().authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(Date.now() + 2 * 60 * 1000).toISOString(),
        liveConnectConstraints: { model: LIVE_MODEL, config },
      },
    });
    if (!token.name) throw new Error("Gemini returned an empty token");

    return { success: true, token: token.name, model: LIVE_MODEL };
  } catch (error) {
    console.error("Could not create a voice pass:", error);
    await returnUse(user, "call").catch(() => {});
    return {
      success: false,
      message: friendlyGeminiError(
        error,
        "We couldn't start the call. Please try again."
      ),
    };
  }
}
