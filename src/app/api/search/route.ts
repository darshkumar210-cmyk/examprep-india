import { NextResponse, type NextRequest } from "next/server";
import { searchSite } from "@/lib/queries";
import { getCmsArticles } from "@/lib/supabase-articles";
import { getExcerpt } from "@/lib/markdown";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  try {
    const results = searchSite(query);
    const needle = query.trim().toLowerCase();
    if (needle.length >= 2) {
      const cms = await getCmsArticles("published");
      const cmsMatches = cms
        .filter(
          (article) =>
            article.title.toLowerCase().includes(needle) ||
            article.content.toLowerCase().includes(needle) ||
            article.category.toLowerCase().includes(needle),
        )
        .slice(0, 5)
        .map((article) => ({
          id: article.id,
          title: article.title,
          slug: article.slug,
          category: article.category,
          excerpt: getExcerpt(article.content, 130),
          published_date: article.published_date,
          href: `/blog/${article.slug}`,
        }));
      if (cmsMatches.length > 0) {
        const knownSlugs = new Set(results.articles.map((article) => article.slug));
        const merged = [
          ...results.articles,
          ...cmsMatches.filter((article) => !knownSlugs.has(article.slug)),
        ].slice(0, 5);
        results.articles = merged;
        results.total = merged.length + results.pyqs.length + results.books.length;
      }
    }
    return NextResponse.json(results, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Search error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Search is unavailable right now." }, { status: 500 });
  }
}
