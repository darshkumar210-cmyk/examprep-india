import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createCustomQuestion, deleteCustomQuestion, getUnifiedQuestions } from "@/lib/mock-engine";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") || "1") || 1;
  const search = searchParams.get("q") || undefined;
  const examSlug = searchParams.get("exam") || undefined;
  return NextResponse.json(getUnifiedQuestions({ examSlug, search, page, pageSize: 20 }));
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Support bulk JSON import via `questions: [...]`
  if (Array.isArray(body.questions)) {
    let created = 0;
    const errors: string[] = [];
    for (const [idx, raw] of body.questions.slice(0, 100).entries()) {
      try {
        const rec = raw as Record<string, unknown>;
        const options = Array.isArray(rec.options) ? rec.options.map(String) : [];
        if (options.length < 2) throw new Error("Needs at least 2 options.");
        createCustomQuestion({
          examSlug: String(rec.examSlug || "ssc-cgl"),
          subject: String(rec.subject || "General"),
          chapter: String(rec.chapter || "General"),
          topic: String(rec.topic || "Core Concept"),
          difficulty: String(rec.difficulty || "Moderate"),
          questionType: String(rec.questionType || "mcq"),
          language: String(rec.language || "en"),
          question: String(rec.question || ""),
          options,
          correctAnswer: Number(rec.correctAnswer ?? 0),
          explanation: String(rec.explanation || "Editorial solution."),
          marks: Number(rec.marks ?? 2),
          negativeMarks: Number(rec.negativeMarks ?? 0.5),
          source: String(rec.source || "Admin Imported Practice Bank"),
          year: rec.year ? Number(rec.year) : null,
        });
        created += 1;
      } catch (err) {
        errors.push(`Row ${idx + 1}: ${err instanceof Error ? err.message : "Invalid item"}`);
      }
    }
    return NextResponse.json({ ok: true, created, errors }, { status: 201 });
  }

  const options = Array.isArray(body.options) ? body.options.map(String).filter((s) => s.trim().length > 0) : [];
  if (typeof body.question !== "string" || body.question.trim().length < 5) {
    return NextResponse.json({ error: "Question text must be at least 5 characters." }, { status: 400 });
  }
  if (options.length < 2) {
    return NextResponse.json({ error: "Provide at least 2 answer options." }, { status: 400 });
  }

  try {
    const id = createCustomQuestion({
      examSlug: String(body.examSlug || ""),
      subject: String(body.subject || ""),
      chapter: typeof body.chapter === "string" ? body.chapter : undefined,
      topic: typeof body.topic === "string" ? body.topic : undefined,
      difficulty: String(body.difficulty || "Moderate"),
      questionType: typeof body.questionType === "string" ? body.questionType : "mcq",
      language: typeof body.language === "string" ? body.language : "en",
      question: body.question,
      options,
      correctAnswer: Number(body.correctAnswer ?? 0),
      explanation: String(body.explanation || "Verified editorial explanation."),
      marks: Number(body.marks ?? 2),
      negativeMarks: Number(body.negativeMarks ?? 0.5),
      source: typeof body.source === "string" ? body.source : undefined,
      year: body.year ? Number(body.year) : null,
    });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create question." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid numeric question ID required." }, { status: 400 });
  }
  const deleted = deleteCustomQuestion(id);
  return NextResponse.json({ ok: deleted });
}
