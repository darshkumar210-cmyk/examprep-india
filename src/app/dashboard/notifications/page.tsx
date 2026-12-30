"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, doc, getDocs, limit, query, updateDoc, where } from "firebase/firestore";
import { Check } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestore-errors";
import { cardClass } from "@/lib/ui";

interface NotificationDoc {
  id: string;
  title: string;
  message: string;
  href?: string;
  read: boolean;
  createdAtMs: number;
}

export default function DashboardNotificationsPage() {
  const { user, authReady } = useAuth();
  const [items, setItems] = useState<NotificationDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    const q = query(
      collection(db, "users", uid, "notifications"),
      where("ownerId", "==", uid),
      limit(30),
    );
    getDocs(q)
      .then((snap) =>
        setItems(
          snap.docs
            .map((d) => ({
              id: d.id,
              title: String(d.data().title || "Update"),
              message: String(d.data().message || ""),
              href: typeof d.data().href === "string" ? d.data().href : undefined,
              read: Boolean(d.data().read),
              createdAtMs: typeof d.data().createdAt?.toMillis === "function" ? d.data().createdAt.toMillis() : 0,
            }))
            .sort((a, b) => b.createdAtMs - a.createdAtMs),
        ),
      )
      .catch((err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/notifications`))
      .finally(() => setLoading(false));
  }, [authReady, uid]);

  async function markRead(id: string) {
    if (!uid) return;
    try {
      await updateDoc(doc(db, "users", uid, "notifications", id), { read: true });
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/notifications/${id}`);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Updates related to your account, study goals, and exam workspace.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-32" />
      ) : items.length === 0 ? (
        <EmptyState
          title="You are all caught up"
          description="New updates related to your ExamPrep India account will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className={`${cardClass} flex items-start justify-between gap-4 p-4 ${
                item.read ? "opacity-75" : "border-indigo-300 dark:border-indigo-800"
              }`}
            >
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{item.message}</p>
                {item.href && (
                  <Link
                    href={item.href}
                    className="mt-2 inline-block text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
                  >
                    Open
                  </Link>
                )}
              </div>
              {!item.read && (
                <button
                  type="button"
                  onClick={() => void markRead(item.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:text-slate-200"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
