"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { useAuth } from "@/components/FirebaseProvider";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestore-errors";
import { btnPrimary, cardClass } from "@/lib/ui";

interface StatAttempt {
  testTitle: string;
  score: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracy: number;
  createdAtMs: number;
}

export default function DashboardAnalyticsPage() {
  const { user, authReady } = useAuth();
  const [attempts, setAttempts] = useState<StatAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    const q = query(
      collection(db, "users", uid, "attempts"),
      where("ownerId", "==", uid),
      limit(50),
    );
    getDocs(q)
      .then((snap) =>
        setAttempts(
          snap.docs
            .map((d) => ({
              testTitle: String(d.data().testTitle || "Test"),
              score: Number(d.data().score ?? 0),
              maxMarks: Number(d.data().maxMarks ?? 1),
              correctCount: Number(d.data().correctCount ?? 0),
              incorrectCount: Number(d.data().incorrectCount ?? 0),
              unansweredCount: Number(d.data().unansweredCount ?? 0),
              accuracy: Number(d.data().accuracy ?? 0),
              createdAtMs: typeof d.data().createdAt?.toMillis === "function" ? d.data().createdAt.toMillis() : 0,
            }))
            .sort((a, b) => b.createdAtMs - a.createdAtMs),
        ),
      )
      .catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/attempts`))
      .finally(() => setLoading(false));
  }, [authReady, uid]);

  const totalCorrect = attempts.reduce((s, a) => s + a.correctCount, 0);
  const totalIncorrect = attempts.reduce((s, a) => s + a.incorrectCount, 0);
  const totalSkipped = attempts.reduce((s, a) => s + a.unansweredCount, 0);
  const totalAttempted = totalCorrect + totalIncorrect;
  const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 1000) / 10 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Performance Analytics</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Real accuracy and score trends computed strictly from your completed tests.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-56" />
      ) : attempts.length === 0 ? (
        <EmptyState
          title="Complete a test to unlock analytics"
          description="Your personal accuracy, error ratio, and score progression will appear once you submit a mock test."
          action={
            <Link href="/mock-tests" className={btnPrimary}>
              Take First Mock Test
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className={`${cardClass} p-5`}>
              <p className="text-xs text-slate-500">Tests completed</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{attempts.length}</p>
            </div>
            <div className={`${cardClass} p-5`}>
              <p className="text-xs text-slate-500">Overall accuracy</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-400">
                {overallAccuracy}%
              </p>
            </div>
            <div className={`${cardClass} p-5`}>
              <p className="text-xs text-slate-500">Correct answers</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-indigo-700 dark:text-indigo-300">
                {totalCorrect}
              </p>
            </div>
            <div className={`${cardClass} p-5`}>
              <p className="text-xs text-slate-500">Wrong · Skipped</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
                {totalIncorrect} · {totalSkipped}
              </p>
            </div>
          </div>

          <div className={`${cardClass} p-6`}>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Score percentage by recent test</h2>
            <div className="mt-5 space-y-4">
              {attempts.slice(0, 10).map((a, idx) => {
                const pct = Math.max(0, Math.min(100, Math.round((a.score / Math.max(1, a.maxMarks)) * 100)));
                return (
                  <div key={`${a.testTitle}-${idx}`}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">{a.testTitle}</span>
                      <span className="shrink-0 tabular-nums text-slate-600 dark:text-slate-400">
                        {a.score} / {a.maxMarks} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-indigo-700 dark:bg-indigo-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
