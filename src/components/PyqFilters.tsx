"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, RotateCcw } from "lucide-react";
import { btnSecondary, cardClass } from "@/lib/ui";

export interface PyqMeta {
  subjects: Array<{ label: string; slug: string; count: number }>;
  years: number[];
  difficulties: string[];
}

export interface PyqCurrentFilters {
  subject?: string;
  year?: number;
  difficulty?: string;
}

export function PyqFilters({
  meta,
  current,
  basePath,
  examSlug,
  includeExamParam,
}: {
  meta: PyqMeta;
  current: PyqCurrentFilters;
  basePath: string;
  examSlug: string;
  includeExamParam: boolean;
}) {
  const router = useRouter();

  const navigate = (next: PyqCurrentFilters) => {
    const params = new URLSearchParams();
    if (includeExamParam) params.set("exam", examSlug);
    if (next.subject) params.set("subject", next.subject);
    if (next.year) params.set("year", String(next.year));
    if (next.difficulty) params.set("difficulty", next.difficulty);
    const query = params.toString();
    router.push(query ? `${basePath}?${query}` : basePath, { scroll: false });
  };

  const hasFilters = Boolean(current.subject || current.year || current.difficulty);
  const selectClass =
    "w-full appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-9 text-sm font-medium text-slate-800 shadow-sm transition hover:border-blue-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-blue-700";

  return (
    <div className={`${cardClass} p-4 sm:p-5`}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Subject
          </span>
          <span className="relative block">
            <select
              value={current.subject ?? ""}
              onChange={(event) => navigate({ ...current, subject: event.target.value || undefined })}
              className={selectClass}
            >
              <option value="">All subjects</option>
              {meta.subjects.map((subject) => (
                <option key={subject.slug} value={subject.label}>
                  {subject.label} ({subject.count})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Year
          </span>
          <span className="relative block">
            <select
              value={current.year ? String(current.year) : ""}
              onChange={(event) =>
                navigate({ ...current, year: event.target.value ? Number(event.target.value) : undefined })
              }
              className={selectClass}
            >
              <option value="">All years</option>
              {meta.years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Difficulty
          </span>
          <span className="relative block">
            <select
              value={current.difficulty ?? ""}
              onChange={(event) => navigate({ ...current, difficulty: event.target.value || undefined })}
              className={selectClass}
            >
              <option value="">All levels</option>
              {meta.difficulties.map((difficulty) => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          </span>
        </label>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => navigate({})}
            disabled={!hasFilters}
            className={`${btnSecondary} w-full`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear filters
          </button>
        </div>
      </div>
    </div>
  );
}
