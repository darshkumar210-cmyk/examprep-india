"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Loader2, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { EmptyState, Skeleton, useToast } from "@/components/ui/Primitives";
import { supabase } from "@/lib/supabase";
import { btnPrimary, cardClass, inputClass, labelClass } from "@/lib/ui";

interface StudyTask {
  id: string;
  title: string;
  subject?: string;
  targetDate?: string;
  durationMinutes?: number;
  completed: boolean;
  createdAtMs?: number;
}

export default function StudyPlannerPage() {
  const { user, authReady } = useAuth();
  const { pushToast } = useToast();
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [saving, setSaving] = useState(false);
  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    let active = true;
    supabase
      .from("study_plans")
      .select("id, title, subject, target_date, duration_minutes, completed, created_at")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (!active) return;
        setTasks(
          (data ?? []).map((row) => ({
            id: String(row.id),
            title: String(row.title || ""),
            subject: row.subject || undefined,
            targetDate: row.target_date || undefined,
            durationMinutes: typeof row.duration_minutes === "number" ? row.duration_minutes : undefined,
            completed: Boolean(row.completed),
            createdAtMs: row.created_at ? new Date(row.created_at).getTime() : 0,
          })),
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, uid]);

  async function addTask(event: React.FormEvent) {
    event.preventDefault();
    if (!uid || title.trim().length < 2) return;
    setSaving(true);
    try {
      const payload = {
        user_id: uid,
        title: title.trim().slice(0, 180),
        completed: false,
        duration_minutes: Math.max(5, Math.min(600, Number(durationMinutes) || 45)),
        subject: subject.trim() ? subject.trim().slice(0, 80) : null,
        target_date: targetDate ? targetDate.slice(0, 20) : null,
      };
      const { data, error } = await supabase.from("study_plans").insert(payload).select("id").single();
      if (error) throw error;
      setTasks((prev) => [
        {
          id: String(data.id),
          title: payload.title,
          subject: payload.subject ?? undefined,
          targetDate: payload.target_date ?? undefined,
          durationMinutes: payload.duration_minutes,
          completed: false,
          createdAtMs: Date.now(),
        },
        ...prev,
      ]);
      setTitle("");
      setSubject("");
      setTargetDate("");
      pushToast("Study goal added.", "success");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not add goal.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task: StudyTask) {
    if (!uid) return;
    const { error } = await supabase
      .from("study_plans")
      .update({ completed: !task.completed, updated_at: new Date().toISOString() })
      .eq("id", task.id);
    if (!error) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    }
  }

  async function removeTask(id: string) {
    if (!uid) return;
    const { error } = await supabase.from("study_plans").delete().eq("id", id);
    if (!error) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      pushToast("Task removed.", "success");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Study Planner</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Add daily goals, track revision blocks, and check off completed sessions.
        </p>
      </div>

      <form onSubmit={(e) => void addTask(e)} className={`${cardClass} grid gap-4 p-5 sm:grid-cols-12 sm:items-end`}>
        <div className="sm:col-span-5">
          <label htmlFor="task-title" className={labelClass}>
            Study goal
          </label>
          <input
            id="task-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Revise Percentages and solve 20 MCQs"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="task-subject" className={labelClass}>
            Subject
          </label>
          <input
            id="task-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Quant"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="task-date" className={labelClass}>
            Target date
          </label>
          <input
            id="task-date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-1">
          <label htmlFor="task-mins" className={labelClass}>
            Mins
          </label>
          <input
            id="task-mins"
            type="number"
            min={5}
            max={600}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={saving} className={`${btnPrimary} w-full`}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add Goal
          </button>
        </div>
      </form>

      {loading ? (
        <Skeleton className="h-32" />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No study goals yet"
          description="Create your first daily goal above to keep your preparation structured."
        />
      ) : (
        <div className="space-y-2.5">
          {tasks.map((task) => (
            <div key={task.id} className={`${cardClass} flex items-center justify-between gap-3 p-4`}>
              <button
                type="button"
                onClick={() => void toggleTask(task)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                {task.completed ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600" aria-hidden="true" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-medium ${
                      task.completed ? "text-slate-400 line-through" : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {[task.subject, task.durationMinutes ? `${task.durationMinutes} min` : null, task.targetDate]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => void removeTask(task.id)}
                aria-label="Delete study goal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
