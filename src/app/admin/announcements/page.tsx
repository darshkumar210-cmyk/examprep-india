"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/SupabaseProvider";
import { ErrorState, Skeleton, useToast } from "@/components/ui/Primitives";
import { btnPrimary, btnSecondary, cardClass, inputClass, labelClass } from "@/lib/ui";

interface AdminAnnouncement {
  id: string;
  title: string;
  body: string | null;
  link_url: string | null;
  link_label: string | null;
  active: boolean;
  created_at: string;
}

export default function AdminAnnouncementsPage() {
  const { getIdToken } = useAuth();
  const { pushToast } = useToast();
  const [items, setItems] = useState<AdminAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkLabel, setLinkLabel] = useState("");

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [getIdToken]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/announcements", { headers: await authHeaders(), cache: "no-store" });
      const json = (await res.json()) as { announcements?: AdminAnnouncement[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to load announcements.");
      setItems(json.announcements ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load announcements.");
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ title, body, linkUrl, linkLabel }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not create announcement.");
      pushToast("Announcement published on the home page.", "info");
      setTitle("");
      setBody("");
      setLinkUrl("");
      setLinkLabel("");
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not create announcement.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item: AdminAnnouncement) {
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ id: item.id, active: !item.active }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not update announcement.");
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not update announcement.", "error");
    }
  }

  async function remove(item: AdminAnnouncement) {
    if (!window.confirm(`Delete announcement "${item.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/announcements?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
        headers: await authHeaders(),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not delete announcement.");
      pushToast("Announcement deleted.", "info");
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not delete announcement.", "error");
    }
  }

  if (loading) return <Skeleton className="h-64" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <form onSubmit={(e) => void handleCreate(e)} className={`${cardClass} space-y-4 p-5`}>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Announcements</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Active announcements appear at the top of the home page. Do not use them for unverified exam dates or
            official claims. Keep messages short and factual.
          </p>
        </div>
        <div>
          <label htmlFor="ann-title" className={labelClass}>Title</label>
          <input
            id="ann-title"
            required
            minLength={3}
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            placeholder="e.g., New SSC CGL mock tests are now available"
          />
        </div>
        <div>
          <label htmlFor="ann-body" className={labelClass}>Message (optional, max 500)</label>
          <textarea
            id="ann-body"
            rows={3}
            maxLength={500}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ann-link" className={labelClass}>Link (optional)</label>
            <input
              id="ann-link"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className={inputClass}
              placeholder="/mock-tests?exam=ssc-cgl"
            />
          </div>
          <div>
            <label htmlFor="ann-label" className={labelClass}>Link label (optional)</label>
            <input
              id="ann-label"
              maxLength={40}
              value={linkLabel}
              onChange={(e) => setLinkLabel(e.target.value)}
              className={inputClass}
              placeholder="Open mock tests"
            />
          </div>
        </div>
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? "Publishing..." : "Publish announcement"}
        </button>
      </form>

      <div className={`${cardClass} p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">All announcements ({items.length})</h3>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No announcements yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {items.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                        item.active
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {item.active ? "Active" : "Hidden"}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                  {item.body && (
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{item.body}</p>
                  )}
                  {item.link_url && (
                    <p className="mt-1 text-xs text-indigo-700 dark:text-indigo-300">
                      {item.link_url} · {item.link_label || "Read more"}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => void toggle(item)} className={btnSecondary}>
                    {item.active ? "Hide" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(item)}
                    className={`${btnSecondary} !text-rose-600 dark:!text-rose-400`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
