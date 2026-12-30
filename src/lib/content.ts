import { getArticleBySlug, getArticles } from "./queries";
import { getCmsArticles, type CmsArticle } from "./supabase-articles";
import type { ArticleRow } from "./types";

export type BlogArticle = ArticleRow & {
  source: "local" | "cms";
  seoTitle?: string | null;
  seoDescription?: string | null;
  updatedAt?: string | null;
  tags?: string[];
  featured_image_url?: string | null;
};

function toBlogArticle(article: ArticleRow): BlogArticle {
  return { ...article, source: "local" };
}

/** Editorial articles stored in the local content database, plus published CMS articles in Supabase. */
export async function getAllBlogArticles(): Promise<BlogArticle[]> {
  const cms = await getCmsArticles("published");
  const merged: BlogArticle[] = [
    ...getArticles().map(toBlogArticle),
    ...cms.map((article: CmsArticle) => ({
      ...article,
      seoTitle: article.seo_title,
      seoDescription: article.seo_description,
      updatedAt: article.updated_at,
      tags: article.tags,
    })),
  ];
  return merged.sort((a, b) => (b.published_date || "").localeCompare(a.published_date || ""));
}

export async function getBlogArticleBySlug(slug: string): Promise<BlogArticle | null> {
  const local = getArticleBySlug(slug);
  if (local) return toBlogArticle(local);
  const cms = await getCmsArticles("published");
  const match = cms.find((article) => article.slug === slug);
  if (!match) return null;
  return {
    ...match,
    seoTitle: match.seo_title,
    seoDescription: match.seo_description,
    updatedAt: match.updated_at,
    tags: match.tags,
  };
}

export async function getRelatedBlogArticles(article: BlogArticle, limit = 3): Promise<BlogArticle[]> {
  const all = await getAllBlogArticles();
  return all
    .filter((item) => item.slug !== article.slug)
    .map((item) => {
      const sharedExams = item.exam_ids.filter((id) => article.exam_ids.includes(id)).length;
      const score = (item.category === article.category ? 3 : 0) + sharedExams * 2;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || (b.item.published_date || "").localeCompare(a.item.published_date || ""))
    .slice(0, limit)
    .map((entry) => entry.item);
}
