"use client";

import { useState } from "react";
import { CalendarDays, Download, FileText } from "lucide-react";
import { badgeClass, btnPrimary, cardClass } from "@/lib/ui";

export interface PlanItem {
  week_number: number;
  title: string;
  content: string;
  subject: string;
}

export function StudyPlanTabs({
  examSlug,
  plans6,
  plans3,
}: {
  examSlug: string;
  plans6: PlanItem[];
  plans3: PlanItem[];
}) {
  const [duration, setDuration] = useState<26 | 13>(26);
  const plans = duration === 26 ? plans6 : plans3;
  const label = duration === 26 ? "6-Month Plan" : "3-Month Plan";

  return (
    <div>
      <div className={`${cardClass} flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6`}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            Choose your timeline
          </p>
          <div
            role="tablist"
            aria-label="Study plan duration"
            className="mt-2 inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
          >
            <button
              type="button"
              role="tab"
              id="tab-26"
              aria-selected={duration === 26}
              aria-controls="study-plan-panel"
              onClick={() => setDuration(26)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                duration === 26
                  ? "bg-white text-blue-700 shadow-sm dark:bg-slate-900 dark:text-blue-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              6-Month Plan
              <span className="ml-1.5 text-xs font-medium opacity-70">26 weeks</span>
            </button>
            <button
              type="button"
              role="tab"
              id="tab-13"
              aria-selected={duration === 13}
              aria-controls="study-plan-panel"
              onClick={() => setDuration(13)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                duration === 13
                  ? "bg-white text-blue-700 shadow-sm dark:bg-slate-900 dark:text-blue-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              3-Month Plan
              <span className="ml-1.5 text-xs font-medium opacity-70">13 weeks</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {plans.length} weeks
          </span>
          <a
            href={`/api/study-plan/pdf?exam=${examSlug}&duration=${duration}`}
            download
            className={btnPrimary}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </a>
        </div>
      </div>

      <div
        id="study-plan-panel"
        role="tabpanel"
        aria-labelledby={duration === 26 ? "tab-26" : "tab-13"}
        className="mt-6"
      >
        <div className="mb-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <p>
            {label}: a week-by-week schedule with a main subject, a second subject and a clear weekly outcome.
          </p>
        </div>

        <ol className="space-y-3">
          {plans.map((plan) => (
            <li key={plan.week_number} className={`${cardClass} flex gap-4 p-4 sm:p-5`}>
              <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                <span className="text-[9px] font-semibold uppercase leading-none tracking-wider text-blue-100">Week</span>
                <span className="mt-0.5 text-lg font-bold leading-none">{plan.week_number}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold leading-snug text-slate-900 dark:text-white">{plan.title}</h3>
                  <span className={`${badgeClass} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>
                    {plan.subject}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{plan.content}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
