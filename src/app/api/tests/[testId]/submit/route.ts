import { NextResponse } from "next/server";
import { verifyBearerToken } from "@/lib/admin-auth";
import { getMockTestPaperByIdOrSlug, scoreAndPersistMockAttempt } from "@/lib/mock-engine";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { getServiceSupabase } from "@/lib/supabase-server";

type Context = { params: Promise<{ testId: string }> };

export async function POST(request: Request, context: Context) {
  const limit = rateLimit(`test-submit:${clientKey(request)}`, 20, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many submissions. Please wait a moment." }, { status: 429 });
  }

  const { testId } = await context.params;
  const paper = getMockTestPaperByIdOrSlug(testId);
  if (!paper) {
    return NextResponse.json({ error: "Mock test not found." }, { status: 404 });
  }

  let body: {
    attemptUid?: unknown;
    answers?: unknown;
    timeTakenSeconds?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const rawUid = typeof body.attemptUid === "string" ? body.attemptUid.trim() : "";
  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(rawUid)) {
    return NextResponse.json({ error: "Invalid attempt identifier." }, { status: 400 });
  }

  const rawAnswers = body.answers;
  if (!rawAnswers || typeof rawAnswers !== "object" || Array.isArray(rawAnswers)) {
    return NextResponse.json({ error: "Answers must be an object map." }, { status: 400 });
  }

  const sanitizedAnswers: Record<string, number | null> = {};
  for (const [key, value] of Object.entries(rawAnswers as Record<string, unknown>)) {
    if (!/^\d{1,12}$/.test(key)) continue;
    if (value === null || value === undefined) {
      sanitizedAnswers[key] = null;
    } else if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 10) {
      sanitizedAnswers[key] = value;
    }
  }

  const timeTakenSeconds =
    typeof body.timeTakenSeconds === "number" && Number.isFinite(body.timeTakenSeconds)
      ? Math.max(0, Math.min(86400, Math.round(body.timeTakenSeconds)))
      : 0;

  // Verify user token if supplied (guest practice allowed, signed-in attempts attributed)
  const verifiedUser = await verifyBearerToken(request);

  try {
    const { result, duplicate } = scoreAndPersistMockAttempt({
      paper,
      attemptUid: rawUid,
      userId: verifiedUser?.uid ?? null,
      userEmail: verifiedUser?.email ?? null,
      answers: sanitizedAnswers,
      timeTakenSeconds,
    });

    // Durable result storage and student history in Supabase (best effort).
    const service = getServiceSupabase();
    if (service) {
      try {
        await service.from("mock_attempts").upsert(
          {
            attempt_uid: rawUid,
            test_id: paper.id,
            test_slug: paper.slug,
            user_id: verifiedUser?.uid ?? null,
            user_email: verifiedUser?.email ?? null,
            result,
          },
          { onConflict: "attempt_uid" },
        );
        if (verifiedUser && !duplicate) {
          await service.from("attempts").insert({
            user_id: verifiedUser.uid,
            test_id: String(paper.id),
            test_title: result.testTitle.slice(0, 200),
            exam_slug: result.examSlug.slice(0, 80),
            score: result.score,
            max_marks: result.maxMarks,
            correct_count: result.correctCount,
            incorrect_count: result.incorrectCount,
            unanswered_count: result.unansweredCount,
            accuracy: result.accuracy,
            time_taken_seconds: result.timeTakenSeconds,
            attempt_type: "mock",
          });
        }
      } catch (persistError) {
        console.error("Mock attempt Supabase sync failed:", persistError instanceof Error ? persistError.message : persistError);
      }
    }

    return NextResponse.json({ result, duplicate }, { status: duplicate ? 200 : 201 });
  } catch (error) {
    console.error("POST /api/tests/[testId]/submit failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not score your test right now." }, { status: 500 });
  }
}
