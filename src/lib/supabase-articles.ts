import { getServiceSupabase } from "./supabase-server";
import type { ArticleRow } from "./types";

export interface CmsArticle extends ArticleRow {
  source: "cms";
  status: string;
  seo_title: string | null;
  seo_description: string | null;
  tags: string[];
  featured_image_url: string | null;
  updated_at: string;
}

interface RawCmsArticle {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string | null;
  author: string | null;
  status: string | null;
  seo_title: string | null;
  seo_description: string | null;
  tags: string[] | null;
  featured_image_url: string | null;
  published_date: string | null;
  created_at: string | null;
  updated_at: string | null;
}

/** Stable numeric ID derived from the slug so existing numeric UI props keep working. */
function numericId(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) | 0;
  }
  return 900000 + (Math.abs(hash) % 90000);
}

function mapCmsArticle(row: RawCmsArticle): CmsArticle {
  const publishedSource = row.published_date ?? row.created_at ?? new Date().toISOString();
  return {
    id: numericId(row.slug),
    title: row.title,
    slug: row.slug,
    content: row.content,
    category: row.category || "Exam Preparation",
    author: row.author || "Admin",
    published_date: String(publishedSource).slice(0, 10),
    views: 0,
    exam_ids: [],
    source: "cms",
    status: row.status || "draft",
    seo_title: row.seo_title,
    seo_description: row.seo_description,
    tags: Array.isArray(row.tags) ? row.tags : [],
    featured_image_url: row.featured_image_url,
    updated_at: row.updated_at ?? publishedSource,
  };
}

/** Reads CMS articles from Supabase. Published-only for public pages, all for admins. */
export async function getCmsArticles(scope: "published" | "all" = "published"): Promise<CmsArticle[]> {
  const sb = getServiceSupabase();
  if (!sb) return [];
  try {
    let query = sb
      .from("articles")
      .select(
        "id,slug,title,content,category,author,status,seo_title,seo_description,tags,featured_image_url,published_date,created_at,updated_at",
      )
      .order("published_date", { ascending: false, nullsFirst: false });
    if (scope === "published") query = query.eq("status", "published");
    const { data, error } = await query;
    if (error || !Array.isArray(data)) return [];
    return (data as RawCmsArticle[]).map(mapCmsArticle);
  } catch {
    return [];
  }
}

export async function getCmsArticleBySlug(slug: string): Promise<CmsArticle | null> {
  const sb = getServiceSupabase();
  if (!sb) return null;
  try {
    const { data, error } = await sb
      .from("articles")
      .select(
        "id,slug,title,content,category,author,status,seo_title,seo_description,tags,featured_image_url,published_date,created_at,updated_at",
      )
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (error || !data) return null;
    return mapCmsArticle(data as RawCmsArticle);
  } catch {
    return null;
  }
}
