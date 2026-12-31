"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { ErrorState, Skeleton, useToast } from "@/components/ui/Primitives";
import type { UnifiedQuestion } from "@/lib/mock-engine";
import { badgeClass, btnPrimary, btnSecondary, cardClass, inputClass, labelClass } from "@/lib/ui";

export default function AdminQuestionsPage() {
  const { getIdToken } = useAuth();
  const { pushToast } = useToast();

  const [items, setItems] = useState<UnifiedQuestion[]>([]);
  const [total, setTotal] = useState(0);
  const [exams, setExams] = useState<Array<{ slug: string; name: string }>>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Single question form
  const [examSlug, setExamSlug] = useState("ssc-cgl");
  const [subject, setSubject] = useState("Quantitative Aptitude");
  const [difficulty, setDifficulty] = useState("Moderate");
  const [question, setQuestion] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [saving, setSaving] = useState(false);

  // Bulk JSON import
  const [bulkJson, setBulkJson] = useState("");
  // CSV import
  const [csvText, setCsvText] = useState("");
  const [importing, setImporting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const [qRes, ovRes] = await Promise.all([
        fetch(`/api/admin/questions?q=${encodeURIComponent(search)}`, { headers, cache: "no-store" }),
        fetch("/api/admin/overview", { headers, cache: "no-store" }),
      ]);
      const qJson = (await qRes.json()) as { items?: UnifiedQuestion[]; total?: number; error?: string };
      const ovJson = (await ovRes.json()) as { exams?: Array<{ slug: string; name: string }> };
      if (!qRes.ok) throw new Error(qJson.error || "Failed to load questions.");
      setItems(qJson.items ?? []);
      setTotal(qJson.total ?? 0);
      if (ovJson.exams) setExams(ovJson.exams);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load questions.");
    } finally {
      setLoading(false);
    }
  }, [getIdToken, search]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleAddQuestion(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const token = await getIdToken();
      const options = [optA, optB, optC, optD].map((o) => o.trim()).filter(Boolean);
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          examSlug,
          subject,
          difficulty,
          question,
          options,
          correctAnswer,
          explanation,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) throw new Error(json.error || "Could not create question.");
      pushToast("Custom question added to the bank.", "success");
      setQuestion("");
      setOptA("");
      setOptB("");
      setOptC("");
      setOptD("");
      setExplanation("");
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleCsvImport() {
    if (!csvText.trim()) return;
    setImporting(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ csv: csvText }),
      });
      const json = (await res.json()) as { created?: number; errors?: string[]; error?: string };
      if (!res.ok) throw new Error(json.error || "CSV import failed.");
      pushToast(`Imported ${json.created ?? 0} question(s) from CSV.` + (json.errors?.length ? ` ${json.errors.length} row(s) skipped.` : ""), json.errors?.length ? "info" : "info");
      if (json.errors?.length) window.alert(json.errors.join("\n"));
      setCsvText("");
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "CSV import failed.", "error");
    } finally {
      setImporting(false);
    }
  }

  async function handleBulkImport() {
    setImporting(true);
    try {
      const parsed: unknown = JSON.parse(bulkJson);
      if (!Array.isArray(parsed)) throw new Error("Paste a valid JSON array of questions.");
      const token = await getIdToken();
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ questions: parsed }),
      });
      const json = (await res.json()) as { created?: number; errors?: string[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Import failed.");
      pushToast(`Imported ${json.created ?? 0} questions.`, "success");
      setBulkJson("");
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Invalid JSON payload.", "error");
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(rawId: string | number) {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/questions?id=${encodeURIComponent(String(rawId))}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Delete failed.");
      pushToast("Custom question deleted.", "info");
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={(e) => void handleAddQuestion(e)} className={`${cardClass} space-y-4 p-5`}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Add Custom Question</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="aq-exam" className={labelClass}>Exam</label>
            <select id="aq-exam" value={examSlug} onChange={(e) => setExamSlug(e.target.value)} className={inputClass}>
              {exams.map((ex) => (
                <option key={ex.slug} value={ex.slug}>{ex.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="aq-subj" className={labelClass}>Subject</label>
            <input id="aq-subj" value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="aq-diff" className={labelClass}>Difficulty</label>
            <select id="aq-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={inputClass}>
              <option>Easy</option>
              <option>Moderate</option>
              <option>Hard</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="aq-text" className={labelClass}>Question Text</label>
          <textarea id="aq-text" rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} className={inputClass} required />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input placeholder="Option A" value={optA} onChange={(e) => setOptA(e.target.value)} className={inputClass} required />
          <input placeholder="Option B" value={optB} onChange={(e) => setOptB(e.target.value)} className={inputClass} required />
          <input placeholder="Option C" value={optC} onChange={(e) => setOptC(e.target.value)} className={inputClass} />
          <input placeholder="Option D" value={optD} onChange={(e) => setOptD(e.target.value)} className={inputClass} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="aq-ans" className={labelClass}>Correct Option</label>
            <select id="aq-ans" value={correctAnswer} onChange={(e) => setCorrectAnswer(Number(e.target.value))} className={inputClass}>
              <option value={0}>Option A</option>
              <option value={1}>Option B</option>
              <option value={2}>Option C</option>
              <option value={3}>Option D</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="aq-exp" className={labelClass}>Explanation</label>
            <input id="aq-exp" value={explanation} onChange={(e) => setExplanation(e.target.value)} className={inputClass} required />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            Save Question
          </button>
        </div>
      </form>

      <div className={`${cardClass} space-y-3 p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Bulk JSON Import</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Paste a JSON array of objects with examSlug, subject, question, options (array), correctAnswer (0-3), and explanation.
        </p>
        <textarea
          rows={4}
          value={bulkJson}
          onChange={(e) => setBulkJson(e.target.value)}
          placeholder='[{"examSlug":"ssc-cgl","subject":"Quant","question":"What is 25% of 200?","options":["40","50","60","75"],"correctAnswer":1,"explanation":"25% of 200 = 200/4 = 50."}]'
          className={`${inputClass} font-mono text-xs`}
        />
        <div className="flex justify-end">
          <button type="button" disabled={importing || !bulkJson.trim()} onClick={() => void handleBulkImport()} className={btnSecondary}>
            {importing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
            Import JSON
          </button>
        </div>

        <h3 className="mt-8 text-base font-bold text-slate-900 dark:text-white">Bulk CSV Import</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Header: examSlug,subject,chapter,topic,difficulty,question,optionA,optionB,optionC,optionD,correctAnswer,explanation
          (optional: marks, negativeMarks, year). correctAnswer is 0-3 or A-D. Up to 100 rows.
        </p>
        <textarea
          rows={7}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="examSlug,subject,question,optionA,optionB,optionC,optionD,correctAnswer,explanation"
          className={`${inputClass} mt-2 font-mono text-xs`}
        />
        <button
          type="button"
          disabled={importing || !csvText.trim()}
          onClick={() => void handleCsvImport()}
          className={`${btnSecondary} mt-2`}
        >
          {importing ? "Importing..." : "Import CSV"}
        </button>
      </div>

      <div className={`${cardClass} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Question Bank ({total})</h3>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter questions..."
            className={`${inputClass} max-w-xs`}
          />
        </div>

        {loading ? (
          <Skeleton className="mt-4 h-48" />
        ) : error ? (
          <div className="mt-4"><ErrorState message={error} onRetry={() => void loadData()} /></div>
        ) : (
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`${badgeClass} ${item.origin === "custom" ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>
                      {item.origin}
                    </span>
                    <span className="font-medium text-slate-600 dark:text-slate-400">{item.examName}</span>
                    <span className="text-slate-400">{item.subject}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-900 dark:text-white">{item.question}</p>
                </div>
                {item.origin === "custom" && (
                  <button
                    type="button"
                    aria-label="Delete custom question"
                    onClick={() => void handleDelete(item.rawId)}
                    className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
