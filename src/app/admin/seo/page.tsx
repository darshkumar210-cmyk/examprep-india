"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/SupabaseProvider";
import { useToast } from "@/components/ui/Primitives";
import { ErrorState, Skeleton } from "@/components/ui/Primitives";
import { btnPrimary, btnSecondary, cardClass, inputClass, labelClass } from "@/lib/ui";

interface SeoPageRow {
  path: string;
  name: string;
  defaultTitle: string;
  defaultDescription: string;
  title: string;
  description: string;
  effectiveTitle: string;
  effectiveDescription: string;
  overridden: boolean;
  updatedAt: string | null;
  flags: string[];
}

interface SeoResponse {
  pages?: SeoPageRow[];
  summary?: {
    examPages: number;
    flaggedExamPages: number;
    seededArticles: number;
    cmsArticles: number;
    cmsPublished: number;
    cmsDrafts: number;
  };
  integrations?: {
    googleVerification: boolean;
    googleVerificationValue: string;
    analyticsConfigured: boolean;
    adsConfigured: boolean;
    groqConfigured: boolean;
    groqModel: string;
    supabaseConfigured: boolean;
  };
  error?: string;
}

export default function AdminSeoPage() {
  const { getIdToken } = useAuth();
  const { pushToast } = useToast();
  const [data, setData] = useState<SeoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { title: string; description: string }>>({});
  const [savingPath, setSavingPath] = useState<string | null>(null);

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [getIdToken]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/seo", { headers: await authHeaders(), cache: "no-store" });
      const json = (await res.json()) as SeoResponse;
      if (!res.ok) throw new Error(json.error || "Failed to load SEO data.");
      setData(json);
      const next: Record<string, { title: string; description: string }> = {};
      for (const page of json.pages ?? []) {
        next[page.path] = { title: page.title, description: page.description };
      }
      setDrafts(next);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load SEO data.");
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveOverride(path: string) {
    const draft = drafts[path];
    if (!draft) return;
    setSavingPath(path);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ path, title: draft.title, description: draft.description }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not save override.");
      pushToast("SEO settings saved. Live pages refresh within about one hour.", "info");
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not save override.", "error");
    } finally {
      setSavingPath(null);
    }
  }

  async function resetOverride(path: string) {
    setSavingPath(path);
    try {
      const res = await fetch(`/api/admin/seo?path=${encodeURIComponent(path)}`, {
        method: "DELETE",
        headers: await authHeaders(),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not reset override.");
      pushToast("Override removed. Default metadata will be used.", "info");
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not reset override.", "error");
    } finally {
      setSavingPath(null);
    }
  }

  if (loading) return <Skeleton className="h-64" />;
  if (error) return <ErrorState message={error} />;
  if (!data?.pages || !data.summary || !data.integrations) return <ErrorState message="No SEO data available." />;

  const { pages, summary, integrations } = data;

  return (
    <div className="space-y-6">
      <div className={`${cardClass} p-5`}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">SEO Manager</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Review metadata health, edit exam page SEO titles and descriptions, manage blog articles in the{" "}
          <Link href="/admin/articles" className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
            Blog CMS
          </Link>
          , and check sitemap output at{" "}
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
          >
            /sitemap.xml
          </a>
          .
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Exam pages</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{summary.examPages}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Metadata length flags</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {summary.flaggedExamPages}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Editorial + CMS articles</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {summary.seededArticles} + {summary.cmsArticles}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">CMS drafts / published</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {summary.cmsDrafts} / {summary.cmsPublished}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            Google verification meta: added
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Analytics (GA4): {integrations.analyticsConfigured ? "connected" : "not set"}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            AdSense slots: {integrations.adsConfigured ? "configured" : "disabled"}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Groq AI: {integrations.groqConfigured ? `ready (${integrations.groqModel})` : "GROQ_API_KEY not set"}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Supabase: {integrations.supabaseConfigured ? "connected" : "not configured"}
          </span>
        </div>
      </div>

      <div className={`${cardClass} p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Exam page metadata</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Leave a field empty to use the built-in default. Changes apply after the hourly page refresh.
        </p>
        <div className="mt-4 space-y-4">
          {pages.map((page) => {
            const draft = drafts[page.path] ?? { title: page.title, description: page.description };
            const busy = savingPath === page.path;
            return (
              <div key={page.path} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{page.name}</p>
                    <Link
                      href={page.path}
                      className="text-xs text-indigo-700 hover:underline dark:text-indigo-300"
                    >
                      {page.path}
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {page.overridden && (
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        Custom SEO
                      </span>
                    )}
                    {page.flags.map((flag) => (
                      <span
                        key={flag}
                        className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  <div>
                    <label htmlFor={`title-${page.path}`} className={labelClass}>
                      SEO title ({draft.title ? draft.title.length : page.effectiveTitle.length}/70)
                    </label>
                    <input
                      id={`title-${page.path}`}
                      value={draft.title}
                      maxLength={70}
                      onChange={(e) =>
                        setDrafts({ ...drafts, [page.path]: { ...draft, title: e.target.value } })
                      }
                      placeholder={page.defaultTitle}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`desc-${page.path}`} className={labelClass}>
                      Meta description ({draft.description ? draft.description.length : page.effectiveDescription.length}/160)
                    </label>
                    <input
                      id={`desc-${page.path}`}
                      value={draft.description}
                      maxLength={160}
                      onChange={(e) =>
                        setDrafts({ ...drafts, [page.path]: { ...draft, description: e.target.value } })
                      }
                      placeholder={page.defaultDescription}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void saveOverride(page.path)}
                    className={`${btnPrimary} px-3 py-1.5 text-xs`}
                  >
                    {busy ? "Saving..." : "Save SEO"}
                  </button>
                  {page.overridden && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void resetOverride(page.path)}
                      className={`${btnSecondary} px-3 py-1.5 text-xs`}
                    >
                      Reset to default
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
