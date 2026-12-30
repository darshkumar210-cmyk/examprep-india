"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowRight, RotateCcw } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { ShareButtons } from "@/components/ShareButtons";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";
import type { MockTestResultPayload } from "@/lib/mock-engine";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

export default function TestResultPage() {
  const params = useParams<{ testId: string }>();
  const searchParams = useSearchParams();
  const attemptUid = searchParams.get("attempt");

  const [result, setResult] = useState<MockTestResultPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptUid) {
      setLoading(false);
      setError("No attempt ID was provided in the link.");
      return;
    }
    fetch(`/api/tests/${encodeURIComponent(params.testId)}?attempt=${encodeURIComponent(attemptUid)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const data = (await res.json()) as { result?: MockTestResultPayload; error?: string };
        if (!res.ok || !data.result) throw new Error(data.error || "Result not found.");
        setResult(data.result);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load result."))
      .finally(() => setLoading(false));
  }, [params.testId, attemptUid]);

  if (loading) {
    return (
      <div className="wrap max-w-4xl py-12">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="mt-6 h-56" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="wrap max-w-3xl py-12">
        <EmptyState
          title="Result unavailable"
          description={error || "Start a new attempt to generate a fresh scorecard."}
          action={
            <Link href={`/test/${params.testId}/instructions`} className={btnPrimary}>
              Open Test Instructions
            </Link>
          }
        />
      </div>
    );
  }

  const pct = Math.max(0, Math.min(100, Math.round((result.score / Math.max(1, result.maxMarks)) * 100)));
  const shareUrl = `${window.location.origin}/test/${encodeURIComponent(result.testSlug)}/result?attempt=${encodeURIComponent(result.attemptUid)}`;
  const shareTitle = `I scored ${result.score}/${result.maxMarks} on ${result.testTitle} (${result.examName}) on Exam Prep India.`;

  return (
    <div className="wrap max-w-5xl py-10 space-y-6">
      <div className={`${cardClass} p-6 sm:p-8`}>
        <p className="text-xs font-medium text-teal-700 dark:text-teal-400">Server-Verified Scorecard</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">{result.testTitle}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{result.examName}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Total Score</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-indigo-700 dark:text-indigo-300">
              {result.score} <span className="text-sm font-normal text-slate-500">/ {result.maxMarks}</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Correct</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-400">
              {result.correctCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Incorrect</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
              {result.incorrectCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Unanswered</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-700 dark:text-slate-300">
              {result.unansweredCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Accuracy · Time</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {result.accuracy}% · {Math.floor(result.timeTakenSeconds / 60)}m {result.timeTakenSeconds % 60}s
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Overall Percentage</span>
            <span className="font-semibold tabular-nums">{pct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full rounded-full bg-indigo-700 dark:bg-indigo-500" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/test/${encodeURIComponent(result.testSlug)}/solutions?attempt=${encodeURIComponent(result.attemptUid)}`}
            className={btnPrimary}
          >
            Review Detailed Solutions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href={`/test/${encodeURIComponent(result.testSlug)}/instructions`} className={btnSecondary}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry Test
          </Link>
          <Link href="/dashboard/analytics" className={btnSecondary}>
            Student Analytics
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Share your scorecard</p>
          <ShareButtons url={shareUrl} title={shareTitle} />
        </div>
      </div>

      <AdSlot placement="result-banner" />

      <div className={`${cardClass} overflow-x-auto p-6`}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Subject-wise Breakdown</h2>
        <table className="mt-4 w-full min-w-[540px] text-left text-sm">
          <thead className="border-b border-slate-200 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th className="py-2.5 pr-4">Subject</th>
              <th className="py-2.5 px-3 text-right">Correct</th>
              <th className="py-2.5 px-3 text-right">Incorrect</th>
              <th className="py-2.5 px-3 text-right">Skipped</th>
              <th className="py-2.5 pl-3 text-right">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {result.subjectBreakdown.map((row) => (
              <tr key={row.subject}>
                <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">{row.subject}</td>
                <td className="py-3 px-3 text-right tabular-nums text-teal-700 dark:text-teal-400">{row.correct}</td>
                <td className="py-3 px-3 text-right tabular-nums text-rose-600 dark:text-rose-400">{row.incorrect}</td>
                <td className="py-3 px-3 text-right tabular-nums text-slate-500">{row.unanswered}</td>
                <td className="py-3 pl-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                  {row.score} / {row.maxMarks}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
