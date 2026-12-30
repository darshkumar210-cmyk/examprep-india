import { NextResponse } from "next/server";
import { GEMINI_TEXT_MODEL, getGeminiClient, hasGeminiKey } from "@/lib/gemini";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const MODES = {
  doubt: {
    title: "AI Doubt Solver",
    system:
      "You are an expert Indian competitive exam tutor on ExamPrep India. Solve the student's doubt clearly step by step. Use plain formatting with clear headings or numbered steps. Never invent official exam dates or notifications.",
  },
  notes: {
    title: "AI Revision Notes",
    system:
      "Create crisp, exam-oriented revision notes with key formulas, facts, common traps, and quick memory tips tailored for Indian competitive exams.",
  },
  flashcards: {
    title: "AI Flashcards",
    system:
      "Generate 6 concise Q/A flashcards for rapid active recall. Format clearly as Card 1..6 with Front and Back sections.",
  },
  planner: {
    title: "AI Study Planner",
    system:
      "Build a realistic weekly study schedule with daily blocks, revision slots, and mock analysis time suited for an Indian exam aspirant. Never claim official syllabus changes.",
  },
  explainer: {
    title: "AI Concept Explainer",
    system:
      "Explain the requested concept from fundamentals to exam-level application using one worked example and two quick takeaways.",
  },
  feedback: {
    title: "AI Answer Feedback",
    system:
      "Review the student's written answer constructively: highlight strengths, factual or structural gaps, how to score higher, and an improved model outline.",
  },
} as const;

type ModeKey = keyof typeof MODES;

export async function POST(request: Request) {
  const limit = rateLimit(`ai-assistant:${clientKey(request)}`, 15, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Rate limit reached. Please try again in ${limit.retryAfterSeconds} seconds.` },
      { status: 429 },
    );
  }

  if (!hasGeminiKey()) {
    return NextResponse.json(
      {
        error:
          "AI Study Assistant requires a server-side GEMINI_API_KEY. Please configure GEMINI_API_KEY in Settings > Secrets.",
      },
      { status: 503 },
    );
  }

  let body: {
    mode?: unknown;
    prompt?: unknown;
    exam?: unknown;
    subject?: unknown;
    language?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const modeKey = (typeof body.mode === "string" && body.mode in MODES ? body.mode : "doubt") as ModeKey;
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 2500) : "";
  const exam = typeof body.exam === "string" ? body.exam.trim().slice(0, 80) : "Competitive Exam";
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 80) : "General";
  const language = body.language === "hi" ? "Hindi (Devanagari script, keep formulas/symbols standard)" : "English";

  if (prompt.length < 4) {
    return NextResponse.json({ error: "Please enter at least 4 characters describing your topic or question." }, { status: 400 });
  }

  const modeMeta = MODES[modeKey];
  const systemInstruction = `${modeMeta.system}\nTarget Exam: ${exam}\nSubject: ${subject}\nRespond strictly in: ${language}.\nClearly treat your response as AI-generated study guidance, not official exam notification data.`;

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: GEMINI_TEXT_MODEL,
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
    });
    const text = interaction.output_text?.trim();
    if (!text) {
      return NextResponse.json({ error: "The AI returned an empty response. Please retry." }, { status: 502 });
    }
    return NextResponse.json({
      mode: modeKey,
      title: modeMeta.title,
      content: text,
      aiGenerated: true,
      model: GEMINI_TEXT_MODEL,
    });
  } catch (error) {
    console.error("AI assistant error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to generate an AI response right now. Please check your Gemini API key/quota and retry." },
      { status: 502 },
    );
  }
}
