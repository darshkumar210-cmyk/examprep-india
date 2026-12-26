"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { addQuizHistory } from "@/lib/client-storage";
import { badgeClass, btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

export interface QuizQuestionClient {
  id: number;
  question: string;
  options: string[];
}

export interface QuizResultItem {
  questionId: number;
  selected: number;
  correctAnswer: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizAttemptResult {
  id: number;
  quizId: number;
  quizTitle: string;
  score: number;
  total: number;
  results: QuizResultItem[];
}

export function QuizRunner({
  quiz,
  questions,
}: {
  quiz: { id: number; title: string; subject: string; examName: string; examSlug: string };
  questions: QuizQuestionClient[];
}) {
  const topRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Array<number | null>>(() => questions.map(() => null));
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const total = questions.length;
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const currentQuestion = questions[current];

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goTo = (index: number) => {
    if (index < 0 || index >= total) return;
    setError("");
    setCurrent(index);
  };

  const selectAnswer = (optionIndex: number) => {
    setAnswers((previous) => {
      const next = [...previous];
      next[current] = optionIndex;
      return next;
    });
    setError("");
  };

  const submitQuiz = async () => {
    const firstUnanswered = answers.findIndex((answer) => answer === null);
    if (firstUnanswered !== -1) {
      setError(`Please answer all ${total} questions before submitting. Question ${firstUnanswered + 1} is still unanswered.`);
      setCurrent(firstUnanswered);
      scrollToTop();
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/quizzes/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: quiz.id, answers }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        attempt?: QuizAttemptResult;
        error?: string;
      };
      if (!response.ok || !data.attempt) {
        throw new Error(data.error || "Could not submit the quiz. Please try again.");
      }
      const attempt = data.attempt;
      setResult(attempt);
      addQuizHistory({
        quizId: quiz.id,
        quizTitle: quiz.title,
        subject: quiz.subject,
        examName: quiz.examName,
        examSlug: quiz.examSlug,
        score: attempt.score,
        total: attempt.total,
        completedAt: new Date().toISOString(),
      });
      scrollToTop();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit the quiz. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const retake = () => {
    setAnswers(questions.map(() => null));
    setCurrent(0);
    setResult(null);
    setError("");
    scrollToTop();
  };

  return (
    <div ref={topRef} className="scroll-mt-24">
      {result ? (
        <div>
          <div className={`${cardClass} overflow-hidden`}>
            <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-6 text-white sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-100">Quiz complete</p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                    You scored {result.score} out of {result.total}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-50">
                    {result.score === result.total
                      ? "Perfect score. You know this subject well. Try another subject or a higher-level mock next."
                      : result.score / result.total >= 0.8
                        ? "Excellent work. Review the question you missed, then try another subject quiz."
                        : result.score / result.total >= 0.6
                          ? "Good job. Read each explanation below and revise the topics you missed."
                          : result.score / result.total >= 0.4
                            ? "You are getting there. Read every explanation carefully and retry the quiz in a few days."
                            : "Keep practising. Use the explanations below to learn the concept, then try again."}
                  </p>
                </div>
                <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-4 border-white/30 bg-white/10">
                  <span className="text-3xl font-bold tabular-nums">
                    {Math.round((result.score / result.total) * 100)}%
                  </span>
                  <span className="text-xs font-medium text-blue-100">accuracy</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
              <button type="button" onClick={retake} className={btnSecondary}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retake quiz
              </button>
              <Link href={`/exams/${quiz.examSlug}/quizzes`} className={btnPrimary}>
                All {quiz.examName} quizzes
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/bookmarks#quiz-history"
                className="text-sm font-semibold text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
              >
                View saved scores
              </Link>
            </div>
          </div>

          <h2 className="mt-8 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            Answer review and explanations
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Check every question. The correct answer and explanation are shown for each one.
          </p>

          <ol className="mt-4 space-y-4">
            {result.results.map((item, index) => {
              const question = questions[index];
              const selectedText = item.selected >= 0 ? question.options[item.selected] : "Not answered";
              const correctText = question.options[item.correctAnswer] ?? "";
              return (
                <li key={question.id} className={`${cardClass} p-4 sm:p-5`}>
                  <div className="flex items-start gap-3">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${
                        item.isCorrect
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span
                        className={`${badgeClass} ${
                          item.isCorrect
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        }`}
                      >
                        {item.isCorrect ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {item.isCorrect ? "Correct" : "Incorrect"}
                      </span>
                      <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900 dark:text-white">
                        {question.question}
                      </h3>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <p
                          className={`rounded-xl px-3 py-2.5 text-sm leading-relaxed ${
                            item.isCorrect
                              ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                              : "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                          }`}
                        >
                          <span className="font-semibold">Your answer:</span>{" "}
                          {item.selected >= 0
                            ? `${String.fromCharCode(65 + item.selected)}. ${selectedText}`
                            : "Not answered"}
                        </p>
                        <p className="rounded-xl bg-emerald-50 px-3 py-2.5 text-sm leading-relaxed text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                          <span className="font-semibold">Correct answer:</span>{" "}
                          {String.fromCharCode(65 + item.correctAnswer)}. {correctText}
                        </p>
                      </div>

                      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">Explanation: </span>
                        {item.explanation}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <div className={`${cardClass} p-5 sm:p-7`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400">
                {quiz.subject} · Question {current + 1} of {total}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {answeredCount} of {total} answered
              </p>
            </div>
            <span className={`${badgeClass} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>
              No negative marking
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${((current + 1) / total) * 100}%` }}
            />
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold leading-snug text-slate-900 sm:text-xl dark:text-white">
              {currentQuestion.question}
            </h2>
            <div className="mt-5 grid gap-2.5" role="radiogroup" aria-label={`Question ${current + 1}`}>
              {currentQuestion.options.map((option, optionIndex) => {
                const checked = answers[current] === optionIndex;
                return (
                  <label
                    key={optionIndex}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition focus-within:ring-2 focus-within:ring-blue-500/40 sm:text-[15px] ${
                      checked
                        ? "border-blue-500 bg-blue-50 text-slate-900 shadow-sm dark:border-blue-400 dark:bg-blue-950/40 dark:text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-200 dark:hover:border-blue-700 dark:hover:bg-slate-900"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`quiz-question-${currentQuestion.id}`}
                      checked={checked}
                      onChange={() => selectAnswer(optionIndex)}
                      className="sr-only"
                    />
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-xs font-bold ${
                        checked
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300 bg-white text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                      aria-hidden="true"
                    >
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {error && (
            <p
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 0}
              className={btnSecondary}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>

            <div className="flex flex-wrap items-center gap-3">
              {current < total - 1 ? (
                <button type="button" onClick={() => goTo(current + 1)} className={btnPrimary}>
                  Next question
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={submitQuiz} disabled={submitting} className={btnPrimary}>
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  {submitting ? "Checking answers..." : "Submit quiz"}
                </button>
              )}
              {current === total - 1 && answeredCount < total && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {total - answeredCount} unanswered. Answer all to submit.
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Jump to question
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {questions.map((question, index) => {
                const isCurrent = index === current;
                const isAnswered = answers[index] !== null;
                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Go to question ${index + 1}${isAnswered ? " (answered)" : ""}`}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`grid h-9 w-9 place-items-center rounded-lg border text-sm font-semibold transition ${
                      isCurrent
                        ? "border-blue-600 bg-blue-600 text-white"
                        : isAnswered
                          ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
                          : "border-slate-200 bg-white text-slate-500 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400"
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
