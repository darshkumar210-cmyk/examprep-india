"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, CalendarCheck, CheckCircle2, History, Target } from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";
import { examData } from "@/lib/data/exams";
import { supabase } from "@/lib/supabase";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";
import { daysUntil, formatDate } from "@/lib/utils";

interface AttemptSummary {
  id: string;
  testTitle: string;
  score: number;
  maxMarks: number;
  accuracy: number;
  attemptType: string;
  createdAtMs: number;
}

export default function DashboardOverviewPage() {
  const { user, profile, authReady } = useAuth();
  const [attempts, setAttempts] = useState<AttemptSummary[]>([]);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [openTasks, setOpenTasks] = useState(0);
  const [loading, setLoading] = useState(true);

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    let active = true;
    async function load() {
      try {
        const [attemptsRes, bookmarksRes, tasksRes] = await Promise.all([
          supabase
            .from("attempts")
            .select("id, test_title, score, max_marks, accuracy, attempt_type, created_at")
            .order("created_at", { ascending: false })
            .limit(50),
          supabase.from("bookmarks").select("id", { count: "exact", head: true }),
          supabase.from("study_plans").select("completed").eq("completed", false),
        ]);
        if (!active) return;
        setAttempts(
          (attemptsRes.data ?? []).map((row) => ({
            id: String(row.id),
            testTitle: String(row.test_title || "Mock Test"),
            score: Number(row.score ?? 0),
            maxMarks: Number(row.max_marks ?? 1),
            accuracy: Number(row.accuracy ?? 0),
            attemptType: String(row.attempt_type || "mock"),
            createdAtMs: row.created_at ? new Date(row.created_at).getTime() : 0,
          })),
        );
        setBookmarkCount(bookmarksRes.count ?? 0);
        setOpenTasks((tasksRes.data ?? []).length);
      } catch {
        // Leave clean empty UI when Supabase is unreachable.
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [authReady, uid]);

  const selectedExams = (profile?.selectedExams ?? [])
    .map((slug) => examData.find((e) => e.slug === slug))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  const avgAccuracy = attempts.length
    ? Math.round((attempts.reduce((sum, a) => sum + a.accuracy, 0) / attempts.length) * 10) / 10
    : null;

  return (
    <div className="space-y-6">
      <div className={`${cardClass} flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">Student Workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {profile?.displayName || user?.displayName || "Student"}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Daily goal: {profile?.dailyGoalMinutes ?? 120} minutes · Target year: {profile?.targetYear ?? 2027}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/mock-tests" className={btnPrimary}>
            Take Mock Test
          </Link>
          <Link href="/daily-practice" className={btnSecondary}>
            Daily Practice
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Selected exams</span>
              <Target className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {selectedExams.length}
            </p>
          </div>
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Recent attempts</span>
              <History className="h-4 w-4 text-teal-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{attempts.length}</p>
          </div>
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Average accuracy</span>
              <CheckCircle2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {avgAccuracy === null ? "—" : `${avgAccuracy}%`}
            </p>
          </div>
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Bookmarks · Open tasks</span>
              <Bookmark className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {bookmarkCount} · {openTasks}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Upcoming exam countdown</h2>
            <Link href="/dashboard/my-exams" className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              Manage
            </Link>
          </div>
          {selectedExams.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No exams selected yet"
                description="Choose the exams you are targeting to track tentative dates and jump to practice faster."
                action={
                  <Link href="/dashboard/my-exams" className={btnSecondary}>
                    Select Exams
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {selectedExams.map((exam) => {
                const days = daysUntil(exam.nextExamDate);
                return (
                  <li key={exam.slug} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <Link
                        href={`/exams/${exam.slug}`}
                        className="text-sm font-semibold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-300"
                      >
                        {exam.name}
                      </Link>
                      <p className="text-xs text-slate-500">Tentative: {formatDate(exam.nextExamDate)}</p>
                    </div>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-indigo-700 dark:text-indigo-300">
                      {days > 0 ? `${days}d` : "Verify"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent test attempts</h2>
            <Link href="/dashboard/test-history" className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              View all
            </Link>
          </div>
          {attempts.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No test attempts recorded"
                description="Complete a mock test or daily practice quiz to track scores and accuracy here."
                action={
                  <Link href="/mock-tests" className={btnPrimary}>
                    Start a Mock Test
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {attempts.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900 dark:text-white">{a.testTitle}</p>
                    <p className="text-xs capitalize text-slate-500">{a.attemptType}</p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {a.score} / {a.maxMarks}
                    </p>
                    <p className="text-xs text-teal-700 dark:text-teal-400">{a.accuracy}% accuracy</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className={`${cardClass} flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="flex items-center gap-3">
          <CalendarCheck className="h-5 w-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Personal Study Planner</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Keep your daily revision checklist synced across sessions.
            </p>
          </div>
        </div>
        <Link href="/dashboard/study-planner" className={btnSecondary}>
          Open Study Planner
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
