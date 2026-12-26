"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Clock,
  History,
  Trash2,
} from "lucide-react";
import {
  clearQuizHistory,
  getQuizHistory,
  getSavedItems,
  QUIZ_EVENT,
  SAVED_EVENT,
  toggleSaved,
  type QuizHistoryItem,
  type SavedItem,
} from "@/lib/client-storage";
import { badgeClass, btnPrimary, btnSecondary, cardClass, categoryClass, difficultyClass } from "@/lib/ui";
import { formatDate } from "@/lib/utils";

export interface SavedArticleInfo {
  id: number;
  slug: string;
  title: string;
  category: string;
  published_date: string;
  excerpt: string;
  readMinutes: number;
}

export interface SavedPyqInfo {
  id: number;
  question: string;
  subject: string;
  year: number;
  difficulty: string;
  answer: string;
  explanation: string;
  exam_name: string;
  exam_slug: string;
}

function scoreTone(percent: number): string {
  if (percent >= 80) return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300";
  if (percent >= 50) return "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
  return "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300";
}

export function SavedLibrary({
  articles,
  pyqs,
}: {
  articles: SavedArticleInfo[];
  pyqs: SavedPyqInfo[];
}) {
  const [hydrated, setHydrated] = useState(false);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);

  useEffect(() => {
    const syncSaved = () => setSavedItems(getSavedItems());
    const syncHistory = () => setHistory(getQuizHistory());
    syncSaved();
    syncHistory();
    setHydrated(true);
    window.addEventListener(SAVED_EVENT, syncSaved);
    window.addEventListener(QUIZ_EVENT, syncHistory);
    window.addEventListener("storage", syncSaved);
    window.addEventListener("storage", syncHistory);
    return () => {
      window.removeEventListener(SAVED_EVENT, syncSaved);
      window.removeEventListener(QUIZ_EVENT, syncHistory);
      window.removeEventListener("storage", syncSaved);
      window.removeEventListener("storage", syncHistory);
    };
  }, []);

  const articleById = new Map(articles.map((article) => [article.id, article]));
  const pyqById = new Map(pyqs.map((pyq) => [pyq.id, pyq]));

  const savedArticles = savedItems
    .filter((item) => item.kind === "article")
    .map((item) => articleById.get(item.id))
    .filter((article): article is SavedArticleInfo => Boolean(article));
  const savedPyqs = savedItems
    .filter((item) => item.kind === "pyq")
    .map((item) => pyqById.get(item.id))
    .filter((pyq): pyq is SavedPyqInfo => Boolean(pyq));

  if (!hydrated) {
    return (
      <div className={`${cardClass} p-6 text-sm text-slate-500 dark:text-slate-400`} role="status">
        Loading your saved library...
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <dl className="grid gap-3 sm:grid-cols-3">
        <div className={`${cardClass} flex items-center gap-4 p-4 sm:p-5`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Bookmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Saved articles
            </dt>
            <dd className="text-2xl font-bold text-slate-900 dark:text-white">{savedArticles.length}</dd>
          </div>
        </div>
        <div className={`${cardClass} flex items-center gap-4 p-4 sm:p-5`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Saved questions
            </dt>
            <dd className="text-2xl font-bold text-slate-900 dark:text-white">{savedPyqs.length}</dd>
          </div>
        </div>
        <div className={`${cardClass} flex items-center gap-4 p-4 sm:p-5`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
            <History className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Quiz scores
            </dt>
            <dd className="text-2xl font-bold text-slate-900 dark:text-white">{history.length}</dd>
          </div>
        </div>
      </dl>

      <p className="rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-3 text-sm leading-relaxed text-slate-600 dark:border-white/[0.08] dark:bg-slate-900/60 dark:text-slate-400">
        Your saved items are stored safely in this browser only. No account is needed. Clearing your browser data
        clears this list.
      </p>

      <section aria-labelledby="saved-articles">
        <h2 id="saved-articles" className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          Saved articles
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Guides and blog posts you saved for later reading.
        </p>
        {savedArticles.length === 0 ? (
          <div className={`${cardClass} mt-4 flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6`}>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">No saved articles yet</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Open any article and press Save. It will appear here so you can find it during revision.
              </p>
            </div>
            <Link href="/blog" className={`${btnSecondary} shrink-0`}>
              Browse articles
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedArticles.map((article) => (
              <article key={article.id} className={`${cardClass} group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lg`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`${badgeClass} ${categoryClass(article.category)}`}>{article.category}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(article.published_date)}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-900 dark:text-white">
                  <Link href={`/blog/${article.slug}`} className="transition group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
                    {article.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {article.excerpt}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {article.readMinutes} min read
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSaved("article", article.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="saved-pyqs">
        <h2 id="saved-pyqs" className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          Saved previous year questions
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Saved questions with answers and explanations. Remove a question once you have mastered it.
        </p>
        {savedPyqs.length === 0 ? (
          <div className={`${cardClass} mt-4 flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6`}>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">No saved questions yet</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Save tricky questions from any PYQ set and revise them here before the exam.
              </p>
            </div>
            <Link href="/pyqs" className={`${btnSecondary} shrink-0`}>
              Browse PYQs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className={`${cardClass} mt-4 divide-y divide-slate-100 dark:divide-slate-800`}>
            {savedPyqs.map((pyq) => (
              <article key={pyq.id} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/exams/${pyq.exam_slug}`}
                      className={`${badgeClass} bg-indigo-50 text-indigo-700 hover:underline dark:bg-indigo-950/60 dark:text-indigo-300`}
                    >
                      {pyq.exam_name}
                    </Link>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {pyq.subject} · {pyq.year}
                    </span>
                    <span className={`${badgeClass} ${difficultyClass(pyq.difficulty)}`}>{pyq.difficulty}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaved("pyq", pyq.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
                    aria-label="Remove saved question"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
                <h3 className="mt-2.5 text-sm font-medium leading-relaxed text-slate-800 sm:text-base dark:text-slate-100">
                  {pyq.question}
                </h3>
                <details className="group mt-3">
                  <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300 [&::-webkit-details-marker]:hidden">
                    View answer and explanation
                    <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-slate-800 dark:bg-slate-950/50">
                    <p>
                      <span className="font-semibold text-slate-900 dark:text-white">Answer: </span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">{pyq.answer}</span>
                    </p>
                    <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-white">Explanation: </span>
                      {pyq.explanation}
                    </p>
                  </div>
                </details>
                <Link
                  href={`/exams/${pyq.exam_slug}/pyqs`}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
                >
                  Open this exam&apos;s PYQs
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="quiz-history">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="quiz-history" className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Quiz history
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Your latest quiz attempts with scores, newest first. Stored in this browser.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => clearQuizHistory()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-rose-600 dark:text-slate-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear history
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <div className={`${cardClass} mt-4 flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6`}>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">No quiz attempts yet</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Pick an exam and subject, answer 10 questions and get instant explanations. Your score is saved here
                automatically.
              </p>
            </div>
            <Link href="/quizzes" className={`${btnPrimary} shrink-0`}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Take your first quiz
            </Link>
          </div>
        ) : (
          <ul className={`${cardClass} mt-4 divide-y divide-slate-100 dark:divide-slate-800`}>
            {history.slice(0, 25).map((attempt) => {
              const percent = attempt.total > 0 ? Math.round((attempt.score / attempt.total) * 100) : 0;
              return (
                <li key={attempt.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold leading-snug text-slate-900 dark:text-white">
                      {attempt.quizTitle}
                    </h3>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {attempt.examName} · {attempt.subject} · {formatDate(attempt.completedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <span className={`${badgeClass} ${scoreTone(percent)}`}>
                      {attempt.score} / {attempt.total} · {percent}%
                    </span>
                    <Link
                      href={`/exams/${attempt.examSlug}/quizzes`}
                      className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
                    >
                      Practise again
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
