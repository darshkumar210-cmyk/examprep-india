"use client";

import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { cardClass } from "@/lib/ui";

export default function AdminUsersPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className={`${cardClass} p-6`}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 text-teal-600" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Users &amp; Role Management</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Student accounts are stored in Supabase Authentication and the profiles table. Row level security keeps
              every student&apos;s dashboard data private to that student.
            </p>
          </div>
        </div>
        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">Current Verified Admin Session</p>
          <p className="mt-1">Email: {user?.email}</p>
          <p>
            User ID: <span className="font-mono text-xs">{user?.uid}</span>
          </p>
        </div>
      </div>

      <div className={`${cardClass} p-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">How admin access works</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>
            Admin emails are listed in the <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">admin_emails</code>{" "}
            table in Supabase. New signups with those emails become admins automatically.
          </li>
          <li>
            The server also accepts emails listed in the <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">ADMIN_EMAILS</code>{" "}
            environment variable (comma separated).
          </li>
          <li>
            You can add another admin by inserting their email into{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">admin_emails</code> and setting{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">profiles.role = &apos;admin&apos;</code> for their account.
          </li>
          <li>Server API routes verify the Supabase access token and email on every admin request.</li>
        </ol>
      </div>
    </div>
  );
}
