"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  FileQuestion,
  FileText,
  Globe,
  LayoutDashboard,
  ListChecks,
  Lock,
  Megaphone,
  Newspaper,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { Skeleton } from "@/components/ui/Primitives";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/exams", label: "Exams", icon: BookOpen },
  { href: "/admin/questions", label: "Questions", icon: FileQuestion },
  { href: "/admin/tests", label: "Mock Tests", icon: ListChecks },
  { href: "/admin/articles", label: "Blog CMS", icon: Newspaper },
  { href: "/admin/seo", label: "SEO Manager", icon: Globe },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/content", label: "Content & Inbox", icon: FileText },
  { href: "/admin/users", label: "Users & Roles", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, authReady, isAdmin } = useAuth();

  if (!authReady) {
    return (
      <div className="wrap py-12">
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="wrap py-16">
        <div className={`${cardClass} mx-auto max-w-md p-8 text-center`}>
          <Lock className="mx-auto h-10 w-10 text-indigo-700 dark:text-indigo-400" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Admin Sign-In Required</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Sign in with a verified administrator account to access the ExamPrep India management console.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className={btnPrimary}>
              Sign In
            </Link>
            <Link href="/" className={btnSecondary}>
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="wrap py-16">
        <div className={`${cardClass} mx-auto max-w-md p-8 text-center`}>
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Your account ({user.email}) does not have verified administrator privileges. All admin endpoints also enforce server-side verification.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/dashboard" className={btnPrimary}>
              Go to Student Dashboard
            </Link>
            <Link href="/" className={btnSecondary}>
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap py-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            Admin Console
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            ExamPrep India Management
          </h1>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Verified admin: <strong className="text-slate-800 dark:text-slate-200">{user.email}</strong>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin navigation"
            className={`${cardClass} flex gap-1 overflow-x-auto p-2 lg:flex-col`}
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
                      : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
