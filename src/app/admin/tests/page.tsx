"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Plus } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { ErrorState, Skeleton, useToast } from "@/components/ui/Primitives";
import { btnPrimary, cardClass, inputClass, labelClass } from "@/lib/ui";

interface MockPaperSummary {
  id: number;
  slug: string;
  title: string;
  examSlug: string;
  examShortName: string;
  durationMinutes: number;
  totalQuestions: number;
  positiveMarks: number;
  negativeMarks: number;
  difficulty: string;
}

export default function AdminTestsPage() {
  const { getIdToken } = useAuth();
  const { pushToast } = useToast();
  const [papers, setPapers] = useState<MockPaperSummary[]>([]);
  const [exams, setExams] = useState<Array<{ slug: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [examSlug, setExamSlug] = useState("ssc-cgl");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [questionCount, setQuestionCount] = useState(10);
  const [positiveMarks, setPositiveMarks] = useState(2);
  const [negativeMarks, setNegativeMarks] = useState(0.5);
  const [difficulty, setDifficulty] = useState("Moderate");
  const [creating, setCreating] = useState(false);

  const loadTests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/overview", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      const json = (await res.json()) as {
        mockPapers?: MockPaperSummary[];
        exams?: Array<{ slug: string; name: string }>;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Failed to load mock tests.");
      setPapers(json.mockPapers ?? []);
      setExams(json.exams ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load tests.");
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    void loadTests();
  }, [loadTests]);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setCreating(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/tests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          examSlug,
          title,
          description,
          durationMinutes,
          questionCount,
          positiveMarks,
          negativeMarks,
          difficulty,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to create mock test.");
      pushToast("New mock test paper generated.", "success");
      setTitle("");
      setDescription("");
      await loadTests();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Creation failed.", "error");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={(e) => void handleCreate(e)} className={`${cardClass} space-y-4 p-5`}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Create Mock Test Paper</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="mt-exam" className={labelClass}>Exam</label>
            <select id="mt-exam" value={examSlug} onChange={(e) => setExamSlug(e.target.value)} className={inputClass}>
              {exams.map((ex) => (
                <option key={ex.slug} value={ex.slug}>{ex.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mt-title" className={labelClass}>Test Title</label>
            <input id="mt-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., SSC CGL Quant Sprint" className={inputClass} required />
          </div>
        </div>
        <div>
          <label htmlFor="mt-desc" className={labelClass}>Description</label>
          <input id="mt-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description for students" className={inputClass} />
        </div>
        <div className="grid gap-4 sm:grid-cols-5">
          <div>
            <label htmlFor="mt-q" className={labelClass}>Questions</label>
            <input id="mt-q" type="number" min={5} max={50} value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="mt-dur" className={labelClass}>Minutes</label>
            <input id="mt-dur" type="number" min={5} max={180} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="mt-pos" className={labelClass}>+Marks</label>
            <input id="mt-pos" type="number" step="0.5" min={0.5} value={positiveMarks} onChange={(e) => setPositiveMarks(Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="mt-neg" className={labelClass}>-Marks</label>
            <input id="mt-neg" type="number" step="0.25" min={0} value={negativeMarks} onChange={(e) => setNegativeMarks(Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="mt-diff" className={labelClass}>Difficulty</label>
            <select id="mt-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={inputClass}>
              <option>Easy</option>
              <option>Moderate</option>
              <option>Hard</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={creating} className={btnPrimary}>
            {creating ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            Generate Mock Test
          </button>
        </div>
      </form>

      <div className={`${cardClass} p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Mock Papers ({papers.length})</h3>
        {loading ? (
          <Skeleton className="mt-4 h-48" />
        ) : error ? (
          <div className="mt-4"><ErrorState message={error} onRetry={() => void loadTests()} /></div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Exam</th>
                  <th className="py-2 pr-4">Qs / Min</th>
                  <th className="py-2 pr-4">Marking</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {papers.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">{p.title}</td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">{p.examShortName}</td>
                    <td className="py-2.5 pr-4 tabular-nums">{p.totalQuestions} Qs / {p.durationMinutes}m</td>
                    <td className="py-2.5 pr-4 tabular-nums">+{p.positiveMarks} / -{p.negativeMarks}</td>
                    <td className="py-2.5">
                      <Link href={`/test/${p.slug}/instructions`} className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
                        Preview
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
