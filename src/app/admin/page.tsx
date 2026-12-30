"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Eye, RefreshCw } from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { ErrorState, Skeleton, useToast } from "@/components/ui/Primitives";
import { badgeClass, btnSecondary, cardClass } from "@/lib/ui";

interface AdminOverviewData {
  adminEmail: string;
  analytics: {
    counts: Record<string, number>;
    recentAttempts: Array<{
      attempt_uid: string;
      score: number;
      max_marks: number;
      accuracy: number;
      submitted_at: string;
      test_title: string;
      exam_short_name: string;
    }>;
    openReports: Array<{
      id: number;
      question_type: string;
      question_id: string;
      exam_slug: string | null;
      reason: string;
      details: string | null;
      reporter_email: string | null;
      status: string;
      created_at: string;
    }>;
    contacts: Array<{
      id: number;
      name: string;
      email: string;
      message: string;
      created_at: string;
    }>;
  };
}

export default function AdminOverviewPage() {
  const { getIdToken } = useAuth();
  const { pushToast } = useToast();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/overview", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      const json = (await res.json()) as AdminOverviewData & { error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to load admin overview.");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load overview.");
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  async function updateReport(id: number, status: "open" | "reviewed" | "resolved") {
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Could not update report status.");
      pushToast(`Report marked as ${status}.`, "success");
      await loadOverview();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Update failed.", "error");
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !data) {
    return <ErrorState message={error || "Overview unavailable."} onRetry={() => void loadOverview()} />;
  }

  const c = data.analytics.counts;
  const stats = [
    { label: "Exams", value: c.exams ?? 0 },
    { label: "Practice Qs", value: (c.practiceQuestions ?? 0) + (c.customQuestions ?? 0) },
    { label: "Mock Papers", value: c.mockPapers ?? 0 },
    { label: "Mock Attempts", value: c.mockAttempts ?? 0 },
    { label: "Open Reports", value: c.openReports ?? 0 },
    { label: "Contact Msgs", value: c.contactMessages ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Platform Overview</h2>
        <button type="button" onClick={() => void loadOverview()} className={btnSecondary}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className={`${cardClass} p-5`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
            <p className="mt-1.5 text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className={`${cardClass} p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Question Reports Triage</h3>
        {data.analytics.openReports.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No question reports submitted yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {data.analytics.openReports.map((rep) => (
              <div key={rep.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`${badgeClass} ${
                        rep.status === "resolved"
                          ? "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                          : rep.status === "reviewed"
                            ? "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            : "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                      }`}
                    >
                      {rep.status}
                    </span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">{rep.reason}</span>
                    <span className="text-xs text-slate-500">{rep.question_id}</span>
                  </div>
                  {rep.details && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{rep.details}</p>}
                  <p className="mt-1 text-xs text-slate-400">
                    {rep.exam_slug || "general"} · {new Date(rep.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {rep.status !== "reviewed" && (
                    <button
                      type="button"
                      onClick={() => void updateReport(rep.id, "reviewed")}
                      className={`${btnSecondary} px-3 py-1.5 text-xs`}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Mark Reviewed
                    </button>
                  )}
                  {rep.status !== "resolved" && (
                    <button
                      type="button"
                      onClick={() => void updateReport(rep.id, "resolved")}
                      className={`${btnSecondary} px-3 py-1.5 text-xs`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={`${cardClass} p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Mock Test Attempts</h3>
        {data.analytics.recentAttempts.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No completed mock test attempts recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Test</th>
                  <th className="py-2 pr-4">Exam</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Accuracy</th>
                  <th className="py-2">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.analytics.recentAttempts.map((a) => (
                  <tr key={a.attempt_uid}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">{a.test_title}</td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">{a.exam_short_name}</td>
                    <td className="py-2.5 pr-4 tabular-nums">
                      {a.score} / {a.max_marks}
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums">{a.accuracy}%</td>
                    <td className="py-2.5 text-xs text-slate-500">
                      {new Date(a.submitted_at).toLocaleString()}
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
