"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
} from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { ErrorState, Modal, Skeleton, useToast } from "@/components/ui/Primitives";
import { db } from "@/lib/firebase";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

interface TestMeta {
  id: number;
  slug: string;
  title: string;
  description: string;
  examName: string;
  examShortName: string;
  examSlug: string;
  durationMinutes: number;
  positiveMarks: number;
  negativeMarks: number;
  totalQuestions: number;
}

interface PublicQuestion {
  id: number;
  index: number;
  subject: string;
  question: string;
  options: string[];
  marks: number;
  negative_marks: number;
}

interface SavedDraft {
  attemptUid: string;
  answers: Record<string, number | null>;
  marked: number[];
  visited: number[];
  currentIndex: number;
  endsAt: number;
  startedAt: number;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function createAttemptUid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `att_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function MockTestRunner({ testId }: { testId: string }) {
  const router = useRouter();
  const { user, getIdToken } = useAuth();
  const { pushToast } = useToast();

  const [test, setTest] = useState<TestMeta | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [attemptUid, setAttemptUid] = useState("");
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [visited, setVisited] = useState<number[]>([0]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [endsAt, setEndsAt] = useState<number>(Date.now());

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const submittedRef = useRef(false);

  const storageKey = `ep-mock-draft-${testId}`;

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`/api/tests/${encodeURIComponent(testId)}`, { cache: "no-store" });
        const data = (await res.json()) as { test?: TestMeta; questions?: PublicQuestion[]; error?: string };
        if (!res.ok || !data.test || !data.questions) {
          throw new Error(data.error || "Unable to load mock test.");
        }
        if (!active) return;
        setTest(data.test);
        setQuestions(data.questions);

        const now = Date.now();
        let restored: SavedDraft | null = null;
        try {
          const raw = window.sessionStorage.getItem(storageKey);
          if (raw) {
            const parsed = JSON.parse(raw) as SavedDraft;
            if (parsed.attemptUid && parsed.endsAt > now) {
              restored = parsed;
            }
          }
        } catch {
          restored = null;
        }

        if (restored) {
          setAttemptUid(restored.attemptUid);
          setAnswers(restored.answers || {});
          setMarked(Array.isArray(restored.marked) ? restored.marked : []);
          setVisited(Array.isArray(restored.visited) ? restored.visited : [0]);
          setCurrentIndex(Math.min(data.questions.length - 1, Math.max(0, restored.currentIndex || 0)));
          setStartedAt(restored.startedAt || now);
          setEndsAt(restored.endsAt);
          setSecondsLeft(Math.max(0, Math.round((restored.endsAt - now) / 1000)));
        } else {
          const end = now + data.test.durationMinutes * 60 * 1000;
          setAttemptUid(createAttemptUid());
          setStartedAt(now);
          setEndsAt(end);
          setSecondsLeft(data.test.durationMinutes * 60);
          setVisited([0]);
        }
      } catch (err) {
        if (active) setLoadError(err instanceof Error ? err.message : "Failed to load test.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [testId, storageKey]);

  // Persist refresh-safe draft in sessionStorage
  useEffect(() => {
    if (!test || !attemptUid || submittedRef.current) return;
    try {
      const draft: SavedDraft = { attemptUid, answers, marked, visited, currentIndex, endsAt, startedAt };
      window.sessionStorage.setItem(storageKey, JSON.stringify(draft));
    } catch {
      // Ignore storage quota issues
    }
  }, [test, attemptUid, answers, marked, visited, currentIndex, endsAt, startedAt, storageKey]);

  const submitTest = useCallback(async () => {
    if (!test || !attemptUid || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);

    const timeTakenSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/tests/${encodeURIComponent(test.slug)}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ attemptUid, answers, timeTakenSeconds }),
      });
      const data = (await res.json()) as {
        result?: {
          attemptUid: string;
          testTitle: string;
          examSlug: string;
          score: number;
          maxMarks: number;
          correctCount: number;
          incorrectCount: number;
          unansweredCount: number;
          accuracy: number;
          timeTakenSeconds: number;
        };
        error?: string;
      };
      if (!res.ok || !data.result) {
        submittedRef.current = false;
        throw new Error(data.error || "Could not submit your test.");
      }

      try {
        window.sessionStorage.removeItem(storageKey);
      } catch {
        // Ignore
      }

      // Sync summary to Firestore if student is signed in
      if (user) {
        try {
          await addDoc(collection(db, "users", user.uid, "attempts"), {
            ownerId: user.uid,
            testId: String(test.id),
            testTitle: data.result.testTitle.slice(0, 200),
            examSlug: data.result.examSlug.slice(0, 80),
            score: data.result.score,
            maxMarks: data.result.maxMarks,
            correctCount: data.result.correctCount,
            incorrectCount: data.result.incorrectCount,
            unansweredCount: data.result.unansweredCount,
            accuracy: data.result.accuracy,
            timeTakenSeconds: data.result.timeTakenSeconds,
            attemptType: "mock",
            createdAt: serverTimestamp(),
          });
        } catch {
          // SQLite server attempt is already safely persisted
        }
      }

      router.push(`/test/${encodeURIComponent(test.slug)}/result?attempt=${encodeURIComponent(data.result.attemptUid)}`);
    } catch (err) {
      setSubmitting(false);
      pushToast(err instanceof Error ? err.message : "Submission failed. Please retry.", "error");
    }
  }, [test, attemptUid, startedAt, getIdToken, answers, storageKey, user, router, pushToast]);

  // Countdown timer with automatic submission on expiry
  useEffect(() => {
    if (!test || submitting || loading) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        pushToast("Time expired. Submitting your test automatically.", "info");
        void submitTest();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [test, endsAt, submitting, loading, submitTest, pushToast]);

  const counts = useMemo(() => {
    let answered = 0;
    let markedCount = 0;
    for (const q of questions) {
      if (answers[String(q.id)] !== undefined && answers[String(q.id)] !== null) answered += 1;
      if (marked.includes(q.index)) markedCount += 1;
    }
    return { answered, marked: markedCount, unanswered: Math.max(0, questions.length - answered) };
  }, [questions, answers, marked]);

  function goTo(index: number) {
    if (index < 0 || index >= questions.length) return;
    setCurrentIndex(index);
    setVisited((prev) => (prev.includes(index) ? prev : [...prev, index]));
  }

  function selectOption(questionId: number, optionIndex: number) {
    setAnswers((prev) => ({ ...prev, [String(questionId)]: optionIndex }));
  }

  function clearResponse(questionId: number) {
    setAnswers((prev) => ({ ...prev, [String(questionId)]: null }));
  }

  function toggleMark(index: number) {
    setMarked((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]));
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen may be restricted in iframe sandboxes
    }
  }

  if (loading) {
    return (
      <div className="wrap py-12">
        <Skeleton className="h-12 w-80" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (loadError || !test || questions.length === 0) {
    return (
      <div className="wrap py-12">
        <ErrorState message={loadError || "This test has no questions available."} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const selected = answers[String(currentQ.id)] ?? null;
  const isMarked = marked.includes(currentQ.index);
  const timerUrgent = secondsLeft <= 120;

  return (
    <div className="min-h-screen bg-slate-50 pb-10 dark:bg-slate-950">
      {/* Compact exam header */}
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base dark:text-white">{test.title}</h1>
            <p className="text-xs text-slate-500">
              {test.examShortName} · +{test.positiveMarks} / -{test.negativeMarks}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-bold tabular-nums ${
                timerUrgent
                  ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
                  : "border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              {formatTimer(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label="Toggle fullscreen"
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-indigo-400 sm:inline-flex dark:border-slate-700 dark:text-slate-300"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => setConfirmOpen(true)}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Test"}
            </button>
          </div>
        </div>
      </div>

      <div className="wrap mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-start">
        {/* Question area */}
        <div className={`${cardClass} p-5 sm:p-8`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Question <span className="tabular-nums">{currentIndex + 1}</span> of{" "}
              <span className="tabular-nums">{questions.length}</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentQ.subject} · +{currentQ.marks} / -{currentQ.negative_marks}
            </p>
          </div>

          <h2 className="mt-5 text-base font-medium leading-relaxed text-slate-900 sm:text-lg dark:text-white">
            {currentQ.question}
          </h2>

          <fieldset className="mt-6 space-y-3">
            <legend className="sr-only">Answer choices</legend>
            {currentQ.options.map((option, optIdx) => {
              const checked = selected === optIdx;
              const letter = String.fromCharCode(65 + optIdx);
              return (
                <label
                  key={optIdx}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${
                    checked
                      ? "border-indigo-600 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-white"
                      : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${currentQ.id}`}
                    checked={checked}
                    onChange={() => selectOption(currentQ.id, optIdx)}
                    className="mt-0.5 h-4 w-4 accent-indigo-700"
                  />
                  <span className="font-semibold">{letter}.</span>
                  <span className="flex-1 leading-relaxed">{option}</span>
                </label>
              );
            })}
          </fieldset>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  toggleMark(currentQ.index);
                  if (currentIndex < questions.length - 1) goTo(currentIndex + 1);
                }}
                className={btnSecondary}
              >
                <Flag className="h-4 w-4 text-amber-600" aria-hidden="true" />
                {isMarked ? "Unmark Review" : "Mark for Review"}
              </button>
              <button
                type="button"
                onClick={() => clearResponse(currentQ.id)}
                disabled={selected === null}
                className={btnSecondary}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goTo(currentIndex - 1)}
                className={btnSecondary}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              {currentIndex < questions.length - 1 ? (
                <button type="button" onClick={() => goTo(currentIndex + 1)} className={btnPrimary}>
                  Save & Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={() => setConfirmOpen(true)} className={btnPrimary}>
                  Finish & Submit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question palette */}
        <aside className={`${cardClass} p-5`}>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Question Palette</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-teal-600" aria-hidden="true" /> Answered ({counts.answered})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-amber-500" aria-hidden="true" /> Marked ({counts.marked})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-slate-200 dark:bg-slate-700" aria-hidden="true" /> Unanswered ({counts.unanswered})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-indigo-600" aria-hidden="true" /> Current
            </span>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((q) => {
              const isAns = answers[String(q.id)] !== undefined && answers[String(q.id)] !== null;
              const isRev = marked.includes(q.index);
              const isCurr = q.index === currentIndex;
              const wasSeen = visited.includes(q.index);

              let cls = "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400";
              if (isRev) cls = "border-amber-500 bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200";
              else if (isAns) cls = "border-teal-600 bg-teal-600 text-white";
              else if (wasSeen) cls = "border-slate-300 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white";

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goTo(q.index)}
                  aria-label={`Question ${q.index + 1}`}
                  className={`h-10 rounded-lg border text-xs font-semibold tabular-nums transition ${cls} ${
                    isCurr ? "ring-2 ring-indigo-600 ring-offset-1 dark:ring-offset-slate-900" : ""
                  }`}
                >
                  {q.index + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={submitting}
            className="mt-6 w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            Submit Test
          </button>
        </aside>
      </div>

      <Modal open={confirmOpen} title="Submit mock test?" onClose={() => setConfirmOpen(false)}>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Review your attempt summary before final server-side scoring:
        </p>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <dt className="text-xs text-slate-500">Answered</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-teal-700 dark:text-teal-400">{counts.answered}</dd>
          </div>
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <dt className="text-xs text-slate-500">Marked</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-amber-600">{counts.marked}</dd>
          </div>
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <dt className="text-xs text-slate-500">Unanswered</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-slate-700 dark:text-slate-300">
              {counts.unanswered}
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setConfirmOpen(false)} className={btnSecondary}>
            Continue Test
          </button>
          <button type="button" disabled={submitting} onClick={() => void submitTest()} className={btnPrimary}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Confirm Submit
          </button>
        </div>
      </Modal>
    </div>
  );
}
