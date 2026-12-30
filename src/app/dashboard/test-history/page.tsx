"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/SupabaseProvider";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";
import { supabase } from "@/lib/supabase";
import { btnPrimary, cardClass } from "@/lib/ui";

interface AttemptDoc {
  id: string;
  testId: string;
  testTitle: string;
  examSlug?: string;
  score: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracy: number;
  timeTakenSeconds: number;
  attemptType: string;
  createdAtMs: number;
}

export default function TestHistoryPage() {
  const { user, authReady } = useAuth();
  const [attempts, setAttempts] = useState<AttemptDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    let active = true;
    supabase
      .from("attempts")
      .select(
        "id, test_id, test_title, exam_slug, score, max_marks, correct_count, incorrect_count, unanswered_count, accuracy, time_taken_seconds, attempt_type, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (!active) return;
        setAttempts(
          (data ?? []).map((row) => ({
            id: String(row.id),
            testId: String(row.test_id || ""),
            testTitle: String(row.test_title || "Test"),
            examSlug: row.exam_slug || undefined,
            score: Number(row.score ?? 0),
            maxMarks: Number(row.max_marks ?? 1),
            correctCount: Number(row.correct_count ?? 0),
            incorrectCount: Number(row.incorrect_count ?? 0),
            unansweredCount: Number(row.unanswered_count ?? 0),
            accuracy: Number(row.accuracy ?? 0),
            timeTakenSeconds: Number(row.time_taken_seconds ?? 0),
            attemptType: String(row.attempt_type || "mock"),
            createdAtMs: row.created_at ? new Date(row.created_at).getTime() : 0,
          })),
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, uid]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Test History</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Every mock test, speed drill, and daily quiz recorded under your account.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-48" />
      ) : attempts.length === 0 ? (
        <EmptyState
          title="No attempts yet"
          description="Take your first timed mock test to see detailed scores, accuracy, and solutions here."
          action={
            <Link href="/mock-tests" className={btnPrimary}>
              Browse Mock Tests
            </Link>
          }
        />
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Test</th>
                <th className="px-4 py-3 text-right">Score</th>
                <th className="px-4 py-3 text-right">Accuracy</th>
                <th className="px-4 py-3 text-right">Correct / Wrong / Skipped</th>
                <th className="px-4 py-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {attempts.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900 dark:text-white">{a.testTitle}</p>
                    <p className="text-xs capitalize text-slate-500">{a.attemptType}</p>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                    {a.score} / {a.maxMarks}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-teal-700 dark:text-teal-400">{a.accuracy}%</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                    {a.correctCount} / {a.incorrectCount} / {a.unansweredCount}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                    {Math.floor(a.timeTakenSeconds / 60)}m {a.timeTakenSeconds % 60}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
