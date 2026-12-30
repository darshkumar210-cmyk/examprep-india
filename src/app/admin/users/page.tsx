"use client";

import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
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
              For privacy and security, student accounts are stored directly in Firebase Authentication and per-user Firestore subcollections without exposing password hashes or bulk email lists inside the browser.
            </p>
          </div>
        </div>
        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">Current Verified Admin Session</p>
          <p className="mt-1">Email: {user?.email}</p>
          <p>UID: <span className="font-mono text-xs">{user?.uid}</span></p>
        </div>
      </div>

      <div className={`${cardClass} p-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">How to Grant Additional Admin Roles</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>Open your Firebase Console &rarr; Authentication to inspect or verify user accounts.</li>
          <li>In Cloud Firestore, create a document in <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">admins/&#123;uid&#125;</code> with fields matching your deployed security rules.</li>
          <li>Server-side API routes verify Firebase ID tokens against Google Identity Toolkit before allowing writes to questions, mock tests, or reports.</li>
          <li>Review <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">firestore.rules</code> carefully before launching to a broad public audience.</li>
        </ol>
      </div>
    </div>
  );
}
