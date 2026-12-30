"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { useToast } from "@/components/ui/Primitives";
import { examData } from "@/lib/data/exams";
import { btnPrimary, cardClass } from "@/lib/ui";

export default function MyExamsPage() {
  const { profile, updateStudentProfile } = useAuth();
  const { pushToast } = useToast();
  const [selected, setSelected] = useState<string[]>(profile?.selectedExams ?? []);
  const [saving, setSaving] = useState(false);

  function toggle(slug: string) {
    setSelected((prev) => {
      if (prev.includes(slug)) return prev.filter((item) => item !== slug);
      if (prev.length >= 10) {
        pushToast("You can select up to 10 exams.", "error");
        return prev;
      }
      return [...prev, slug];
    });
  }

  async function save() {
    setSaving(true);
    try {
      await updateStudentProfile({ selectedExams: selected });
      pushToast("Target exams updated.", "success");
    } catch {
      pushToast("Could not update exams. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Exams</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select up to 10 examinations to pin on your dashboard.
          </p>
        </div>
        <button type="button" onClick={() => void save()} disabled={saving} className={btnPrimary}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Save Selection ({selected.length})
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {examData.map((exam) => {
          const active = selected.includes(exam.slug);
          return (
            <div
              key={exam.slug}
              className={`${cardClass} flex flex-col justify-between p-4 transition ${
                active ? "border-indigo-500 ring-1 ring-indigo-500" : ""
              }`}
            >
              <div>
                <p className="text-xs text-slate-500">{exam.category}</p>
                <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">{exam.name}</h2>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggle(exam.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-indigo-700 text-white"
                      : "border border-slate-300 text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:text-slate-200"
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  {active ? "Selected" : "Select"}
                </button>
                <Link
                  href={`/exams/${exam.slug}`}
                  className="text-xs font-medium text-indigo-700 hover:underline dark:text-indigo-300"
                >
                  Open Hub
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
