"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Check,
  ClipboardCheck,
  Copy,
  GraduationCap,
  HelpCircle,
  Layers,
  ListChecks,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import { useToast } from "@/components/ui/Primitives";
import { badgeClass, btnPrimary, btnSecondary, cardClass, inputClass, labelClass } from "@/lib/ui";

type AssistantMode =
  | "doubt"
  | "quiz"
  | "notes"
  | "flashcards"
  | "planner"
  | "explainer"
  | "feedback"
  | "revision"
  | "exam-prep";

interface GeneratedQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface HistoryEntry {
  id: string;
  mode: AssistantMode;
  title: string;
  exam: string;
  subject: string;
  language: "en" | "hi";
  prompt: string;
  content?: string;
  questions?: GeneratedQuestion[];
  createdAt: string;
}

const MODE_OPTIONS: Array<{
  id: AssistantMode;
  label: string;
  desc: string;
  placeholder: string;
  icon: typeof Sparkles;
}> = [
  {
    id: "doubt",
    label: "Doubt Solver",
    desc: "Step-by-step solutions for tricky concepts or problems.",
    placeholder: "e.g., How do I solve successive percentage discount problems quickly in SSC CGL?",
    icon: HelpCircle,
  },
  {
    id: "quiz",
    label: "Quiz & Question Generator",
    desc: "Create custom practice MCQs with verified explanations.",
    placeholder: "Optional chapter focus (e.g., Percentages, Newton's Laws, Indian Polity)",
    icon: ListChecks,
  },
  {
    id: "notes",
    label: "Revision Notes",
    desc: "Concise formula sheets, key facts, and common exam traps.",
    placeholder: "e.g., Fundamental Rights (Articles 12–35) for UPSC Prelims",
    icon: BookOpen,
  },
  {
    id: "flashcards",
    label: "Flashcards",
    desc: "6 rapid Q/A active-recall cards for revision.",
    placeholder: "e.g., Organic Chemistry named reactions for JEE Main",
    icon: Layers,
  },
  {
    id: "planner",
    label: "Study Planner",
    desc: "Realistic weekly study schedule with revision slots.",
    placeholder: "e.g., I can study 3 hours daily on weekdays and 6 hours on weekends for IBPS PO.",
    icon: CalendarRange,
  },
  {
    id: "explainer",
    label: "Concept Explainer",
    desc: "Fundamentals to exam-level application with worked example.",
    placeholder: "e.g., Explain fiscal deficit vs revenue deficit with a simple example.",
    icon: MessageSquareText,
  },
  {
    id: "feedback",
    label: "Answer Feedback",
    desc: "Constructive evaluation for descriptive or mains answers.",
    placeholder: "Paste your written answer draft here for structure and accuracy feedback...",
    icon: ClipboardCheck,
  },
  {
    id: "revision",
    label: "Revision Assistant",
    desc: "A short day-by-day revision plan with high-yield points and a self-test.",
    placeholder: "e.g., Revise Indian Polity in 3 days for UPSC Prelims",
    icon: RefreshCw,
  },
  {
    id: "exam-prep",
    label: "Exam Prep Assistant",
    desc: "A stage-by-stage preparation plan for your target exam.",
    placeholder: "e.g., Make a 6-month SSC CGL plan for a working student with 3 study hours daily",
    icon: GraduationCap,
  },
];

const STORAGE_KEY = "examprep_ai_history_v1";

