import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { PageHeader } from "@/components/PageHeader";
import { firstParam, type SearchParamsRecord } from "@/lib/exam-context";
import { BLOG_CATEGORIES } from "@/lib/data/blog-types";
import { pageMetadata } from "@/lib/metadata";
import { getArticles } from "@/lib/queries";
import { btnSecondary, cardClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Blog – Exam Strategy, Tips, News, Analysis, Weekly Plans & Book Reviews",
  description:
    "Read practical exam preparation articles for Indian students: study strategies, revision tips, exam news, exam comparisons and honest book reviews for SSC, banking, defence, NEET, JEE, CAT, CLAT, CUET, GATE and UPSC.",
  path: "/blog",
  keywords: [
    "exam preparation blog India",
    "competitive exam strategy",
    "study tips",
    "exam news 2027",
    "book reviews for competitive exams",
  ],
});

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const rawCategory = firstParam(params.category);
  const activeCategory =
    rawCategory && (BLOG_CATEGORIES as readonly string[]).includes(rawCategory) ? rawCategory : "All";

  const allArticles = getArticles();
  const articles = activeCategory === "All" ? allArticles : allArticles.filter((article) => article.category === activeCategory);

  const categoryCounts = new Map<string, number>();
  for (const article of allArticles) {
    categoryCounts.set(article.category, (categoryCounts.get(article.category) ?? 0) + 1);
  }

  const categories = [
    { label: "All", count: allArticles.length },
    ...BLOG_CATEGORIES.map((category) => ({ label: category, count: categoryCounts.get(category) ?? 0 })),
  ];

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Blog" }]}
        eyebrow="ExamPrep India Blog"
        title="Exam preparation blog"
        description="Strategy, tips, exam news, analysis, honest book reviews and a fresh weekly planner for every exam. Every article is written to help you study better in less time, not to add to the noise."
      />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2" role="navigation" aria-label="Filter articles by category">
              {categories.map((category) => {
                const active = activeCategory === category.label;
                const href = category.label === "All" ? "/blog" : `/blog?category=${encodeURIComponent(category.label)}`;
                return (
                  <Link
                    key={category.label}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-700 dark:hover:text-blue-300"
                    }`}
                  >
                    {category.label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {category.count}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  {activeCategory === "All" ? "Latest articles" : `${activeCategory} articles`}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Showing {articles.length} of {allArticles.length} article{allArticles.length === 1 ? "" : "s"}
                  {activeCategory === "All" ? " across all categories" : ` in ${activeCategory}`}.
                </p>
              </div>
            </div>
          </div>

          {articles.length === 0 ? (
            <div className={`${cardClass} mt-6 p-8 text-center`}>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">No articles in this category yet</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Try another category or read all articles.
              </p>
              <Link href="/blog" className={`${btnSecondary} mt-4`}>
                View all articles
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}

          <div className={`${cardClass} mt-10 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6`}>
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                Looking for an exam-specific guide?
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Every exam has a complete 2027 preparation guide with overview, eligibility, syllabus, exam pattern,
                strategy, books and common mistakes.
              </p>
            </div>
            <Link href="/exams" className={`${btnSecondary} shrink-0`}>
              Explore all exams
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
