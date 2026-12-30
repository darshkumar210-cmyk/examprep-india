import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getCmsArticles } from "@/lib/supabase-articles";
import { getServiceSupabase } from "@/lib/supabase-server";
import { examData } from "@/lib/data/exams";
import { getArticles } from "@/lib/queries";
import { truncate } from "@/lib/utils";

const PATH_RE = /^\/(exams|blog)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

function defaultExamDescription(name: string, description: string): string {
  return truncate(`${description} Free syllabus, PYQs, books, cutoffs and quizzes.`, 158);
}

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const sb = getServiceSupabase();
  let overrides: Array<{ path: string; title: string | null; description: string | null; updated_at: string }> = [];
  if (sb) {
    const { data } = await sb
      .from("seo_overrides")
      .select("path,title,description,updated_at")
      .order("path", { ascending: true });
    overrides = (data as typeof overrides) ?? [];
  }
  const overrideMap = new Map(overrides.map((row) => [row.path, row]));

  const localArticles = getArticles();
  const cmsArticles = await getCmsArticles("all");
  const cmsPublished = cmsArticles.filter((article) => article.status === "published").length;

  const pages = examData.map((exam) => {
    const path = `/exams/${exam.slug}`;
    const defaultTitle = `${exam.name} 2027: Exam Date, Eligibility, Pattern, Syllabus & Cutoffs`;
    const defaultDescription = defaultExamDescription(exam.name, exam.description);
    const override = overrideMap.get(path);
    const title = override?.title || defaultTitle;
    const description = override?.description || defaultDescription;
    const flags: string[] = [];
    if (title.length > 70) flags.push("Title over 70 characters");
    if (description.length > 160) flags.push("Description over 160 characters");
    return {
      path,
      name: exam.name,
      defaultTitle,
      defaultDescription,
      title: override?.title ?? "",
      description: override?.description ?? "",
      effectiveTitle: title,
      effectiveDescription: description,
      overridden: Boolean(override),
      updatedAt: override?.updated_at ?? null,
      flags,
    };
  });

  const missing = pages.filter((page) => page.effectiveTitle.length > 70 || page.effectiveDescription.length > 160).length;

  return NextResponse.json({
    pages,
    overrides,
    summary: {
      examPages: pages.length,
      flaggedExamPages: missing,
      seededArticles: localArticles.length,
      cmsArticles: cmsArticles.length,
      cmsPublished,
      cmsDrafts: cmsArticles.length - cmsPublished,
    },
    integrations: {
      googleVerification: true,
      googleVerificationValue: "vWi8giYZRnoo1D4hvqbrOagGW2BhswusIKRweWVQOVU",
      analyticsConfigured: Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
      adsConfigured: Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT),
      groqConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
      groqModel: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
      supabaseConfigured: Boolean(sb),
    },
  });
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });

  let body: { path?: unknown; title?: unknown; description?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const path = typeof body.path === "string" ? body.path.trim() : "";
  if (!PATH_RE.test(path)) {
    return NextResponse.json({ error: "Only exam pages and blog articles can be overridden." }, { status: 400 });
  }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (title.length > 70) {
    return NextResponse.json({ error: "SEO title must be 70 characters or fewer." }, { status: 400 });
  }
  if (description.length > 160) {
    return NextResponse.json({ error: "Meta description must be 160 characters or fewer." }, { status: 400 });
  }
  if (!title && !description) {
    await sb.from("seo_overrides").delete().eq("path", path);
    return NextResponse.json({ ok: true, removed: true });
  }

  const { error } = await sb.from("seo_overrides").upsert({
    path,
    title: title || null,
    description: description || null,
    updated_at: new Date().toISOString(),
  });
  if (error) return NextResponse.json({ error: "Could not save SEO override." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path") || "";
  if (!PATH_RE.test(path)) return NextResponse.json({ error: "Invalid path." }, { status: 400 });
  const { error } = await sb.from("seo_overrides").delete().eq("path", path);
  if (error) return NextResponse.json({ error: "Could not remove override." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
