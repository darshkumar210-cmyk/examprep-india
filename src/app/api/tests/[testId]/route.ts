import { NextResponse } from "next/server";
import {
  getMockAttemptResultByUid,
  getMockTestPaperByIdOrSlug,
  getMockTestPublicQuestions,
} from "@/lib/mock-engine";
import { getServiceSupabase } from "@/lib/supabase-server";

type Context = { params: Promise<{ testId: string }> };

export async function GET(request: Request, context: Context) {
  try {
    const { testId } = await context.params;
    const { searchParams } = new URL(request.url);
    const attemptUid = searchParams.get("attempt");

    if (attemptUid) {
      // Prefer the durable Supabase copy because serverless instances do not share SQLite writes.
      const service = getServiceSupabase();
      if (service) {
        const { data } = await service
          .from("mock_attempts")
          .select("result")
          .eq("attempt_uid", attemptUid)
          .maybeSingle();
        if (data?.result) {
          return NextResponse.json({ result: data.result });
        }
      }
      const result = getMockAttemptResultByUid(attemptUid);
      if (!result) {
        return NextResponse.json({ error: "Attempt result not found." }, { status: 404 });
      }
      return NextResponse.json({ result });
    }

    const paper = getMockTestPaperByIdOrSlug(testId);
    if (!paper) {
      return NextResponse.json({ error: "Mock test not found." }, { status: 404 });
    }

    const questions = getMockTestPublicQuestions(paper);
    return NextResponse.json({
      test: {
        id: paper.id,
        slug: paper.slug,
        title: paper.title,
        description: paper.description,
        examName: paper.exam_name,
        examShortName: paper.exam_short_name,
        examSlug: paper.exam_slug,
        durationMinutes: paper.duration_minutes,
        positiveMarks: paper.positive_marks,
        negativeMarks: paper.negative_marks,
        totalQuestions: questions.length,
        difficulty: paper.difficulty,
        language: paper.language,
      },
      questions,
    });
  } catch (error) {
    console.error("GET /api/tests/[testId] failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Unable to load mock test." }, { status: 500 });
  }
}
