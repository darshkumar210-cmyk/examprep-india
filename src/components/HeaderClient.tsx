"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, Shield, X } from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { getInitials } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

const topNav = [
  { href: "/exams", label: "Exams" },
  { href: "/mock-tests", label: "Mock Tests" },
  { href: "/practice", label: "Practice" },
  { href: "/previous-year-papers", label: "PYQs" },
  { href: "/ai-study-assistant", label: "AI Assistant" },
];

const drawerNav = [
  { href: "/exams", label: "All Exams" },
  { href: "/mock-tests", label: "Mock Tests" },
  { href: "/practice", label: "Chapter Practice" },
  { href: "/daily-practice", label: "Daily Practice" },
  { href: "/previous-year-papers", label: "Previous Year Papers" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/study-plan", label: "Study Plans" },
  { href: "/cutoffs", label: "Results & Cutoffs" },
  { href: "/books", label: "Recommended Books" },
  { href: "/quizzes", label: "Subject Quizzes" },
  { href: "/ai-study-assistant", label: "AI Study Assistant" },
  { href: "/compare", label: "Compare Exams" },
  { href: "/blog", label: "Preparation Blog" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderClient() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile, isAdmin, logout } = useAuth();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const hideShell = pathname.startsWith("/test/") && pathname.includes("/attempt");
  if (hideShell) return null;

  const displayName = profile?.displayName || user?.displayName || user?.email?.split("@")[0] || "Student";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="wrap flex h-16 items-center justify-between gap-8">
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-slate-900 dark:text-white"
        >
          ExamPrep <span className="text-indigo-700 dark:text-indigo-400">India</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {topNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 whitespace-nowrap text-sm font-medium underline-offset-8 transition-colors hover:underline ${
                  active
                    ? "text-indigo-700 underline decoration-indigo-600 dark:text-indigo-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/dashboard"
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-700"
              >
                <span className="grid h-6 w-6 place-items-center rounded-md bg-indigo-700 text-[11px] font-bold text-white">
                  {getInitials(displayName)}
                </span>
                <span>Dashboard</span>
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  aria-label="Admin Console"
                  title="Admin Console"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-amber-300 bg-amber-50 text-amber-800 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                >
                  <Shield className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-indigo-700 px-4 text-sm font-semibold text-white transition hover:bg-indigo-800 sm:inline-flex"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-indigo-300 md:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="wrap space-y-4 py-4">
            <nav aria-label="Mobile navigation" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {drawerNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              {user ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Student Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                    >
                      <Shield className="h-4 w-4" aria-hidden="true" />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-100"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-lg bg-indigo-700 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
