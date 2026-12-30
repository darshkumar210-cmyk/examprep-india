import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createMockTestPaper } from "@/lib/mock-engine";

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  let body: {
    examSlug?: unknown;
    title?: unknown;
    description?: unknown;
    durationMinutes?: unknown;
    positiveMarks?: unknown;
    negativeMarks?: unknown;
    difficulty?: unknown;
    questionCount?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  if (typeof body.title !== "string" || body.title.trim().length < 4) {
    return NextResponse.json({ error: "Title must be at least 4 characters." }, { status: 400 });
  }
  try {
    const id = createMockTestPaper({
      examSlug: String(body.examSlug || ""),
      title: body.title,
      description: String(body.description || "Editorial mock test series."),
      durationMinutes: Number(body.durationMinutes ?? 20),
      positiveMarks: Number(body.positiveMarks ?? 2),
      negativeMarks: Number(body.negativeMarks ?? 0.5),
      difficulty: String(body.difficulty || "Moderate"),
      questionCount: Number(body.questionCount ?? 10),
    });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create test." }, { status: 400 });
  }
}
