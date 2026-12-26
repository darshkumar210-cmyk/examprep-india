import Link from "next/link";
import { BookOpen, FileQuestion } from "lucide-react";
import { BookmarkButton } from "@/components/BookmarkButton";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { ExamSelect } from "@/components/ExamSelect";
import { PageHeader } from "@/components/PageHeader";
import { PyqFilters, type PyqCurrentFilters, type PyqMeta } from "@/components/PyqFilters";
import { examCrumbs, examOptions } from "@/lib/exam-context";
import { getPyqs, type PyqWithExam } from "@/lib/queries";
import type { ExamConfig, ExamRow } from "@/lib/types";
import { badgeClass, btnSecondary, cardClass, difficultyClass } from "@/lib/ui";
import { slugify } from "@/lib/utils";

export function PyqsView({
  exam,
  config,
  meta,
  pyqs,
  current,
  mode,
  filterLabel,
}: {
  exam: ExamRow;
  config: ExamConfig;
  meta: PyqMeta;
  pyqs: PyqWithExam[];
  current: PyqCurrentFilters;
  mode: "shared" | "scoped";
  filterLabel?: string;
}) {
  const basePath = mode === "shared" ? "/pyqs" : `/exams/${exam.slug}/pyqs`;
  const includeExamParam = mode === "shared";
  const clearUrl = mode === "shared" ? `/pyqs?exam=${exam.slug}` : `/exams/${exam.slug}/pyqs`;

  const allExamPyqs = getPyqs({ examId: exam.id });
  const comboMap = new Map<string, { key: string; label: string }>();
  for (const pyq of allExamPyqs) {
    const key = `${slugify(pyq.subject)}-${pyq.year}`;
    if (!comboMap.has(key)) comboMap.set(key, { key, label: `${pyq.subject} ${pyq.year}` });
  }
  const combos = Array.from(comboMap.values());
  const activeComboKey = current.subject && current.year ? `${slugify(current.subject)}-${current.year}` : "";

  const hasActiveFilters = Boolean(current.subject || current.year || current.difficulty);

  const breadcrumbItems = filterLabel
    ? examCrumbs(
        exam,
        { label: "PYQs", href: `/exams/${exam.slug}/pyqs` },
        { label: filterLabel },
      )
    : examCrumbs(exam, { label: "PYQs" });

  const title = filterLabel
    ? `${exam.name} PYQs – ${filterLabel}`
    : `${exam.name} Previous Year Questions (PYQs) – 2027 Practice`;
  const description = filterLabel
    ? `Practice ${filterLabel} previous year questions for ${exam.name} with answers and explanations. Filter more questions by subject, year or difficulty.`
    : `Practice ${exam.name} previous year questions by year, subject and difficulty. Every question includes the answer, a clear explanation, a difficulty tag and its year.`;

  return (
    <>
      <PageHeader
        breadcrumbs={breadcrumbItems}
        eyebrow="Previous Year Questions"
        title={title}
        description={description}
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-500 sm:inline dark:text-slate-400">
            Exam
          </span>
          <ExamSelect
            exams={examOptions()}
            value={exam.slug}
            mode={mode === "scoped" ? "path" : "query"}
            basePath="/pyqs"
            suffix="/pyqs"
            ariaLabel="Change exam for previous year questions"
            className="relative min-w-0 flex-1 sm:w-64 sm:flex-none"
          />
        </div>
      </PageHeader>
      <ExamSectionNav examSlug={exam.slug} active="pyqs" />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Filter previous year questions
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Filter {config.shortName} questions by subject, year and difficulty. Each question shows the answer and
              the reasoning behind it, so you learn even when you get it wrong.
            </p>
          </div>

          <div className="mt-5">
            <PyqFilters
              meta={meta}
              current={current}
              basePath={basePath}
              examSlug={exam.slug}
              includeExamParam={includeExamParam}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Quick sets
            </span>
            {combos.map((combo) => {
              const active = combo.key === activeComboKey;
              return (
                <Link
                  key={combo.key}
                  href={`/exams/${exam.slug}/pyqs/${combo.key}`}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-700 dark:hover:text-blue-300"
                  }`}
                >
                  {combo.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Practice questions
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Showing {pyqs.length} question{pyqs.length === 1 ? "" : "s"}
                {hasActiveFilters
                  ? pyqs.length === 1
                    ? " that matches your filters"
                    : " that match your filters"
                  : ` for ${exam.short_name}`}.
              </p>
            </div>
            {filterLabel && (
              <Link
                href={clearUrl}
                className="text-sm font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
              >
                View all {exam.short_name} PYQs
              </Link>
            )}
          </div>

          {pyqs.length === 0 ? (
            <div className={`${cardClass} mt-5 p-8 text-center`}>
              <FileQuestion className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">No questions match these filters</h3>
              <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Try a different subject, year or difficulty level, or clear the filters to see all {exam.short_name}{" "}
                questions.
              </p>
              <Link href={clearUrl} className={`${btnSecondary} mt-4`}>
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {pyqs.map((pyq) => (
                <article key={pyq.id} className={`${cardClass} p-5 sm:p-6`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`${badgeClass} bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300`}>
                        {pyq.subject}
                      </span>
                      <span className={`${badgeClass} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>
                        {pyq.year}
                      </span>
                      <span className={`${badgeClass} ${difficultyClass(pyq.difficulty)}`}>{pyq.difficulty}</span>
                    </div>
                    <BookmarkButton pyqId={pyq.id} variant="compact" />
                  </div>

                  <h3 className="mt-3 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg dark:text-white">
                    {pyq.question}
                  </h3>

                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:text-emerald-200">
                    <span className="font-semibold">Answer: </span>
                    {pyq.answer}
                  </div>
                  <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">Explanation: </span>
                    {pyq.explanation}
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className={`${cardClass} mt-8 p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400`}>
            <p>
              <strong className="font-semibold text-slate-900 dark:text-white">Keep practising:</strong> Questions here
              are practice questions matched to the {exam.name} syllabus. For a timed test, open the{" "}
              <Link
                href={`/exams/${exam.slug}/quizzes`}
                className="font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
              >
                {exam.short_name} subject quizzes
              </Link>{" "}
              or compare{" "}
              <Link
                href={`/exams/${exam.slug}/mock-tests`}
                className="font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
              >
                mock test series
              </Link>
              . Always cross-check official previous year papers from {config.conductingBody}.
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Tip: press Save on tricky questions, then revise them from your saved library before your exam.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
