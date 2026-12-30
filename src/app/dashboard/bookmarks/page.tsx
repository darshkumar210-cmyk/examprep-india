"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { EmptyState, Skeleton, useToast } from "@/components/ui/Primitives";
import { supabase } from "@/lib/supabase";
import { btnSecondary, cardClass } from "@/lib/ui";

interface BookmarkDoc {
  id: string;
  itemType: string;
  itemId: string;
  title: string;
  examSlug?: string;
  subject?: string;
  href?: string;
  createdAtMs: number;
}

export default function DashboardBookmarksPage() {
  const { user, authReady } = useAuth();
  const { pushToast } = useToast();
  const [items, setItems] = useState<BookmarkDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    let active = true;
    supabase
      .from("bookmarks")
      .select("id, item_type, item_id, title, exam_slug, subject, href, created_at")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (!active) return;
        setItems(
          (data ?? []).map((row) => ({
            id: String(row.id),
            itemType: String(row.item_type || "question"),
            itemId: String(row.item_id || ""),
            title: String(row.title || "Saved item"),
            examSlug: row.exam_slug || undefined,
            subject: row.subject || undefined,
            href: row.href || undefined,
            createdAtMs: row.created_at ? new Date(row.created_at).getTime() : 0,
          })),
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, uid]);

  async function remove(id: string) {
    if (!uid) return;
    try {
      const { error } = await supabase.from("bookmarks").delete().eq("id", id);
      if (error) throw error;
      setItems((prev) => prev.filter((item) => item.id !== id));
      pushToast("Bookmark removed.", "success");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not remove bookmark.", "error");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Bookmarks</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Saved practice questions, PYQs, and preparation guides synced to your account.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No bookmarks yet"
          description="Bookmark tricky questions while practising so you can revise them quickly before exam day."
          action={
            <Link href="/practice" className={btnSecondary}>
              Browse Practice Questions
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className={`${cardClass} flex items-start justify-between gap-4 p-4`}>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  <span className="capitalize">{item.itemType}</span>
                  {item.subject ? ` · ${item.subject}` : ""}
                </p>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="mt-1 block text-sm font-semibold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-300"
                  >
                    {item.title}
                  </Link>
                ) : (
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => void remove(item.id)}
                aria-label="Remove bookmark"
                className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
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
