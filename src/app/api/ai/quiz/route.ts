import { NextResponse } from "next/server";
import { getGroqModel, groqChatCompletion, hasGroqKey } from "@/lib/groq";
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

function extractGeneratedQuestions(text: string): GeneratedQuestion[] {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  const candidates: unknown[] = [];
  try {
    candidates.push(JSON.parse(cleaned));
  } catch {
    // Fall through to bracket extraction.
  }
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start >= 0 && end > start) {
    try {
      candidates.push(JSON.parse(cleaned.slice(start, end + 1)));
    } catch {
      // Ignore malformed JSON fragments.
    }
  }
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      const valid = validateGeneratedQuestions(candidate);
      if (valid.length > 0) return valid;
    } else if (candidate && typeof candidate === "object") {
      const rec = candidate as Record<string, unknown>;
      for (const key of ["questions", "items", "mcqs", "data"]) {
        if (Array.isArray(rec[key])) {
          const valid = validateGeneratedQuestions(rec[key]);
          if (valid.length > 0) return valid;
        }
      }
    }
  }
  return [];
}

export async function POST(request: Request) {
  const limit = rateLimit(`ai-quiz:${clientKey(request)}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Rate limit reached. Please try again in ${limit.retryAfterSeconds} seconds.` },
      { status: 429 },
    );
  }

  if (!hasGroqKey()) {
    return NextResponse.json(
      {
        error:
          "The AI Quiz Generator needs a server-side GROQ_API_KEY. Add GROQ_API_KEY in your Vercel project environment variables and redeploy.",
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

  const systemInstruction =
    "You generate accurate, original exam-practice MCQs with verified solutions. Double-check every calculation and answer index before responding. Reply with a JSON object only.";

  const userPrompt = `Generate exactly ${count} original multiple-choice practice questions (NOT official PYQs) for ${exam} — Subject: ${subject}, Chapter: ${chapter}, Difficulty: ${difficulty}, Language: ${language}. Each question must have exactly 4 options, a 0-indexed correctAnswer (0-3), and a concise accurate explanation. Return JSON in this exact shape: {"questions":[{"question":"...","options":["A","B","C","D"],"correctAnswer":0,"explanation":"..."}]}. Do not use markdown or code fences.`;

  try {
    const jsonText = await groqChatCompletion({
      system: systemInstruction,
      user: userPrompt,
      json: true,
      temperature: 0.3,
      maxTokens: 2000,
    });
    const questions = extractGeneratedQuestions(jsonText);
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
      model: getGroqModel(),
      label: "AI-Generated Practice Quiz (Not Official PYQ)",
      questions,
    });
  } catch (error) {
    console.error("AI quiz error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to generate an AI quiz right now. Check the GROQ_API_KEY and GROQ_MODEL settings, then retry." },
      { status: 502 },
    );
  }
}
