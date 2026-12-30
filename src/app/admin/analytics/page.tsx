"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/FirebaseProvider";
import { ErrorState, Skeleton } from "@/components/ui/Primitives";
import { cardClass } from "@/lib/ui";

interface AnalyticsData {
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
}

export default function AdminAnalyticsPage() {
  const { getIdToken } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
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
        const json = (await res.json()) as { analytics?: AnalyticsData; error?: string };
        if (!res.ok) throw new Error(json.error || "Failed to load analytics.");
        setData(json.analytics ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load analytics.");
      } finally {
        setLoading(false);
      }
    })();
  }, [getIdToken]);

  if (loading) return <Skeleton className="h-64" />;
  if (error || !data) return <ErrorState message={error || "Analytics unavailable."} />;

  const entries = [
    { label: "Total Exams", value: data.counts.exams ?? 0 },
    { label: "Editorial Articles", value: data.counts.articles ?? 0 },
    { label: "PYQ Records", value: data.counts.pyqs ?? 0 },
    { label: "Built-in Practice Questions", value: data.counts.practiceQuestions ?? 0 },
    { label: "Custom Admin Questions", value: data.counts.customQuestions ?? 0 },
    { label: "Mock Test Papers", value: data.counts.mockPapers ?? 0 },
    { label: "Submitted Mock Attempts", value: data.counts.mockAttempts ?? 0 },
    { label: "Open Question Reports", value: data.counts.openReports ?? 0 },
    { label: "Newsletter Subscribers", value: data.counts.newsletterSubscribers ?? 0 },
    { label: "Contact Messages", value: data.counts.contactMessages ?? 0 },
  ];

  const avgAccuracy =
    data.recentAttempts.length > 0
      ? Math.round(
          data.recentAttempts.reduce((sum, a) => sum + Number(a.accuracy || 0), 0) /
            data.recentAttempts.length,
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className={`${cardClass} p-5`}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Platform Content &amp; Usage Counts</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Real counts read directly from the server database.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <div key={entry.label} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{entry.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {entry.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className={`${cardClass} p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Mock Accuracy Snapshot</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Average accuracy across last {data.recentAttempts.length} submitted attempt(s):{" "}
          <strong className="tabular-nums text-slate-900 dark:text-white">{avgAccuracy}%</strong>
        </p>
      </div>
    </div>
  );
}
