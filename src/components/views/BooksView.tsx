import Link from "next/link";
import { ExternalLink, Star } from "lucide-react";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { ExamSelect } from "@/components/ExamSelect";
import { PageHeader } from "@/components/PageHeader";
import { examCrumbs, examOptions } from "@/lib/exam-context";
import { formatINR } from "@/lib/data/exams";
import { getBooks } from "@/lib/queries";
import type { ExamConfig, ExamRow } from "@/lib/types";
import { badgeClass, btnSecondary, cardClass } from "@/lib/ui";

export function BooksView({
  exam,
  config,
  mode,
}: {
  exam: ExamRow;
  config: ExamConfig;
  mode: "shared" | "scoped";
}) {
  const books = getBooks(exam.id);

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(exam, { label: "Books" })}
        eyebrow="Book List"
        title={`${exam.name} Book List 2027 – Best Books, Prices & Ratings`}
        description={`A short, practical book list for ${exam.name}. Compare subject, author, price in rupees, reader rating and buy link for each title.`}
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-500 sm:inline dark:text-slate-400">
            Exam
          </span>
          <ExamSelect
            exams={examOptions()}
            value={exam.slug}
            mode={mode === "scoped" ? "path" : "query"}
            basePath="/books"
            suffix="/books"
            ariaLabel="Change exam for book list"
            className="relative min-w-0 flex-1 sm:w-64 sm:flex-none"
          />
        </div>
      </PageHeader>
      <ExamSectionNav examSlug={exam.slug} active="books" />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Recommended books for {exam.short_name}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {books.length} book{books.length === 1 ? "" : "s"} matched to {config.shortName}. You do not need every
              title on this list. Pick one main book per subject, finish it, and add a question bank only when you need
              more practice.
            </p>
          </div>

          {books.length === 0 ? (
            <div className={`${cardClass} mt-5 p-6 text-sm text-slate-600 dark:text-slate-400`}>
              No books have been added for this exam yet. Start with NCERT or the official syllabus and one standard
              book per subject.
            </div>
          ) : (
            <>
              <div className={`${cardClass} mt-5 hidden overflow-hidden md:block`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                      <tr>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Subject</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Book Name</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Author</th>
                        <th scope="col" className="px-5 py-3.5 text-right font-semibold">Price (₹)</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Rating</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Buy Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {books.map((book) => (
                        <tr key={book.id} className="align-top transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                          <td className="px-5 py-4">
                            <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                              {book.subject}
                            </span>
                          </td>
                          <td className="max-w-xs px-5 py-4 font-semibold leading-snug text-slate-900 dark:text-white">
                            {book.title}
                          </td>
                          <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{book.author}</td>
                          <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-slate-900 dark:text-white">
                            {formatINR(book.price)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                              {book.rating.toFixed(1)}
                              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/5</span>
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <a
                              href={book.url}
                              target="_blank"
                              rel="noopener noreferrer sponsored"
                              className={`${btnSecondary} whitespace-nowrap px-3 py-2 text-xs`}
                            >
                              Buy on Amazon
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-5 space-y-3 md:hidden">
                {books.map((book) => (
                  <article key={book.id} className={`${cardClass} p-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                        {book.subject}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {book.rating.toFixed(1)}
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/5</span>
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-semibold leading-snug text-slate-900 dark:text-white">
                      {book.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">by {book.author}</p>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <span className="text-base font-bold text-slate-900 dark:text-white">{formatINR(book.price)}</span>
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className={`${btnSecondary} px-3 py-2 text-xs`}
                      >
                        Buy on Amazon
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <div className={`${cardClass} mt-8 p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400`}>
            <p>
              <strong className="font-semibold text-slate-900 dark:text-white">Price and link note:</strong> Prices and
              ratings are indicative and can change with the edition, seller or sale. Buy links open Amazon search
              results for the title and author. ExamPrep India does not earn any commission from these links. Always
              check the latest edition before buying. For a step-by-step schedule, use the{" "}
              <Link
                href={`/exams/${exam.slug}/study-plan`}
                className="font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
              >
                {exam.short_name} study plan
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
