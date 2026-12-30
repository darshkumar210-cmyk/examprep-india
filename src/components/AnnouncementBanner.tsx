"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Megaphone, X } from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  body: string | null;
  link_url: string | null;
  link_label: string | null;
}

const DISMISS_KEY = "ep-dismissed-announcements";

export function AnnouncementBanner() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(DISMISS_KEY);
      if (saved) setDismissed(JSON.parse(saved) as string[]);
    } catch {
      // Ignore storage errors.
    }
    fetch("/api/announcements", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { announcements: [] }))
      .then((data: { announcements?: Announcement[] }) => setItems(data.announcements ?? []))
      .catch(() => setItems([]));
  }, []);

  function dismiss(id: string) {
    const next = [...dismissed, id];
    setDismissed(next);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  }

  const visible = items.filter((item) => !dismissed.includes(item.id));
  if (visible.length === 0) return null;

  return (
    <div className="space-y-2">
      {visible.map((item) => (
        <div
          key={item.id}
          role="status"
          className="flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-100"
        >
          <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{item.title}</p>
            {item.body && <p className="mt-0.5 leading-relaxed text-indigo-900/90 dark:text-indigo-200/90">{item.body}</p>}
            {item.link_url && (
              <Link
                href={item.link_url}
                className="mt-1 inline-block text-xs font-semibold underline underline-offset-2"
              >
                {item.link_label || "Read more"}
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label="Dismiss announcement"
            className="rounded p-0.5 text-indigo-600 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
