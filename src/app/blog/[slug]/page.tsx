import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Clock,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { ArticleCard } from "@/components/ArticleCard";
import { BookmarkButton } from "@/components/BookmarkButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ShareButtons } from "@/components/ShareButtons";
import { getBlogArticleBySlug, getRelatedBlogArticles } from "@/lib/content";
import { countWords, getExcerpt, renderMarkdown } from "@/lib/markdown";
import { pageMetadata, SITE_URL } from "@/lib/metadata";
import { getExamMap } from "@/lib/queries";
import { getSeoOverride } from "@/lib/seo-overrides";
import { badgeClass, btnPrimary, btnSecondary, cardClass, categoryClass } from "@/lib/ui";
import { formatDate, getInitials } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getBlogArticleBySlug(slug);
  if (!article) return { title: "Article not found" };
  const override = await getSeoOverride(`/blog/${article.slug}`);
  const examMap = getExamMap();
  const examNames = article.exam_ids
    .map((id) => examMap.get(id)?.name)
    .filter((name): name is string => Boolean(name));
  const articleTags = (article.tags ?? []).concat(article.category, ...examNames);
  return pageMetadata({
    title: override?.title || article.seoTitle || article.title,
    description: override?.description || article.seoDescription || getExcerpt(article.content, 155),
    path: `/blog/${article.slug}`,
    type: "article",
    publishedTime: article.published_date,
    modifiedTime: article.updatedAt || article.published_date,
    authors: [article.author],
    section: article.category,
    tags: Array.from(new Set(articleTags)),
    keywords: [article.category, ...examNames, "exam preparation", "Exam Prep India"],
    absoluteTitle: true,
  });
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getBlogArticleBySlug(slug);
  if (!article) notFound();

  const rendered = renderMarkdown(article.content);
  const excerpt = getExcerpt(article.content, 200);
  const showToc = rendered.wordCount > 1000;
  const readMinutes = Math.max(1, Math.round(countWords(article.content) / 200));
  const related = await getRelatedBlogArticles(article, 3);
  const modifiedDate = article.updatedAt || article.published_date;

  const examMap = getExamMap();
  const examTags = article.exam_ids
    .map((id) => examMap.get(id))
    .filter((exam): exam is NonNullable<typeof exam> => Boolean(exam));

  const articleUrl = `${SITE_URL}/blog/${article.slug}`;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: excerpt,
    image: [`${SITE_URL}/og`],
    datePublished: article.published_date,
    dateModified: modifiedDate,
    author: { "@type": "Organization", name: article.author, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: "Exam Prep India",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.svg` },
    },
    ...(article.featured_image_url ? { image: [article.featured_image_url] } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    articleSection: article.category,
    keywords: [...examTags.map((exam) => exam.name), "exam preparation", "India"].join(", "),
    wordCount: rendered.wordCount,
    inLanguage: "en-IN",
    url: articleUrl,
  };

  return (
    <div>
      <ReadingProgress />
      <JsonLd data={articleJsonLd} />

      <article>
        <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="wrap pb-8 pt-5 sm:pb-10 sm:pt-6">
            <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: article.title }]} />

            <div className="mt-5 max-w-4xl">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/blog?category=${encodeURIComponent(article.category)}`} className={`${badgeClass} ${categoryClass(article.category)}`}>
                  {article.category}
                </Link>
                {showToc && (
                  <span className={`${badgeClass} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>
                    In-depth guide
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.7rem] dark:text-white">
                {article.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">{excerpt}</p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">
                      {getInitials(article.author)}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">{article.author}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    {formatDate(article.published_date, { month: "long" })}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    {readMinutes} min read
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {article.source !== "cms" && <BookmarkButton articleId={article.id} />}
                  <ShareButtons url={articleUrl} title={article.title} compact />
                </div>
              </div>

              {examTags.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Exams in this article:
                  </span>
                  {examTags.map((exam) => (
                    <Link
                      key={exam.id}
                      href={`/exams/${exam.slug}`}
                      className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-blue-700 dark:hover:text-blue-300"
                    >
                      {exam.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="wrap py-8 sm:py-10">
          <div
            className={`mx-auto grid gap-8 ${
              showToc ? "max-w-6xl lg:grid-cols-[minmax(0,1fr)_260px]" : "max-w-3xl"
            }`}
          >
            <div className="min-w-0">
              {showToc && (
                <details className={`${cardClass} mb-5 p-4 lg:hidden`}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
                    <span>Table of contents</span>
                    <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  </summary>
                  <nav aria-label="Table of contents" className="mt-3">
                    <ul className="space-y-1.5">
                      {rendered.toc.map((item) => (
                        <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
                          <a
                            href={`#${item.id}`}
                            className="text-sm text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </details>
              )}

              {article.featured_image_url && (
                <div className={`${cardClass} mb-5 overflow-hidden`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={article.featured_image_url}
                    alt={article.title}
                    className="h-auto w-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              <div id="article-content" className={`${cardClass} p-5 sm:p-8 lg:p-10`}>
                <div className="article-body" dangerouslySetInnerHTML={{ __html: rendered.html }} />
              </div>

              <AdSlot placement="blog-in-content" className="mt-5" />

              <div className={`${cardClass} mt-5 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between`}>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Put this article to work</p>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                    Pick your exam and start with a free quiz or a weekly study plan.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href="/quizzes" className={btnSecondary}>
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Take a quiz
                  </Link>
                  <Link href="/study-plan" className={btnPrimary}>
                    Study plan
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className={`${cardClass} mt-5 flex flex-wrap items-center justify-between gap-3 p-4`}>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Share this article</p>
                <ShareButtons url={articleUrl} title={article.title} />
              </div>
            </div>

            {showToc && (
              <aside className="hidden lg:block">
                <div className="sticky top-24">
                  <div className={`${cardClass} p-5`}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      On this page
                    </p>
                    <nav aria-label="Table of contents" className="mt-3">
                      <ul className="space-y-1.5 border-l border-slate-200 dark:border-slate-700">
                        {rendered.toc.map((item) => (
                          <li key={item.id}>
                            <a
                              href={`#${item.id}`}
                              className={`block border-l-2 border-transparent py-0.5 text-slate-600 transition hover:border-blue-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300 ${
                                item.level === 3 ? "pl-6 text-xs leading-relaxed" : "-ml-px pl-3 text-sm font-medium"
                              }`}
                            >
                              {item.text}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-12 sm:py-14 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="wrap">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  Related articles
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  More reading linked to this topic and exam.
                </p>
              </div>
              <Link
                href="/blog"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300"
              >
                View all articles
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {related.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
