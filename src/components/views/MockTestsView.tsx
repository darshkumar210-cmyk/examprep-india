import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, ExternalLink, ListChecks } from "lucide-react";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { ExamSelect } from "@/components/ExamSelect";
import { PageHeader } from "@/components/PageHeader";
import { examCrumbs, examOptions } from "@/lib/exam-context";
import { getMockTestPapers } from "@/lib/mock-engine";
import { getMockTests } from "@/lib/queries";
import type { ExamConfig, ExamRow } from "@/lib/types";
import { badgeClass, btnPrimary, btnSecondary, cardClass, difficultyClass } from "@/lib/ui";
import { formatPrice } from "@/lib/utils";

function splitFeatures(features: string): string[] {
  return features
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function MockTestsView({
  exam,
  config,
  mode,
}: {
  exam: ExamRow;
  config: ExamConfig;
  mode: "shared" | "scoped";
}) {
  const mocks = getMockTests(exam.id);
  const playablePapers = getMockTestPapers({ examSlug: exam.slug });
  const freeCount = mocks.filter((mock) => mock.price === 0).length;

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(exam, { label: "Mock Tests" })}
        eyebrow="Mock Tests"
        title={`${exam.name} Mock Tests & Series Comparison`}
        description={`Attempt free timed practice mock tests for ${exam.short_name} right here, or compare external mock test series by price, test count, and features.`}
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-500 sm:inline dark:text-slate-400">
            Exam
          </span>
          <ExamSelect
            exams={examOptions()}
            value={exam.slug}
            mode={mode === "scoped" ? "path" : "query"}
            basePath="/mock-tests"
            suffix="/mock-tests"
            ariaLabel="Change exam for mock tests"
            className="relative min-w-0 flex-1 sm:w-64 sm:flex-none"
          />
        </div>
      </PageHeader>
      <ExamSectionNav examSlug={exam.slug} active="mock-tests" />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          {playablePapers.length > 0 && (
            <div className="mb-10">
              <div className="max-w-3xl">
                <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  Free Timed Practice Tests for {exam.short_name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {playablePapers.length} free timed papers: full mocks, grand tests, speed drills and subject-wise sectional tests. Every paper has a countdown timer, question palette, mark-for-review, negative marking, and instant solutions.
                </p>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {playablePapers.map((paper) => (
                  <article key={paper.id} className={`${cardClass} flex h-full flex-col p-5`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`${badgeClass} bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300`}>
                        Free Practice CBT
                      </span>
                      <span className={`${badgeClass} ${difficultyClass(paper.difficulty)}`}>{paper.difficulty}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">{paper.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {paper.description}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <ListChecks className="h-4 w-4 text-teal-600" aria-hidden="true" />
                        {paper.total_questions} Questions
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                        {paper.duration_minutes} Minutes
                      </span>
                      <span>
                        +{paper.positive_marks} / -{paper.negative_marks} marking
                      </span>
                    </div>
                    <div className="mt-auto pt-5">
                      <Link href={`/test/${paper.slug}/instructions`} className={`${btnPrimary} w-full sm:w-auto`}>
                        Start Test
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="max-w-3xl">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Compare mock test series for {exam.short_name}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {mocks.length} series listed for {config.shortName}, including {freeCount} free option
              {freeCount === 1 ? "" : "s"}. Start with a free series to learn the pattern, then add a paid series only if
              you need more full-length tests and detailed analysis.
            </p>
          </div>

          {mocks.length === 0 ? (
            <div className={`${cardClass} mt-5 p-6 text-sm text-slate-600 dark:text-slate-400`}>
              No mock test series are listed for this exam yet.
            </div>
          ) : (
            <>
              <div className={`${cardClass} mt-5 hidden overflow-hidden lg:block`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                      <tr>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Name</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Provider</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Price</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">No. of Tests</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Features</th>
                        <th scope="col" className="px-5 py-3.5 font-semibold">Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {mocks.map((mock) => (
                        <tr key={mock.id} className="align-top transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                          <td className="max-w-[220px] px-5 py-4 font-semibold leading-snug text-slate-900 dark:text-white">
                            {mock.name}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-slate-600 dark:text-slate-300">{mock.provider}</td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span
                              className={`${badgeClass} ${
                                mock.price === 0
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {formatPrice(mock.price)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900 dark:text-white">
                            {mock.num_tests} tests
                          </td>
                          <td className="min-w-[250px] px-5 py-4">
                            <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {splitFeatures(mock.features).map((feature) => (
                                <li key={feature} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                                  {feature}
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <a
                              href={mock.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`${btnSecondary} px-3 py-2 text-xs`}
                            >
                              View series
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-5 grid gap-4 lg:hidden">
                {mocks.map((mock) => (
                  <article key={mock.id} className={`${cardClass} flex h-full flex-col p-4 sm:p-5`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                        {mock.provider}
                      </span>
                      <span
                        className={`${badgeClass} ${
                          mock.price === 0
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                        }`}
                      >
                        {formatPrice(mock.price)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold leading-snug text-slate-900 dark:text-white">{mock.name}</h3>
                    <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                      {mock.num_tests} tests · {mock.provider}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {splitFeatures(mock.features).map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-4">
                      <a
                        href={mock.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${btnSecondary} w-full`}
                      >
                        View series on {mock.provider}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <div className={`${cardClass} mt-8 p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              How to choose a mock test series
            </h2>
            <ul className="mt-3 grid gap-3 text-sm leading-relaxed text-slate-600 sm:grid-cols-3 dark:text-slate-400">
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Match the latest pattern</strong>
                Check the number of questions, sections and time limit before you pay. A series with an old pattern can
                waste your practice time.
              </li>
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Look for analysis</strong>
                Solutions, accuracy reports and topic-wise analysis matter more than a large test count.
              </li>
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Start free, then upgrade</strong>
                Try the free series for two weeks. Buy a paid series only if you have finished it and need more
                practice.
              </li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Prices, test counts and features are indicative and taken from provider information at the time of
              publishing. They can change during sales or updates. ExamPrep India is not affiliated with these
              providers. Confirm the details on the provider website before paying.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
