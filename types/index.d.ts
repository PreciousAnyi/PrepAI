interface Feedback {
  id: string;
  interviewId: string;
  totalScore: number;
  categoryScores: Array<{
    name: string;
    score: number;
    comment: string;
  }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

interface Interview {
  id?: string;
  role: string;
  level: string;
  questions: string[];
  techstack: string[];
  createdAt: string;
  userId: string;
  type: string;
  coverImage?: string;
  finalized: boolean;
}

interface TranscriptMessage {
  role: "user" | "assistant";
  content: string;
}

interface CreateInterviewParams {
  role: string;
  type: string;
  level: string;
  techstack: string;
  amount: string | number;
  brandLogo?: string | null;
}

type ActionResult = { success: true } | { success: false; message: string };

type LiveTokenResult =
  | { success: true; token: string; model: string }
  | { success: false; message: string };

interface CreateFeedbackParams {
  interviewId: string;
  transcript: TranscriptMessage[];
}

interface User {
  name: string;
  email: string;
  id: string;
  profileImageUrl: string;
}

interface InterviewCardProps {
  id?: string;
  userId?: string;
  role: string;
  type: string;
  techstack: string[];
  createdAt?: string;
  level?: string;
  brandLogoUrl?: string | null;
  hasFeedback: boolean;
}

interface AgentProps {
  userName: string;
  interviewId?: string;
  type: "generate" | "interview";
  profileImageUrl: string;
  interviewLevel?: string;
  interviewType?: string;
  interviewRole?: string;

}

interface RouteParams {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string>>;
}

interface SignInParams {
  email: string;
  idToken: string;
}

interface SignUpParams {
  uid: string;
  name: string;
  email: string;
  password: string;
  profileImageUrl?: string;
}

type FormType = "sign-in" | "sign-up";

interface InterviewFormProps {
  interviewId: string;
  role: string;
  level: string;
  type: string;
  techstack: string[];
  amount: number;
}

interface TechIconProps {
  techStack: string[];
}

interface AuthFormProps {
  type: 'sign-in' | 'sign-up'
}