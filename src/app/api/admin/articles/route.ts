import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { BLOG_CATEGORIES } from "@/lib/data/blog-types";
import { getArticles } from "@/lib/queries";
import { getServiceSupabase } from "@/lib/supabase-server";
import { slugify } from "@/lib/utils";

const ALLOWED_CATEGORIES = BLOG_CATEGORIES as readonly string[];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 12);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function optionalString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

interface ArticleInput {
  title: string;
  slug: string;
  content: string;
  category: string;
  author: string;
  status: "draft" | "published";
  seoTitle: string | null;
  seoDescription: string | null;
  tags: string[];
  featuredImageUrl: string | null;
  publishedDate: string | null;
}

function parseArticleInput(body: Record<string, unknown>, existingSlug?: string): { data?: ArticleInput; error?: string } {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (title.length < 10 || title.length > 170) {
    return { error: "Title must be between 10 and 170 characters." };
  }
  const rawSlug = typeof body.slug === "string" && body.slug.trim() ? body.slug.trim() : existingSlug || title;
  const slug = slugify(rawSlug).slice(0, 90);
  if (slug.length < 3) return { error: "Slug must be at least 3 characters (letters, numbers and hyphens)." };

  const content = typeof body.content === "string" ? body.content.trim() : "";
  const status = body.status === "published" ? "published" : "draft";
  if (status === "published" && content.length < 200) {
    return { error: "A published article needs at least 200 characters of content." };
  }
  if (content.length > 80000) {
    return { error: "Content is too long. Keep it under 80,000 characters." };
  }

  const categoryRaw = typeof body.category === "string" ? body.category.trim() : "";
  const category = ALLOWED_CATEGORIES.includes(categoryRaw) ? categoryRaw : "Exam Preparation";
  const author = optionalString(body.author, 60) || "Admin";
  const seoTitle = optionalString(body.seoTitle, 200);
  if (seoTitle && seoTitle.length > 70) {
    return { error: "SEO title must be 70 characters or fewer." };
  }
  const seoDescription = optionalString(body.seoDescription, 400);
  if (seoDescription && seoDescription.length > 160) {
    return { error: "SEO description must be 160 characters or fewer." };
  }
  const featuredImageUrl = optionalString(body.featuredImageUrl, 500);
  if (featuredImageUrl && !isHttpUrl(featuredImageUrl)) {
    return { error: "Featured image URL must start with http:// or https://." };
  }

  let publishedDate: string | null = null;
  if (typeof body.publishedDate === "string" && body.publishedDate.trim()) {
    const parsed = new Date(body.publishedDate);
    if (Number.isNaN(parsed.getTime())) {
      return { error: "Published date is not valid." };
    }
    publishedDate = parsed.toISOString();
  }
  if (status === "published" && !publishedDate) {
    publishedDate = new Date().toISOString();
  }

  return {
    data: {
      title,
      slug,
      content,
      category,
      author,
      status,
      seoTitle,
      seoDescription,
      tags: normalizeTags(body.tags),
      featuredImageUrl,
      publishedDate,
    },
  };
}

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });
  const { data, error } = await sb.from("articles").select("*").order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load articles." }, { status: 500 });
  return NextResponse.json({ articles: data ?? [] });
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = parseArticleInput(body);
  if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const data = parsed.data;

  const seededSlugs = new Set(getArticles().map((article) => article.slug));
  if (seededSlugs.has(data.slug)) {
    return NextResponse.json({ error: "This slug is used by an editorial article. Choose a different slug." }, { status: 409 });
  }

  const { data: row, error } = await sb
    .from("articles")
    .insert({
      slug: data.slug,
      title: data.title,
      content: data.content,
      category: data.category,
      author: data.author,
      status: data.status,
      seo_title: data.seoTitle,
      seo_description: data.seoDescription,
      tags: data.tags,
      featured_image_url: data.featuredImageUrl,
      published_date: data.publishedDate,
    })
    .select("*")
    .single();

  if (error) {
    const duplicate = error.code === "23505";
    return NextResponse.json(
      { error: duplicate ? "An article with this slug already exists." : "Could not create the article." },
      { status: duplicate ? 409 : 500 },
    );
  }
  return NextResponse.json({ article: row }, { status: 201 });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Valid article ID required." }, { status: 400 });

  const existing = await sb.from("articles").select("*").eq("id", id).maybeSingle();
  if (existing.error || !existing.data) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }
  const current = existing.data as Record<string, unknown>;

  // Partial updates (for example publish/unpublish toggles) reuse current values.
  const merged: Record<string, unknown> = {
    title: body.title ?? current.title,
    slug: body.slug ?? current.slug,
    content: body.content ?? current.content,
    category: body.category ?? current.category,
    author: body.author ?? current.author,
    status: body.status ?? current.status,
    seoTitle: body.seoTitle !== undefined ? body.seoTitle : current.seo_title,
    seoDescription: body.seoDescription !== undefined ? body.seoDescription : current.seo_description,
    tags: body.tags !== undefined ? body.tags : current.tags,
    featuredImageUrl: body.featuredImageUrl !== undefined ? body.featuredImageUrl : current.featured_image_url,
    publishedDate: body.publishedDate !== undefined ? body.publishedDate : current.published_date,
  };

  const parsed = parseArticleInput(merged, String(current.slug));
  if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const data = parsed.data;

  const seededSlugs = new Set(getArticles().map((article) => article.slug));
  if (seededSlugs.has(data.slug)) {
    return NextResponse.json({ error: "This slug is used by an editorial article. Choose a different slug." }, { status: 409 });
  }

  const { data: row, error } = await sb
    .from("articles")
    .update({
      slug: data.slug,
      title: data.title,
      content: data.content,
      category: data.category,
      author: data.author,
      status: data.status,
      seo_title: data.seoTitle,
      seo_description: data.seoDescription,
      tags: data.tags,
      featured_image_url: data.featuredImageUrl,
      published_date: data.publishedDate,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    const duplicate = error.code === "23505";
    return NextResponse.json(
      { error: duplicate ? "Another article already uses this slug." : "Could not update the article." },
      { status: duplicate ? 409 : 500 },
    );
  }
  return NextResponse.json({ article: row });
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "";
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Valid article ID required." }, { status: 400 });
  const { error } = await sb.from("articles").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Could not delete the article." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
