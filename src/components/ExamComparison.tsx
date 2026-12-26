"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Users } from "lucide-react";
import { badgeClass, cardClass, difficultyClass } from "@/lib/ui";
import { formatApplicants, formatINR } from "@/lib/data/exams";
import { formatCutoffScore, formatDate, formatNumber } from "@/lib/utils";

export interface CompareExam {
  slug: string;
  name: string;
  logo_url: string;
  next_exam_date: string;
  difficulty_level: string;
  avg_applicants: number;
  category: string;
  conductingBody: string;
  stageSummary: string;
  patternSummary: string;
  eligibilitySummary: string;
  subjectsSummary: string;
  cutoffSummary: string;
  quizCount: number;
  freeMockCount: number;
}

const MAX_SELECTED = 3;

export function ExamComparison({
  exams,
  initialSelected,
}: {
  exams: CompareExam[];
  initialSelected: string[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(() => {
    const valid = initialSelected.filter((slug) => exams.some((exam) => exam.slug === slug)).slice(0, MAX_SELECTED);
    return valid.length ? valid : exams.slice(0, 2).map((exam) => exam.slug);
  });

  const toggle = (slug: string) => {
    let next: string[];
    if (selected.includes(slug)) {
      next = selected.filter((item) => item !== slug);
    } else {
      if (selected.length >= MAX_SELECTED) return;
      next = [...selected, slug];
    }
    setSelected(next);
    const query = next.length ? `?exams=${next.join(",")}` : "";
    router.replace(`/compare${query}`, { scroll: false });
  };

  const chosen = exams.filter((exam) => selected.includes(exam.slug));

  const rows: Array<{ label: string; render: (exam: CompareExam) => React.ReactNode }> = [
    {
      label: "Next exam",
      render: (exam) => (
        <span className="font-semibold text-slate-900 dark:text-slate-100">{formatDate(exam.next_exam_date)}</span>
      ),
    },
    { label: "Conducting body", render: (exam) => exam.conductingBody },
    {
      label: "Category",
      render: (exam) => (
        <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
          {exam.category}
        </span>
      ),
    },
    {
      label: "Difficulty",
      render: (exam) => (
        <span className={`${badgeClass} ${difficultyClass(exam.difficulty_level)}`}>{exam.difficulty_level}</span>
      ),
    },
    {
      label: "Average applicants",
      render: (exam) => (
        <span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">{formatApplicants(exam.avg_applicants)}</span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            about {formatNumber(exam.avg_applicants)} candidates
          </span>
        </span>
      ),
    },
    { label: "Exam stages", render: (exam) => exam.stageSummary },
    { label: "Pattern at a glance", render: (exam) => exam.patternSummary },
    { label: "Eligibility", render: (exam) => exam.eligibilitySummary },
    { label: "Main subjects", render: (exam) => exam.subjectsSummary },
    {
      label: "Latest cutoff snapshot",
      render: (exam) => <span>{exam.cutoffSummary}</span>,
    },
    {
      label: "Free practice",
      render: (exam) => (
        <span>
          {exam.quizCount} subject quizzes
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            {exam.freeMockCount > 0 ? "Free mock tests listed" : "Paid and free mocks listed"}
          </span>
        </span>
      ),
    },
    {
      label: "Explore",
      render: (exam) => (
        <Link
          href={`/exams/${exam.slug}`}
          className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline dark:text-blue-300"
        >
          Open {exam.name.split(" ")[0]} hub
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ),
    },
  ];

  return (
    <div>
      <div className={`${cardClass} p-5 sm:p-6`}>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              Select exams to compare
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Pick any 2 or 3 exams. The table updates as you choose.
            </p>
          </div>
          <p className="text-sm font-semibold text-blue-700 dark:text-blue-300" aria-live="polite">
            {selected.length} of {MAX_SELECTED} selected
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((exam) => {
            const isSelected = selected.includes(exam.slug);
            const isDisabled = !isSelected && selected.length >= MAX_SELECTED;
            return (
              <button
                key={exam.slug}
                type="button"
                onClick={() => toggle(exam.slug)}
                disabled={isDisabled}
                aria-pressed={isSelected}
                title={isDisabled ? "Remove one exam first to add another." : undefined}
                className={`flex w-full min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 text-blue-800 shadow-sm dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:border-blue-700"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={exam.logo_url} alt="" width={28} height={28} className="h-7 w-7 shrink-0 rounded-lg" />
                <span className="min-w-0 flex-1 truncate">{exam.name}</span>
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
                    isSelected
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
                  }`}
                  aria-hidden="true"
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {chosen.length < 2 ? (
        <div className={`${cardClass} mt-6 p-8 text-center`}>
          <Users className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">Select at least 2 exams</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Choose one more exam above to see dates, pattern, eligibility, subjects and cutoffs side by side.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <h2 className="sr-only">Side-by-side exam comparison</h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-36 bg-slate-50 px-4 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950 dark:text-slate-400"
                  >
                    Compare
                  </th>
                  {chosen.map((exam) => (
                    <th key={exam.slug} scope="col" className="min-w-[220px] bg-white px-5 py-4 align-top dark:bg-slate-900">
                      <div className="flex items-center gap-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={exam.logo_url} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-lg" />
                        <div className="min-w-0">
                          <Link
                            href={`/exams/${exam.slug}`}
                            className="block text-base font-semibold leading-snug text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-blue-300"
                          >
                            {exam.name}
                          </Link>
                          <span className="mt-0.5 block text-xs font-normal text-slate-500 dark:text-slate-400">
                            {exam.category}
                          </span>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-b border-slate-100 last:border-b-0 dark:border-slate-800">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-slate-50 px-4 py-3.5 align-top text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950 dark:text-slate-400"
                    >
                      {row.label}
                    </th>
                    {chosen.map((exam) => (
                      <td key={exam.slug} className="px-5 py-3.5 align-top leading-relaxed text-slate-700 dark:text-slate-300">
                        {row.render(exam)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Details are indicative and based on the ExamPrep India 2027 planning data. Confirm dates, eligibility and
            pattern in the official notification. Free mock count shows series priced at {formatINR(0)} in our
            comparison table.
          </p>
        </div>
      )}
    </div>
  );
}
