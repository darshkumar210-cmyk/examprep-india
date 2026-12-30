import { NextResponse } from "next/server";
import { getMockTestPapers } from "@/lib/mock-engine";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const examSlug = searchParams.get("exam") || undefined;
    const difficulty = searchParams.get("difficulty") || undefined;
    const papers = getMockTestPapers({ examSlug, difficulty });
    return NextResponse.json({
      tests: papers.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        description: p.description,
        examId: p.exam_id,
        examName: p.exam_name,
        examShortName: p.exam_short_name,
        examSlug: p.exam_slug,
        durationMinutes: p.duration_minutes,
        positiveMarks: p.positive_marks,
        negativeMarks: p.negative_marks,
        totalQuestions: p.total_questions,
        difficulty: p.difficulty,
        language: p.language,
      })),
    });
  } catch (error) {
    console.error("GET /api/tests failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Unable to load mock tests right now." }, { status: 500 });
  }
}
