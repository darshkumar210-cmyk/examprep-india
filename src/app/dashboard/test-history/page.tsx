"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { useAuth } from "@/components/FirebaseProvider";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestore-errors";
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
              id: d.id,
              testId: String(d.data().testId || ""),
              testTitle: String(d.data().testTitle || "Test"),
              examSlug: typeof d.data().examSlug === "string" ? d.data().examSlug : undefined,
              score: Number(d.data().score ?? 0),
              maxMarks: Number(d.data().maxMarks ?? 1),
              correctCount: Number(d.data().correctCount ?? 0),
              incorrectCount: Number(d.data().incorrectCount ?? 0),
              unansweredCount: Number(d.data().unansweredCount ?? 0),
              accuracy: Number(d.data().accuracy ?? 0),
              timeTakenSeconds: Number(d.data().timeTakenSeconds ?? 0),
              attemptType: String(d.data().attemptType || "mock"),
              createdAtMs: typeof d.data().createdAt?.toMillis === "function" ? d.data().createdAt.toMillis() : 0,
            }))
            .sort((a, b) => b.createdAtMs - a.createdAtMs),
        ),
      )
      .catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/attempts`))
      .finally(() => setLoading(false));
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
