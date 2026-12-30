"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { ErrorState, Skeleton } from "@/components/ui/Primitives";
import { badgeClass, cardClass } from "@/lib/ui";

interface ExamRow {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  category: string;
  difficulty: string;
  nextExamDate: string | null;
}

export default function AdminExamsPage() {
  const { getIdToken } = useAuth();
  const [exams, setExams] = useState<ExamRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const token = await getIdToken();
        const res = await fetch("/api/admin/overview", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: "no-store",
        });
        const json = (await res.json()) as { exams?: ExamRow[]; error?: string };
        if (!res.ok) throw new Error(json.error || "Failed to load exams.");
        setExams(json.exams ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load exams.");
      } finally {
        setLoading(false);
      }
    })();
  }, [getIdToken]);

  if (loading) return <Skeleton className="h-64" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className={`${cardClass} p-5`}>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">Exam Catalog ({exams.length})</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Inspect every exam hub, syllabus, mock test route, and practice bank. Always verify dates against official notifications.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
            <tr>
              <th className="py-2 pr-4">Exam</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Difficulty</th>
              <th className="py-2 pr-4">Cycle Label</th>
              <th className="py-2">Links</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {exams.map((exam) => (
              <tr key={exam.id}>
                <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">{exam.name}</td>
                <td className="py-3 pr-4">
                  <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                    {exam.category}
                  </span>
                </td>
                <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{exam.difficulty}</td>
                <td className="py-3 pr-4 text-xs text-slate-500">{exam.nextExamDate || "Check official site"}</td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    <Link href={`/exams/${exam.slug}`} className="inline-flex items-center gap-1 hover:underline">
                      Hub <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                    <Link href={`/exams/${exam.slug}/practice`} className="hover:underline">
                      Practice
                    </Link>
                    <Link href={`/exams/${exam.slug}/mock-tests`} className="hover:underline">
                      Mocks
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
