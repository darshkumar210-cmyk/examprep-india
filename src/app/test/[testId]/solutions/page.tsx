"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle2, MinusCircle, XCircle } from "lucide-react";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";
import type { MockTestResultPayload } from "@/lib/mock-engine";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

export default function TestSolutionsPage() {
  const params = useParams<{ testId: string }>();
  const searchParams = useSearchParams();
  const attemptUid = searchParams.get("attempt");

  const [result, setResult] = useState<MockTestResultPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "correct" | "incorrect" | "unanswered">("all");

  useEffect(() => {
    if (!attemptUid) {
      setLoading(false);
      return;
    }
    fetch(`/api/tests/${encodeURIComponent(params.testId)}?attempt=${encodeURIComponent(attemptUid)}`, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((data: { result?: MockTestResultPayload }) => setResult(data.result ?? null))
      .finally(() => setLoading(false));
  }, [params.testId, attemptUid]);

  if (loading) {
    return (
      <div className="wrap max-w-4xl py-12 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="wrap max-w-3xl py-12">
        <EmptyState
          title="Solutions not found"
          description="Submit a mock test first to unlock the question-by-question solution review."
          action={
            <Link href={`/test/${params.testId}/instructions`} className={btnPrimary}>
              Start Mock Test
            </Link>
          }
        />
      </div>
    );
  }

  const filtered = result.solutions.filter((item) => {
    if (filter === "correct") return item.is_correct;
    if (filter === "incorrect") return !item.is_correct && !item.is_unanswered;
    if (filter === "unanswered") return item.is_unanswered;
    return true;
  });

  return (
    <div className="wrap max-w-4xl py-10 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">Detailed Solutions</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{result.testTitle}</h1>
        </div>
        <Link
          href={`/test/${encodeURIComponent(result.testSlug)}/result?attempt=${encodeURIComponent(result.attemptUid)}`}
          className={btnSecondary}
        >
          Back to Scorecard
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: `All (${result.solutions.length})` },
          { id: "correct", label: `Correct (${result.correctCount})` },
          { id: "incorrect", label: `Incorrect (${result.incorrectCount})` },
          { id: "unanswered", label: `Skipped (${result.unansweredCount})` },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setFilter(btn.id as typeof filter)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
              filter === btn.id
                ? "border-indigo-700 bg-indigo-700 text-white"
                : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((q) => (
          <article key={q.id} className={`${cardClass} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">
                Q{q.index + 1} · {q.subject}
              </span>
              {q.is_correct ? (
                <span className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Correct (+{q.marks})
                </span>
              ) : q.is_unanswered ? (
                <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                  <MinusCircle className="h-4 w-4" aria-hidden="true" />
                  Unanswered (0)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Incorrect (-{q.negative_marks})
                </span>
              )}
            </div>
            <h2 className="mt-3 text-base font-medium leading-relaxed text-slate-900 dark:text-white">{q.question}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {q.options.map((opt, idx) => {
                const isAnswer = idx === q.correct_answer;
                const isUserWrong = idx === q.selected_answer && !q.is_correct;
                return (
                  <li
                    key={idx}
                    className={`rounded-lg border px-3.5 py-2.5 ${
                      isAnswer
                        ? "border-teal-500 bg-teal-50 text-teal-950 dark:border-teal-700 dark:bg-teal-950/40 dark:text-teal-100"
                        : isUserWrong
                          ? "border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100"
                          : "border-slate-200 text-slate-700 dark:border-slate-800 dark:text-slate-300"
                    }`}
                  >
                    <span className="mr-2 font-semibold">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                    {isAnswer && <span className="ml-2 text-xs font-semibold">(Correct Answer)</span>}
                    {isUserWrong && <span className="ml-2 text-xs font-semibold">(Your Answer)</span>}
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 rounded-lg bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:bg-slate-950 dark:text-slate-300">
              <strong className="font-semibold text-slate-900 dark:text-white">Explanation: </strong>
              {q.explanation}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
