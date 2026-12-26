import { ExamSectionNav } from "@/components/ExamSectionNav";
import { ExamSelect } from "@/components/ExamSelect";
import { PageHeader } from "@/components/PageHeader";
import { examCrumbs, examOptions } from "@/lib/exam-context";
import { getCutoffs } from "@/lib/queries";
import type { ExamConfig, ExamRow } from "@/lib/types";
import { badgeClass, cardClass } from "@/lib/ui";
import { formatCutoffScore, formatNumber } from "@/lib/utils";

const CATEGORY_ORDER = ["UR", "OBC", "SC", "ST"];

function categoryClass(category: string): string {
  if (category === "UR") return "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300";
  if (category === "OBC") return "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
  if (category === "SC") return "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300";
  return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300";
}

export function CutoffsView({
  exam,
  config,
  mode,
}: {
  exam: ExamRow;
  config: ExamConfig;
  mode: "shared" | "scoped";
}) {
  const cutoffs = getCutoffs(exam.id);
  const latestYear = cutoffs.reduce((max, row) => Math.max(max, row.year), 0);
  const latestRows = cutoffs
    .filter((row) => row.year === latestYear)
    .sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(exam, { label: "Results & Cutoffs" })}
        eyebrow="Results & Cutoffs"
        title={`${exam.name} Cutoff 2024–2026 – Category-wise Cutoff Trends`}
        description={`Previous cutoff scores for ${exam.name} across years and categories (UR, OBC, SC and ST). See the paper or tier, cutoff score and total applicants in one table.`}
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-500 sm:inline dark:text-slate-400">
            Exam
          </span>
          <ExamSelect
            exams={examOptions()}
            value={exam.slug}
            mode={mode === "scoped" ? "path" : "query"}
            basePath="/cutoffs"
            suffix="/cutoffs"
            ariaLabel="Change exam for cutoffs"
            className="relative min-w-0 flex-1 sm:w-64 sm:flex-none"
          />
        </div>
      </PageHeader>
      <ExamSectionNav examSlug={exam.slug} active="cutoffs" />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            Latest cutoff snapshot ({latestYear})
          </h2>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {exam.name} {config.cutoff.paper} cutoff scores for the latest year in our dataset. Each score is out of{" "}
            {config.cutoff.maxMarks} marks.
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {latestRows.map((row) => (
              <div key={row.id} className={`${cardClass} p-4`}>
                <dt className="flex items-center justify-between gap-2">
                  <span className={`${badgeClass} ${categoryClass(row.category)}`}>{row.category}</span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{row.year}</span>
                </dt>
                <dd className="mt-3">
                  <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {formatCutoffScore(row.cutoff_score)}
                  </span>
                  <span className="ml-1 text-sm text-slate-500 dark:text-slate-400">/ {config.cutoff.maxMarks}</span>
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                    {row.paper} cutoff score
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-9 flex flex-col gap-1.5">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Category-wise cutoff table
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {cutoffs.length} rows across {new Set(cutoffs.map((row) => row.year)).size} years and four categories.
            </p>
          </div>

          {cutoffs.length === 0 ? (
            <div className={`${cardClass} mt-5 p-6 text-sm text-slate-600 dark:text-slate-400`}>
              No cutoff data is available for this exam yet.
            </div>
          ) : (
            <>
              <div className={`${cardClass} mt-5 hidden overflow-hidden md:block`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                      <tr>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Year</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Category</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Paper / Tier</th>
                        <th scope="col" className="px-5 py-3.5 text-right font-semibold">Cutoff Score</th>
                        <th scope="col" className="px-5 py-3.5 text-right font-semibold">Total Applicants</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {cutoffs.map((row) => (
                        <tr key={row.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                          <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900 dark:text-white">
                            {row.year}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span className={`${badgeClass} ${categoryClass(row.category)}`}>{row.category}</span>
                          </td>
                          <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{row.paper}</td>
                          <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-slate-900 dark:text-white">
                            {formatCutoffScore(row.cutoff_score)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right text-slate-600 dark:text-slate-300">
                            {formatNumber(row.total_applicants)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:hidden">
                {cutoffs.map((row) => (
                  <article key={row.id} className={`${cardClass} p-4`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-slate-900 dark:text-white">{row.year}</span>
                        <span className={`${badgeClass} ${categoryClass(row.category)}`}>{row.category}</span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{row.paper}</span>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <div>
                        <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Cutoff score
                        </dt>
                        <dd className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                          {formatCutoffScore(row.cutoff_score)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Total applicants
                        </dt>
                        <dd className="mt-0.5 text-sm font-semibold leading-7 text-slate-900 dark:text-white">
                          {formatNumber(row.total_applicants)}
                        </dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            </>
          )}

          <div className={`${cardClass} mt-8 p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400`}>
            <p>
              <strong className="font-semibold text-slate-900 dark:text-white">Important:</strong> The cutoff scores and
              applicant numbers on this page are indicative placeholders for planning and comparison. They are not
              official data. Cutoffs depend on paper difficulty, vacancies, category, normalization and the number of
              candidates who appear. Always check the official result and cutoff PDF released by {config.conductingBody}{" "}
              before making any decision.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
