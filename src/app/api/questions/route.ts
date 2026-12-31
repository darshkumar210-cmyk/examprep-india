import { NextResponse } from "next/server";
import { getUnifiedQuestions } from "@/lib/mock-engine";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const examSlug = searchParams.get("exam") || undefined;
    const subject = searchParams.get("subject") || undefined;
    const difficulty = searchParams.get("difficulty") || undefined;
    const search = searchParams.get("q") || undefined;
    const random = searchParams.get("random") === "1";
    const page = Number(searchParams.get("page") || "1") || 1;
    const pageSize = Number(searchParams.get("pageSize") || "12") || 12;

    const result = await getUnifiedQuestions({ examSlug, subject, difficulty, search, random, page, pageSize });
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/questions failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Unable to load practice questions." }, { status: 500 });
  }
}
