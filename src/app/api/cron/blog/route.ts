import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { describeGroqError, GroqError, hasGroqKey } from "@/lib/groq";
import { SITE_URL } from "@/lib/metadata";
import { getArticles } from "@/lib/queries";
import { getServiceSupabase } from "@/lib/supabase-server";
import {
  generateWeeklyBlogArticle,
  getWeeklyBlogWindow,
  WEEKLY_BLOG_AUTHOR,
  type GeneratedWeeklyArticle,
} from "@/lib/weekly-blog";

export const maxDuration = 60;

function matchesSecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function isCronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  return matchesSecret(auth.slice(7).trim(), secret);
}

type SupabaseClient = NonNullable<ReturnType<typeof getServiceSupabase>>;

async function uniqueSlug(sb: SupabaseClient, baseSlug: string, localSlugs: Set<string>): Promise<string> {
  let slug = baseSlug;
  let counter = 2;
  while (localSlugs.has(slug) || (await slugExists(sb, slug))) {
    const suffix = `-${counter}`;
    slug = `${baseSlug.slice(0, 90 - suffix.length).replace(/-+$/g, "")}${suffix}`;
    counter += 1;
    if (counter > 30) throw new Error("Could not find a unique article slug.");
  }
  return slug;
}

async function slugExists(sb: SupabaseClient, slug: string): Promise<boolean> {
  const { data, error } = await sb.from("articles").select("id").eq("slug", slug).maybeSingle();
  if (error) throw new Error("Could not check article slug availability.");
  return Boolean(data);
}

async function saveArticle(
  sb: SupabaseClient,
  generated: GeneratedWeeklyArticle,
  slug: string,
  publishedDate: string,
) {
  return sb
    .from("articles")
    .insert({
      slug,
      title: generated.title,
      content: generated.content,
      category: generated.category,
      author: WEEKLY_BLOG_AUTHOR,
      status: "published",
      seo_title: generated.seoTitle,
      seo_description: generated.seoDescription,
      tags: generated.tags,
      published_date: publishedDate,
    })
    .select("id,slug,title,published_date,seo_title,seo_description,category,tags")
    .single();
}

export async function GET(request: Request) {
  const cronAuthorized = isCronAuthorized(request);
  if (!cronAuthorized) {
    const admin = await requireAdmin(request);
    if (!admin) {
      if (request.headers.get("x-vercel-cron") && !process.env.CRON_SECRET?.trim()) {
        return NextResponse.json(
          { error: "CRON_SECRET is not configured on this deployment. Add it and redeploy." },
          { status: 503 },
        );
      }
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!hasGroqKey()) {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY is not configured. Add GROQ_API_KEY in the Vercel project environment variables and redeploy.",
      },
      { status: 503 },
    );
  }

  const sb = getServiceSupabase();
  if (!sb) {
    return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });
  }

  const now = new Date();
  const window = getWeeklyBlogWindow(now);
  const weekStart = window.start.toISOString();
  const weekEnd = window.end.toISOString();

  const existing = await sb
    .from("articles")
    .select("id,slug,title,published_date")
    .eq("author", WEEKLY_BLOG_AUTHOR)
    .gte("published_date", weekStart)
    .lt("published_date", weekEnd)
    .order("published_date", { ascending: false })
    .limit(1);
  if (existing.error) {
    console.error("Weekly blog check failed:", existing.error.message);
    return NextResponse.json({ error: "Could not check this week's article." }, { status: 500 });
  }
  if (Array.isArray(existing.data) && existing.data.length > 0) {
    const article = existing.data[0];
    return NextResponse.json({
      ok: true,
      skipped: true,
      week: window.weekKey,
      reason: "An automatic weekly article is already published for this week.",
      article: {
        id: article.id,
        slug: article.slug,
        title: article.title,
        url: `${SITE_URL}/blog/${article.slug}`,
        publishedDate: article.published_date,
      },
    });
  }

  try {
    const generated = await generateWeeklyBlogArticle(window.topic);
    const localSlugs = new Set(getArticles().map((article) => article.slug));
    const slug = await uniqueSlug(sb, generated.slug, localSlugs);
    const publishedDate = now.toISOString();
    const saved = await saveArticle(sb, generated, slug, publishedDate);
    if (saved.error || !saved.data) {
      console.error("Weekly blog save failed:", saved.error?.message || "no row returned");
      return NextResponse.json({ error: "Could not save the weekly article." }, { status: 500 });
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      ok: true,
      week: window.weekKey,
      article: {
        id: saved.data.id,
        slug: saved.data.slug,
        title: saved.data.title,
        url: `${SITE_URL}/blog/${saved.data.slug}`,
        publishedDate: saved.data.published_date,
        seoTitle: saved.data.seo_title,
        seoDescription: saved.data.seo_description,
        category: saved.data.category,
        tags: saved.data.tags,
      },
    });
  } catch (error) {
    console.error("Weekly blog generation failed:", error instanceof Error ? error.message : error);
    if (error instanceof GroqError) {
      const mapped = describeGroqError(error);
      return NextResponse.json({ error: mapped.message }, { status: mapped.status });
    }
    return NextResponse.json(
      { error: "Could not generate a valid weekly article. Please check the AI response and try again." },
      { status: 502 },
    );
  }
}
