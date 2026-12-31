import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminAnalytics, getMockTestPapers } from "@/lib/mock-engine";
import { getAllExams } from "@/lib/queries";
import { getServiceSupabase } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized: verified admin access required." }, { status: 403 });
  }
  try {
    const analytics = await getAdminAnalytics();
    const exams = getAllExams();
    const mockPapers = getMockTestPapers({ includeInactive: true });

    // Question reports live in Supabase so they survive serverless instances.
    const service = getServiceSupabase();
    if (service) {
      try {
        const { data } = await service
          .from("question_reports")
          .select("id, question_type, question_id, exam_slug, reason, details, reporter_uid, reporter_email, status, created_at")
          .order("created_at", { ascending: false })
          .limit(50);
        if (data) {
          analytics.openReports = data.filter((row) => row.status !== "resolved");
          analytics.counts.openReports = analytics.openReports.length;
        }
      } catch {
        // Keep SQLite fallback numbers.
      }
    }

    return NextResponse.json({
      adminEmail: admin.email,
      analytics,
      exams: exams.map((e) => ({
        id: e.id,
        slug: e.slug,
        name: e.name,
        shortName: e.short_name,
        category: e.category,
        difficulty: e.difficulty_level,
        nextExamDate: e.next_exam_date,
      })),
      mockPapers: mockPapers.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        examSlug: p.exam_slug,
        examShortName: p.exam_short_name,
        durationMinutes: p.duration_minutes,
        totalQuestions: p.total_questions,
        positiveMarks: p.positive_marks,
        negativeMarks: p.negative_marks,
        difficulty: p.difficulty,
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/overview failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to load admin overview." }, { status: 500 });
  }
}
