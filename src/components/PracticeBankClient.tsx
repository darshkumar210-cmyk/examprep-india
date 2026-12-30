"use client";

import { useCallback, useEffect, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Bookmark, Flag, Loader2, Search, Shuffle } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { EmptyState, ErrorState, Modal, Pagination, Skeleton, useToast } from "@/components/ui/Primitives";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestore-errors";
import type { UnifiedQuestion } from "@/lib/mock-engine";
import { btnPrimary, btnSecondary, cardClass, inputClass, labelClass } from "@/lib/ui";

interface ExamOption {
  slug: string;
  name: string;
}

export function PracticeBankClient({
  exams,
  initialExam = "all",
  initialSubject = "all",
}: {
  exams: ExamOption[];
  initialExam?: string;
  initialSubject?: string;
}) {
  const { user, getIdToken } = useAuth();
  const { pushToast } = useToast();

  const [examSlug, setExamSlug] = useState(initialExam);
  const [subject, setSubject] = useState(initialSubject);
  const [difficulty, setDifficulty] = useState("all");
  const [queryText, setQueryText] = useState("");
  const [randomMode, setRandomMode] = useState(false);
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<UnifiedQuestion[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selectedChoices, setSelectedChoices] = useState<Record<string, number>>({});

  const [reportTarget, setReportTarget] = useState<UnifiedQuestion | null>(null);
  const [reportReason, setReportReason] = useState("Incorrect answer key");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);

  const pageSize = 10;

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sp = new URLSearchParams();
      if (examSlug !== "all") sp.set("exam", examSlug);
      if (subject !== "all") sp.set("subject", subject);
      if (difficulty !== "all") sp.set("difficulty", difficulty);
      if (queryText.trim()) sp.set("q", queryText.trim());
      if (randomMode) sp.set("random", "1");
      sp.set("page", String(page));
      sp.set("pageSize", String(pageSize));
      const res = await fetch(`/api/questions?${sp.toString()}`, { cache: "no-store" });
      const data = (await res.json()) as {
        items?: UnifiedQuestion[];
        total?: number;
        subjects?: string[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to fetch questions.");
      setItems(data.items ?? []);
      setTotal(data.total ?? 0);
      setSubjects(data.subjects ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load questions.");
    } finally {
      setLoading(false);
    }
  }, [examSlug, subject, difficulty, queryText, randomMode, page]);

  useEffect(() => {
    void loadQuestions();
  }, [loadQuestions]);

  async function bookmarkQuestion(q: UnifiedQuestion) {
    if (!user) {
      pushToast("Sign in to save bookmarks to your dashboard.", "info");
      return;
    }
    try {
      await addDoc(collection(db, "users", user.uid, "bookmarks"), {
        ownerId: user.uid,
        itemType: "question",
        itemId: q.id.slice(0, 128),
        title: q.question.slice(0, 220),
        examSlug: q.examSlug.slice(0, 80),
        subject: q.subject.slice(0, 80),
        href: `/practice?exam=${q.examSlug}`,
        createdAt: serverTimestamp(),
      });
      pushToast("Saved to your dashboard bookmarks.", "success");
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/bookmarks`);
    }
  }

  async function submitReport(event: React.FormEvent) {
    event.preventDefault();
    if (!reportTarget) return;
    setReporting(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/questions/report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          questionType: reportTarget.origin,
          questionId: reportTarget.id,
          examSlug: reportTarget.examSlug,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error || "Could not submit report.");
      pushToast("Report sent for editorial review.", "success");
      setReportTarget(null);
      setReportDetails("");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Report failed.", "error");
    } finally {
      setReporting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5`}>
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="pb-search" className={labelClass}>
            Search questions
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="pb-search"
              type="search"
              value={queryText}
              onChange={(e) => {
                setPage(1);
                setQueryText(e.target.value);
              }}
              placeholder="Search topic or keyword..."
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="pb-exam" className={labelClass}>
            Exam
          </label>
          <select
            id="pb-exam"
            value={examSlug}
            onChange={(e) => {
              setPage(1);
              setSubject("all");
              setExamSlug(e.target.value);
            }}
            className={inputClass}
          >
            <option value="all">All Exams</option>
            {exams.map((exam) => (
              <option key={exam.slug} value={exam.slug}>
                {exam.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pb-subject" className={labelClass}>
            Subject
          </label>
          <select
            id="pb-subject"
            value={subject}
            onChange={(e) => {
              setPage(1);
              setSubject(e.target.value);
            }}
            className={inputClass}
          >
            <option value="all">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pb-diff" className={labelClass}>
            Difficulty
          </label>
          <select
            id="pb-diff"
            value={difficulty}
            onChange={(e) => {
              setPage(1);
              setDifficulty(e.target.value);
            }}
            className={inputClass}
          >
            <option value="all">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Moderate">Moderate</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Showing <strong className="tabular-nums text-slate-900 dark:text-white">{items.length}</strong> of{" "}
          <strong className="tabular-nums text-slate-900 dark:text-white">{total}</strong> editorial practice questions
        </p>
        <button
          type="button"
          onClick={() => {
            setRandomMode((r) => !r);
            setPage(1);
          }}
          className={`${btnSecondary} ${randomMode ? "border-indigo-600 text-indigo-700 dark:text-indigo-300" : ""}`}
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          {randomMode ? "Random Order On" : "Shuffle Questions"}
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadQuestions()} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No questions match those filters"
          description="Try broadening your exam, subject, difficulty, or search term."
        />
      ) : (
        <div className="space-y-4">
          {items.map((q, idx) => {
            const picked = selectedChoices[q.id];
            const showSol = Boolean(revealed[q.id]);
            return (
              <article key={q.id} className={`${cardClass} p-5 sm:p-6`}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Q{(page - 1) * pageSize + idx + 1} · {q.examName} · {q.subject} · {q.difficulty}
                  </span>
                  <span className="text-slate-400">{q.source}</span>
                </div>
                <h2 className="mt-3 text-base font-medium leading-relaxed text-slate-900 dark:text-white">
                  {q.question}
                </h2>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isCorrect = showSol && optIdx === q.correctAnswer;
                    const isWrong = showSol && isPicked && optIdx !== q.correctAnswer;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          setSelectedChoices((prev) => ({ ...prev, [q.id]: optIdx }));
                          setRevealed((prev) => ({ ...prev, [q.id]: true }));
                        }}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${
                          isCorrect
                            ? "border-teal-600 bg-teal-50 text-teal-950 dark:border-teal-700 dark:bg-teal-950/40 dark:text-teal-100"
                            : isWrong
                              ? "border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100"
                              : "border-slate-200 bg-white text-slate-800 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                        }`}
                      >
                        <span className="mr-2 font-semibold">{String.fromCharCode(65 + optIdx)}.</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {showSol && (
                  <div className="mt-4 rounded-lg bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      Answer: {String.fromCharCode(65 + q.correctAnswer)}.{" "}
                    </strong>
                    {q.explanation}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setRevealed((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                    className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
                  >
                    {showSol ? "Hide explanation" : "Show answer & explanation"}
                  </button>
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => void bookmarkQuestion(q)}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-indigo-700 dark:text-slate-400"
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      Bookmark
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportTarget(q)}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-rose-600 dark:text-slate-400"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      Report issue
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Pagination page={page} total={total} pageSize={pageSize} onPageChange={setPage} />

      <Modal open={Boolean(reportTarget)} title="Report Question Issue" onClose={() => setReportTarget(null)}>
        <form onSubmit={(e) => void submitReport(e)} className="space-y-4">
          <div>
            <label htmlFor="report-reason" className={labelClass}>
              Reason
            </label>
            <select
              id="report-reason"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className={inputClass}
            >
              <option>Incorrect answer key</option>
              <option>Typo or unclear wording</option>
              <option>Wrong explanation</option>
              <option>Duplicate question</option>
            </select>
          </div>
          <div>
            <label htmlFor="report-details" className={labelClass}>
              Additional details (optional)
            </label>
            <textarea
              id="report-details"
              rows={3}
              maxLength={600}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Briefly explain what looks wrong..."
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportTarget(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={reporting} className={btnPrimary}>
              {reporting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
