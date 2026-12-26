"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";

export interface ExamOption {
  slug: string;
  name: string;
}

export function ExamSelect({
  exams,
  value,
  mode = "query",
  basePath = "/",
  suffix = "",
  ariaLabel = "Select exam",
  className = "relative w-full sm:w-64",
  selectClassName = "",
}: {
  exams: ExamOption[];
  value: string;
  mode?: "query" | "path";
  basePath?: string;
  suffix?: string;
  ariaLabel?: string;
  className?: string;
  selectClassName?: string;
}) {
  const router = useRouter();
  const id = useId();

  const handleChange = (slug: string) => {
    const url = mode === "path" ? `/exams/${slug}${suffix}` : `${basePath}?exam=${slug}`;
    router.push(url, { scroll: false });
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="sr-only">
        {ariaLabel}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => handleChange(event.target.value)}
          aria-label={ariaLabel}
          className={`w-full appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-9 text-sm font-medium text-slate-800 shadow-sm transition hover:border-blue-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-700 ${selectClassName}`}
        >
          {exams.map((exam) => (
            <option key={exam.slug} value={exam.slug}>
              {exam.name}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
