import type { NextRequest } from "next/server";
import { examConfigBySlug } from "@/lib/data/exams";
import { buildStudyPlanPdf } from "@/lib/pdf";
import { getStudyPlans } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("exam") ?? "";
  const durationParam = Number(request.nextUrl.searchParams.get("duration"));
  const durationWeeks = durationParam === 13 ? 13 : 26;
  const exam = examConfigBySlug(slug);
  if (!exam) {
    return new Response("Study plan not found.", { status: 404 });
  }

  try {
    const plans = getStudyPlans(exam.id, durationWeeks);
    if (!plans.length) return new Response("Study plan not found.", { status: 404 });
    const pdf = await buildStudyPlanPdf(exam, plans, durationWeeks);
    const filename = `${exam.slug}-${durationWeeks === 26 ? "6-month" : "3-month"}-study-plan.pdf`;
    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("PDF error:", error instanceof Error ? error.message : error);
    return new Response("Could not create the PDF right now.", { status: 500 });
  }
}
