import { NextResponse } from "next/server";
import { GEMINI_TEXT_MODEL, getGeminiClient, hasGeminiKey } from "@/lib/gemini";
import { clientKey, rateLimit } from "@/lib/rate-limit";

interface GeneratedQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

function validateGeneratedQuestions(raw: unknown): GeneratedQuestion[] {
  if (!Array.isArray(raw)) return [];
  const valid: GeneratedQuestion[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const question = typeof rec.question === "string" ? rec.question.trim() : "";
    const options = Array.isArray(rec.options)
      ? rec.options.map((opt) => (typeof opt === "string" ? opt.trim() : "")).filter(Boolean)
      : [];
    const correctAnswer = typeof rec.correctAnswer === "number" ? Math.round(rec.correctAnswer) : -1;
    const explanation = typeof rec.explanation === "string" ? rec.explanation.trim() : "";
    if (
      question.length >= 8 &&
      options.length === 4 &&
      correctAnswer >= 0 &&
      correctAnswer <= 3 &&
      explanation.length >= 8
    ) {
      valid.push({ question, options, correctAnswer, explanation });
    }
  }
  return valid;
}

export async function POST(request: Request) {
  const limit = rateLimit(`ai-quiz:${clientKey(request)}`, 10, 10 * 60 * 1000);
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
          "AI Quiz Generator requires a server-side GEMINI_API_KEY. Please configure GEMINI_API_KEY in Settings > Secrets.",
      },
      { status: 503 },
    );
  }

  let body: {
    exam?: unknown;
    subject?: unknown;
    chapter?: unknown;
    difficulty?: unknown;
    count?: unknown;
    language?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const exam = typeof body.exam === "string" ? body.exam.trim().slice(0, 80) : "SSC CGL";
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 80) : "Quantitative Aptitude";
  const chapter = typeof body.chapter === "string" ? body.chapter.trim().slice(0, 100) : "Percentages";
  const difficulty = ["Easy", "Moderate", "Hard"].includes(String(body.difficulty)) ? String(body.difficulty) : "Moderate";
  const count = Math.max(3, Math.min(10, Math.round(Number(body.count) || 5)));
  const language = body.language === "hi" ? "Hindi (Devanagari)" : "English";

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: GEMINI_TEXT_MODEL,
      input: `Generate exactly ${count} original multiple-choice practice questions (NOT official PYQs) for ${exam} — Subject: ${subject}, Chapter: ${chapter}, Difficulty: ${difficulty}, Language: ${language}. Each question must have 4 options, a 0-indexed correctAnswer (0-3), and a concise accurate explanation.`,
      system_instruction:
        "You generate accurate, original exam-practice MCQs with verified solutions. Double-check every calculation and answer index before responding.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              question: { type: "string" },
              options: { type: "array", items: { type: "string" } },
              correctAnswer: { type: "integer" },
              explanation: { type: "string" },
            },
            required: ["question", "options", "correctAnswer", "explanation"],
          },
        },
      },
    });

    const jsonText = interaction.output_text?.trim() || "[]";
    const parsed: unknown = JSON.parse(jsonText);
    const questions = validateGeneratedQuestions(parsed);
    if (questions.length === 0) {
      return NextResponse.json({ error: "Generated quiz failed validation. Please retry." }, { status: 502 });
    }
    return NextResponse.json({
      exam,
      subject,
      chapter,
      difficulty,
      language: body.language === "hi" ? "hi" : "en",
      aiGenerated: true,
      label: "AI-Generated Practice Quiz (Not Official PYQ)",
      questions,
    });
  } catch (error) {
    console.error("AI quiz error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to generate AI quiz right now. Verify GEMINI_API_KEY configuration and try again." },
      { status: 502 },
    );
  }
}
