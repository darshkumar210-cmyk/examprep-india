import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { FirebaseAuthCard } from "@/components/FirebaseAuthCard";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Sign In",
    description: "Sign in to ExamPrep India to access your student dashboard, bookmarks, test history, and study planner.",
    path: "/login",
    noIndex: true,
  }),
};

export default function LoginPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Sign In" }]}
        eyebrow="Student Account"
        title="Sign in to ExamPrep India"
        description="Sync your bookmarked questions, mock test history, analytics, and study planner securely across devices."
      />
      <section className="py-10">
        <div className="wrap">
          <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className={`${cardClass} p-6 sm:p-8`}>
              <FirebaseAuthCard mode="login" />
            </div>
            <aside className="space-y-4">
              <div className={`${cardClass} p-5`}>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Included with your account</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>Synced bookmarks and revision lists</li>
                  <li>Mock test score & accuracy tracking</li>
                  <li>Personal daily study planner</li>
                  <li>Target exam countdowns</li>
                </ul>
              </div>
              <div className={`${cardClass} p-5`}>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                  Privacy & security
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Authentication is managed by Firebase Auth. ExamPrep India never stores passwords manually. Read our{" "}
                  <Link href="/privacy-policy" className="font-medium text-indigo-700 underline dark:text-indigo-300">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
