import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileQuestion,
  FileText,
  Search as SearchIcon,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { firstParam, type SearchParamsRecord } from "@/lib/exam-context";
import { pageMetadata } from "@/lib/metadata";
import { searchSite } from "@/lib/queries";
import {
  badgeClass,
  btnPrimary,
  categoryClass,
  difficultyClass,
  inputClass,
} from "@/lib/ui";
import { formatDate } from "@/lib/utils";
import { formatINR } from "@/lib/data/exams";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Search – Articles, PYQs and Books",
    description:
      "Search Exam Prep India for preparation articles, previous year questions with answers and recommended books across 18 Indian competitive exams.",
    path: "/search",
    keywords: ["search exam preparation", "find PYQs", "find books for exams"],
  }),
  robots: { index: false, follow: true },
};

const suggestions = ["percentage", "polity", "reasoning", "grammar", "current affairs"];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const rawQuery = firstParam(params.q) ?? "";
  const query = rawQuery.trim().slice(0, 80);
  const results = query.length >= 2 ? searchSite(query) : null;
  const total = results?.total ?? 0;

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Search" }]}
        eyebrow="Search"
        title="Search ExamPrep India"
        description="Look across articles, previous year questions and recommended books from every exam in one search."
      />

      <section className="py-8 sm:py-10">
        <div className="wrap">
          <form action="/search" method="get" role="search" className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="search-page-input" className="sr-only">
              Search articles, previous year questions and books
            </label>
            <div className="relative flex-1">
              <SearchIcon
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="search-page-input"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Try “percentage”, “polity” or “reasoning”"
                autoComplete="off"
                className={`${inputClass} py-3 pl-10 text-base`}
              />
            </div>
            <button type="submit" className={`${btnPrimary} shrink-0 px-6 py-3`}>
              <SearchIcon className="h-4 w-4" aria-hidden="true" />
              Search
            </button>
          </form>

          {!results ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {query.length === 1 ? "Add one more letter to search" : "What do you want to find?"}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Type at least two letters in the search box above. You can search by topic, exam name, book title or a
                phrase from a question. Here are a few popular searches:
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {suggestions.map((term) => (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-medium capitalize text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          ) : total === 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                No results for “{results.query}”
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Check the spelling, use a shorter word or try a broader subject. For example, search “percentage” instead
                of a full question.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Try:</span>
                {suggestions.map((term) => (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-medium capitalize text-slate-700 transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-blue-800 dark:hover:text-blue-300"
                  >
                    {term}
                  </Link>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/exams" className={btnPrimary}>
                  Browse exams
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/blog"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-700 dark:hover:text-blue-300"
                >
                  Read the blog
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 space-y-10">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  Results for “{results.query}”
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Found {total} result{total === 1 ? "" : "s"}: {results.articles.length} article
                  {results.articles.length === 1 ? "" : "s"}, {results.pyqs.length} question
                  {results.pyqs.length === 1 ? "" : "s"} and {results.books.length} book
                  {results.books.length === 1 ? "" : "s"}.
                </p>
              </div>

              {results.articles.length > 0 && (
                <section>
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                      Articles
                    </h2>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {results.articles.length}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {results.articles.map((article) => (
                      <article
                        key={article.id}
                        className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`${badgeClass} ${categoryClass(article.category)}`}>{article.category}</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {formatDate(article.published_date)}
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-900 dark:text-white">
                          <Link
                            href={article.href}
                            className="transition group-hover:text-blue-700 dark:group-hover:text-blue-300"
                          >
                            {article.title}
                          </Link>
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {article.excerpt}
                        </p>
                        <div className="mt-auto pt-4">
                          <Link
                            href={article.href}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300"
                          >
                            Read article
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {results.pyqs.length > 0 && (
                <section>
                  <div className="flex items-center gap-2">
                    <FileQuestion className="h-5 w-5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                      Previous Year Questions
                    </h2>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {results.pyqs.length}
                    </span>
                  </div>
                  <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                    {results.pyqs.map((pyq) => (
                      <div key={pyq.id} className="p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/exams/${pyq.exam_slug}`}
                            className={`${badgeClass} bg-blue-50 text-blue-700 hover:underline dark:bg-blue-950/60 dark:text-blue-300`}
                          >
                            {pyq.exam_name}
                          </Link>
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            {pyq.subject} · {pyq.year}
                          </span>
                          <span className={`${badgeClass} ${difficultyClass(pyq.difficulty)}`}>{pyq.difficulty}</span>
                        </div>
                        <h3 className="mt-2.5 text-sm font-medium leading-relaxed text-slate-800 sm:text-base dark:text-slate-100">
                          {pyq.question}
                        </h3>
                        <Link
                          href={pyq.href}
                          className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300"
                        >
                          Open this question set
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {results.books.length > 0 && (
                <section>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                      Books
                    </h2>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {results.books.length}
                    </span>
                  </div>
                  <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                    {results.books.map((book) => (
                      <div
                        key={book.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                      >
                        <div>
                          <h3 className="text-sm font-semibold leading-snug text-slate-900 sm:text-base dark:text-white">
                            {book.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {book.author} · {book.subject} · {book.price === 0 ? "Free" : formatINR(book.price)} ·{" "}
                            {book.rating.toFixed(1)}/5
                          </p>
                        </div>
                        <Link
                          href={book.href.split("#")[0]}
                          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300"
                        >
                          View book list
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
