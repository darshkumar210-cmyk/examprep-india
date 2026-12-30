import { NextResponse } from "next/server";
import { verifyBearerToken } from "@/lib/admin-auth";
import { addQuestionReport } from "@/lib/mock-engine";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = rateLimit(`report:${clientKey(request)}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many reports submitted. Please try later." }, { status: 429 });
  }

  let body: {
    questionType?: unknown;
    questionId?: unknown;
    examSlug?: unknown;
    reason?: unknown;
    details?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const questionId = typeof body.questionId === "string" ? body.questionId.trim() : "";
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  const questionType = typeof body.questionType === "string" ? body.questionType.trim() : "practice";
  const examSlug = typeof body.examSlug === "string" ? body.examSlug.trim() : undefined;
  const details = typeof body.details === "string" ? body.details.trim() : undefined;

  if (!questionId || questionId.length > 80) {
    return NextResponse.json({ error: "Valid question ID is required." }, { status: 400 });
  }
  if (reason.length < 3 || reason.length > 100) {
    return NextResponse.json({ error: "Please select or describe the issue." }, { status: 400 });
  }

  const user = await verifyBearerToken(request);

  try {
    const id = addQuestionReport({
      questionType,
      questionId,
      examSlug,
      reason,
      details,
      reporterUid: user?.uid ?? null,
      reporterEmail: user?.email ?? null,
    });
    return NextResponse.json({ ok: true, id, message: "Report recorded for editorial review." }, { status: 201 });
  } catch (error) {
    console.error("POST /api/questions/report failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not submit report right now." }, { status: 500 });
  }
}
