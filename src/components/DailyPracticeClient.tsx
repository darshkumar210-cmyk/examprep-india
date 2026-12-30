"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Calendar, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { ShareButtons } from "@/components/ShareButtons";
import { useAuth } from "@/components/SupabaseProvider";
import { useToast } from "@/components/ui/Primitives";
import { supabase } from "@/lib/supabase";
import type { UnifiedQuestion } from "@/lib/mock-engine";
import { badgeClass, btnPrimary, btnSecondary, cardClass, difficultyClass } from "@/lib/ui";

export function DailyPracticeClient({
  dateLabel,
  questions,
}: {
  dateLabel: string;
  questions: UnifiedQuestion[];
}) {
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctAnswer ? 1 : 0),
    0,
  );
  const incorrectCount = questions.reduce(
    (sum, q) => sum + (answers[q.id] !== undefined && answers[q.id] !== q.correctAnswer ? 1 : 0),
    0,
  );
  const unansweredCount = questions.length - answeredCount;
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  async function handleSubmit() {
    setSubmitted(true);
    if (user) {
      setSaving(true);
      try {
        const { error } = await supabase.from("attempts").insert({
          user_id: user.uid,
          test_id: `daily-${dateLabel}`,
          test_title: `Daily Practice Set (${dateLabel})`,
          exam_slug: "multi-exam",
          score: correctCount * 2,
          max_marks: questions.length * 2,
          correct_count: correctCount,
          incorrect_count: incorrectCount,
          unanswered_count: unansweredCount,
          accuracy,
          time_taken_seconds: elapsed,
          attempt_type: "daily",
        });
        if (error) throw error;
        pushToast("Daily practice score saved to your dashboard.", "success");
      } catch (err) {
        pushToast(err instanceof Error ? err.message : "Could not save daily practice score.", "error");
      } finally {
        setSaving(false);
      }
    } else {
      pushToast("Daily practice scored! Sign in to save history.", "info");
    }
  }

  async function handleBookmark(q: UnifiedQuestion) {
    if (!user) {
      pushToast("Sign in to save questions to your dashboard.", "info");
      return;
    }
    try {
      const { error } = await supabase.from("bookmarks").upsert(
        {
          user_id: user.uid,
          item_type: "question",
          item_id: q.id.slice(0, 128),
          title: q.question.slice(0, 220),
          exam_slug: q.examSlug.slice(0, 80),
          subject: q.subject.slice(0, 80),
          href: `/practice?exam=${q.examSlug}`,
        },
        { onConflict: "user_id,item_type,item_id" },
      );
      if (error) throw error;
      pushToast("Question saved to your bookmarks.", "success");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not save bookmark.", "error");
    }
  }

  function handleReset() {
    setAnswers({});
    setSubmitted(false);
    setElapsed(0);
  }

  return (
    <div className="space-y-6">
      <div className={`${cardClass} flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Daily 10-Question Challenge · {dateLabel}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {answeredCount} of {questions.length} answered ·{" "}
              {submitted
                ? `Time taken ${Math.floor(elapsed / 60)}m ${elapsed % 60}s`
                : `Timer ${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`}{" "}
              · Refreshes automatically every day
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!submitted ? (
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={answeredCount === 0}
              className={btnPrimary}
            >
              Submit &amp; Check Score
            </button>
          ) : (
            <button type="button" onClick={handleReset} className={btnSecondary}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retake Set
            </button>
          )}
        </div>
      </div>

      {submitted && (
        <div className={`${cardClass} border-teal-200 bg-teal-50/60 p-5 sm:p-6 dark:border-teal-900 dark:bg-teal-950/30`}>
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-teal-800 dark:text-teal-300">Score</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {correctCount * 2} / {questions.length * 2}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-teal-800 dark:text-teal-300">Correct</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-300">{correctCount}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-teal-800 dark:text-teal-300">Incorrect</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-rose-700 dark:text-rose-300">{incorrectCount}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-teal-800 dark:text-teal-300">Accuracy</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{accuracy}%</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            {saving ? "Saving to dashboard..." : user ? "Attempt synced to your dashboard history." : "Sign in to track your daily streak."}
            {!user && (
              <Link href="/login" className="font-semibold text-indigo-700 underline underline-offset-2 dark:text-indigo-300">
                Sign in
              </Link>
            )}
          </div>
          <div className="mt-4 border-t border-teal-200 pt-4 dark:border-teal-900">
            <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">Share your daily score</p>
            <ShareButtons
              url={typeof window !== "undefined" ? `${window.location.origin}/daily-practice` : "/daily-practice"}
              title={`I scored ${correctCount * 2}/${questions.length * 2} on today's Daily Practice (${dateLabel}) on Exam Prep India.`}
            />
          </div>
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = submitted && picked === q.correctAnswer;
          const isWrong = submitted && picked !== undefined && picked !== q.correctAnswer;
          return (
            <article key={q.id} className={`${cardClass} p-5 sm:p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">Q{idx + 1}</span>
                  <span className={`${badgeClass} bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300`}>
                    {q.examName}
                  </span>
                  <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                    {q.subject}
                  </span>
                  <span className={`${badgeClass} ${difficultyClass(q.difficulty)}`}>{q.difficulty}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleBookmark(q)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-indigo-700 dark:text-slate-400"
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  Save
                </button>
              </div>

              <h2 className="mt-3 text-base font-medium leading-relaxed text-slate-900 dark:text-white">
                {q.question}
              </h2>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const optionCorrect = submitted && optIdx === q.correctAnswer;
                  const optionWrong = submitted && isPicked && optIdx !== q.correctAnswer;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${
                        optionCorrect
                          ? "border-teal-600 bg-teal-50 text-teal-950 dark:border-teal-700 dark:bg-teal-950/40 dark:text-teal-100"
                          : optionWrong
                            ? "border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100"
                            : isPicked
                              ? "border-indigo-600 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-100"
                              : "border-slate-200 bg-white text-slate-800 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                      }`}
                    >
                      <span className="font-semibold">{String.fromCharCode(65 + optIdx)}.</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-teal-600" aria-hidden="true" />
                        <span>Correct</span>
                      </>
                    ) : isWrong ? (
                      <>
                        <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                        <span>Incorrect — Correct answer is {String.fromCharCode(65 + q.correctAnswer)}</span>
                      </>
                    ) : (
                      <span>Unanswered — Correct answer is {String.fromCharCode(65 + q.correctAnswer)}</span>
                    )}
                  </div>
                  <p>{q.explanation}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={answeredCount === 0}
            className={btnPrimary}
          >
            Submit Daily Set ({answeredCount}/{questions.length})
          </button>
        </div>
      )}
    </div>
  );
}