export function AiAssistantClient({ exams }: { exams: Array<{ slug: string; name: string }> }) {
  const { pushToast } = useToast();

  const [mode, setMode] = useState<AssistantMode>("doubt");
  const [exam, setExam] = useState(exams[0]?.name || "SSC CGL");
  const [subject, setSubject] = useState("Quantitative Aptitude");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [prompt, setPrompt] = useState("");

  // Quiz-specific fields
  const [chapter, setChapter] = useState("Percentages");
  const [difficulty, setDifficulty] = useState<"Easy" | "Moderate" | "Hard">("Moderate");
  const [questionCount, setQuestionCount] = useState(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeEntry, setActiveEntry] = useState<HistoryEntry | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Interactive quiz answers for current active quiz
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyOutput() {
    if (!activeEntry) return;
    let text = activeEntry.content ?? "";
    if (activeEntry.mode === "quiz" && activeEntry.questions) {
      text = activeEntry.questions
        .map((q, idx) => {
          const options = q.options.map((opt, optIdx) => `${String.fromCharCode(65 + optIdx)}. ${opt}`).join("\n");
          return `Q${idx + 1}. ${q.question}\n${options}\nAnswer: ${String.fromCharCode(65 + q.correctAnswer)}\nExplanation: ${q.explanation}`;
        })
        .join("\n\n");
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      pushToast("AI answer copied.", "info");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast("Could not copy. Select the text and copy it manually.", "error");
    }
  }

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as HistoryEntry[];
        if (Array.isArray(parsed)) setHistory(parsed.slice(0, 12));
      }
    } catch {
      // Ignore invalid localStorage payload
    }
  }, []);

  function saveHistory(next: HistoryEntry[]) {
    const trimmed = next.slice(0, 12);
    setHistory(trimmed);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Storage quota ignored
    }
  }

  function clearHistory() {
    setHistory([]);
    setActiveEntry(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    pushToast("Local AI history cleared.", "info");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setQuizAnswers({});
    setQuizSubmitted(false);

    if (mode !== "quiz" && prompt.trim().length < 4) {
      setError("Please enter at least 4 characters describing your question or topic.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "quiz") {
        const res = await fetch("/api/ai/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            exam,
            subject,
            chapter: chapter.trim() || prompt.trim() || "Core Concepts",
            difficulty,
            count: questionCount,
            language,
          }),
        });
        const data = (await res.json()) as {
          label?: string;
          questions?: GeneratedQuestion[];
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || "Failed to generate practice quiz.");
        const entry: HistoryEntry = {
          id: `${Date.now()}`,
          mode: "quiz",
          title: `${subject} — ${chapter || "Custom"} Quiz`,
          exam,
          subject,
          language,
          prompt: `${questionCount} ${difficulty} MCQs on ${chapter}`,
          questions: data.questions ?? [],
          createdAt: new Date().toISOString(),
        };
        setActiveEntry(entry);
        saveHistory([entry, ...history]);
      } else {
        const res = await fetch("/api/ai/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            prompt: prompt.trim(),
            exam,
            subject,
            language,
          }),
        });
        const data = (await res.json()) as {
          title?: string;
          content?: string;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || "Failed to generate response.");
        const entry: HistoryEntry = {
          id: `${Date.now()}`,
          mode,
          title: data.title || MODE_OPTIONS.find((m) => m.id === mode)?.label || "AI Study Guidance",
          exam,
          subject,
          language,
          prompt: prompt.trim(),
          content: data.content || "",
          createdAt: new Date().toISOString(),
        };
        setActiveEntry(entry);
        saveHistory([entry, ...history]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to contact AI Study Assistant.");
    } finally {
      setLoading(false);
    }
  }

  const activeModeMeta = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  const quizCorrect =
    activeEntry?.questions?.reduce(
      (sum, q, idx) => sum + (quizAnswers[idx] === q.correctAnswer ? 1 : 0),
      0,
    ) ?? 0;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left controls */}
      <div className="space-y-4 lg:col-span-4">
        <div className={`${cardClass} p-4`}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Choose Study Tool
          </p>
          <div className="space-y-1.5">
            {MODE_OPTIONS.map((item) => {
              const Icon = item.icon;
              const selected = item.id === mode;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    setError(null);
                  }}
                  className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                    selected
                      ? "bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200"
                      : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${selected ? "text-indigo-700 dark:text-indigo-300" : "text-slate-400"}`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* History */}
        <div className={`${cardClass} p-4`}>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Recent Sessions (Local)
            </p>
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your recent AI study outputs will appear here in this browser.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {history.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveEntry(item);
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                      activeEntry?.id === item.id
                        ? "border-indigo-500 bg-indigo-50/70 dark:border-indigo-600 dark:bg-indigo-950/40"
                        : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                    }`}
                  >
                    <p className="truncate font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="mt-0.5 truncate text-slate-500 dark:text-slate-400">{item.prompt}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Right workspace */}
      <div className="space-y-6 lg:col-span-8">
        <form onSubmit={(e) => void handleSubmit(e)} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{activeModeMeta.label}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{activeModeMeta.desc}</p>
            </div>
            <span className={`${badgeClass} bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300`}>
              AI Study Guidance
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ai-exam" className={labelClass}>
                Target Exam
              </label>
              <select
                id="ai-exam"
                value={exam}
                onChange={(e) => setExam(e.target.value)}
                className={inputClass}
              >
                {exams.map((item) => (
                  <option key={item.slug} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ai-subject" className={labelClass}>
                Subject
              </label>
              <input
                id="ai-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Polity, Physics"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ai-lang" className={labelClass}>
                Language
              </label>
              <select
                id="ai-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value === "hi" ? "hi" : "en")}
                className={inputClass}
              >
                <option value="en">English</option>
                <option value="hi">Hindi (हिन्दी)</option>
              </select>
            </div>
          </div>

          {mode === "quiz" ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label htmlFor="ai-chapter" className={labelClass}>
                  Chapter / Topic
                </label>
                <input
                  id="ai-chapter"
                  type="text"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="e.g., Percentages"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ai-diff" className={labelClass}>
                  Difficulty
                </label>
                <select
                  id="ai-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as "Easy" | "Moderate" | "Hard")}
                  className={inputClass}
                >
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label htmlFor="ai-count" className={labelClass}>
                  Questions
                </label>
                <select
                  id="ai-count"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className={inputClass}
                >
                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>
                  <option value={8}>8 Questions</option>
                  <option value={10}>10 Questions</option>
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="ai-prompt" className={labelClass}>
                Your Question or Topic
              </label>
              <textarea
                id="ai-prompt"
                rows={4}
                maxLength={2500}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={activeModeMeta.placeholder}
                className={inputClass}
              />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <div className="space-y-1">
                <p>{error}</p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              AI outputs are study aids, not official exam notifications or answer keys.
            </p>
            <button type="submit" disabled={loading} className={btnPrimary}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {mode === "quiz" ? "Generate Practice Quiz" : "Generate Guidance"}
                </>
              )}
            </button>
          </div>
        </form>

        {/* Active Output */}
        {activeEntry && (
          <div className={`${cardClass} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`${badgeClass} bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300`}>
                    AI-Generated Study Guidance — Not Official Exam Data
                  </span>
                  <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                    {activeEntry.exam}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{activeEntry.title}</h3>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {new Date(activeEntry.createdAt).toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => void copyOutput()}
                  className={`${btnSecondary} px-2.5 py-1.5 text-xs`}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copied ? "Copied" : "Copy answer"}
                </button>
              </div>
            </div>

            {activeEntry.mode === "quiz" && activeEntry.questions ? (
              <div className="mt-5 space-y-5">
                {quizSubmitted && (
                  <div className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm font-semibold text-teal-950 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-100">
                    Score: {quizCorrect} / {activeEntry.questions.length} (
                    {Math.round((quizCorrect / Math.max(1, activeEntry.questions.length)) * 100)}%)
                  </div>
                )}

                {activeEntry.questions.map((q, idx) => {
                  const picked = quizAnswers[idx];
                  const isRight = quizSubmitted && picked === q.correctAnswer;
                  const isWrong = quizSubmitted && picked !== undefined && picked !== q.correctAnswer;
                  return (
                    <div key={idx} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Q{idx + 1}. {q.question}
                      </p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const isPicked = picked === optIdx;
                          const optRight = quizSubmitted && optIdx === q.correctAnswer;
                          const optWrong = quizSubmitted && isPicked && optIdx !== q.correctAnswer;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => setQuizAnswers((prev) => ({ ...prev, [idx]: optIdx }))}
                              className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                                optRight
                                  ? "border-teal-600 bg-teal-50 text-teal-950 dark:border-teal-700 dark:bg-teal-950/40 dark:text-teal-100"
                                  : optWrong
                                    ? "border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100"
                                    : isPicked
                                      ? "border-indigo-600 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-100"
                                      : "border-slate-200 bg-white text-slate-800 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                              }`}
                            >
                              <span className="mr-1.5 font-semibold">{String.fromCharCode(65 + optIdx)}.</span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                          <span className="mb-1 inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                            {isRight ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                                Correct
                              </>
                            ) : isWrong ? (
                              <>
                                <XCircle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                                Incorrect (Answer: {String.fromCharCode(65 + q.correctAnswer)})
                              </>
                            ) : (
                              <>Answer: {String.fromCharCode(65 + q.correctAnswer)}</>
                            )}
                          </span>
                          <p>{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex justify-end gap-2">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      onClick={() => setQuizSubmitted(true)}
                      disabled={Object.keys(quizAnswers).length === 0}
                      className={btnPrimary}
                    >
                      Check Answers
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className={btnSecondary}
                    >
                      Retry Quiz
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {activeEntry.content}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
