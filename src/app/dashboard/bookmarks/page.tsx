"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, deleteDoc, doc, getDocs, limit, query, where } from "firebase/firestore";
import { Trash2 } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { EmptyState, Skeleton, useToast } from "@/components/ui/Primitives";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestore-errors";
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
    const q = query(
      collection(db, "users", uid, "bookmarks"),
      where("ownerId", "==", uid),
      limit(100),
    );
    getDocs(q)
      .then((snap) =>
        setItems(
          snap.docs
            .map((d) => ({
              id: d.id,
              itemType: String(d.data().itemType || "question"),
              itemId: String(d.data().itemId || ""),
              title: String(d.data().title || "Saved item"),
              examSlug: typeof d.data().examSlug === "string" ? d.data().examSlug : undefined,
              subject: typeof d.data().subject === "string" ? d.data().subject : undefined,
              href: typeof d.data().href === "string" ? d.data().href : undefined,
              createdAtMs: typeof d.data().createdAt?.toMillis === "function" ? d.data().createdAt.toMillis() : 0,
            }))
            .sort((a, b) => b.createdAtMs - a.createdAtMs),
        ),
      )
      .catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/bookmarks`))
      .finally(() => setLoading(false));
  }, [authReady, uid]);

  async function remove(id: string) {
    if (!uid) return;
    try {
      await deleteDoc(doc(db, "users", uid, "bookmarks", id));
      setItems((prev) => prev.filter((item) => item.id !== id));
      pushToast("Bookmark removed.", "success");
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}/bookmarks/${id}`);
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
