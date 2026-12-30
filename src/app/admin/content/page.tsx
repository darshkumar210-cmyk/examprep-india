"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/FirebaseProvider";
import { ErrorState, Skeleton } from "@/components/ui/Primitives";
import { cardClass } from "@/lib/ui";

interface ContactMsg {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export default function AdminContentPage() {
  const { getIdToken } = useAuth();
  const [contacts, setContacts] = useState<ContactMsg[]>([]);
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
        const json = (await res.json()) as {
          analytics?: { contacts?: ContactMsg[] };
          error?: string;
        };
        if (!res.ok) throw new Error(json.error || "Failed to load inbox.");
        setContacts(json.analytics?.contacts ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load content inbox.");
      } finally {
        setLoading(false);
      }
    })();
  }, [getIdToken]);

  if (loading) return <Skeleton className="h-64" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div className={`${cardClass} p-5`}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Editorial Content Links</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
          <Link href="/blog" className="hover:underline">Preparation Blog</Link>
          <Link href="/faq" className="hover:underline">FAQ Page</Link>
          <Link href="/previous-year-papers" className="hover:underline">Previous Year Papers</Link>
          <Link href="/practice" className="hover:underline">Practice Bank</Link>
        </div>
      </div>

      <div className={`${cardClass} p-5`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Contact Submissions ({contacts.length})
        </h3>
        {contacts.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No contact submissions received yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {contacts.map((msg) => (
              <div key={msg.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {msg.name} <span className="font-normal text-slate-500">({msg.email})</span>
                  </p>
                  <span className="text-xs text-slate-400">
                    {new Date(msg.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
