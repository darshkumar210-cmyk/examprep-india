import Link from "next/link";
import { ArrowRight, BellRing } from "lucide-react";
import type { ExamRow } from "@/lib/types";
import { formatApplicants } from "@/lib/data/exams";
import { formatDate, isNewNotification } from "@/lib/utils";
import { badgeClass, difficultyClass } from "@/lib/ui";
import { ExamLogo } from "./ExamLogo";

export function ExamCard({ exam }: { exam: ExamRow }) {
  const isNew = isNewNotification(exam);

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg dark:border-white/[0.07] dark:bg-slate-900/70 dark:hover:border-indigo-800">
      <div className="flex items-start gap-3">
        <ExamLogo exam={exam} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {exam.category}
            </span>
            {isNew && (
              <span className={`${badgeClass} bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300`}>
                <BellRing className="h-3 w-3" aria-hidden="true" />
                New Notification
              </span>
            )}
          </div>
          <h3 className="mt-1 text-lg font-semibold leading-snug tracking-tight text-slate-900 dark:text-white">
            <Link href={`/exams/${exam.slug}`} className="after:absolute after:inset-0 after:rounded-2xl group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
              {exam.name}
            </Link>
          </h3>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{exam.description}</p>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div>
          <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Next exam</dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {formatDate(exam.next_exam_date)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Difficulty</dt>
          <dd className="mt-0.5">
            <span className={`${badgeClass} ${difficultyClass(exam.difficulty_level)}`}>{exam.difficulty_level}</span>
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Average applicants
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {formatApplicants(exam.avg_applicants)} candidates
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
        Explore exam
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
      </div>
    </article>
  );
}
