"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, GraduationCap, LogOut, Menu, User, X } from "lucide-react";
import { ACCOUNT_EVENT, getInitials, getSession, signOut, type Account } from "@/lib/account";
import { btnPrimary } from "@/lib/ui";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";

const primaryNav = [
  { href: "/exams", label: "Exams" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/pyqs", label: "PYQs" },
  { href: "/books", label: "Books" },
  { href: "/mock-tests", label: "Mock Tests" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/blog", label: "Blog" },
];

const mobileNav = [
  { href: "/exams", label: "Exams Hub" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/study-plan", label: "Study Plan" },
  { href: "/pyqs", label: "Previous Year Questions" },
  { href: "/books", label: "Book List" },
  { href: "/mock-tests", label: "Mock Tests" },
  { href: "/cutoffs", label: "Results & Cutoffs" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/compare", label: "Compare Exams" },
  { href: "/blog", label: "Blog" },
  { href: "/bookmarks", label: "Saved Library" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderClient() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const sync = () => setAccount(getSession());
    sync();
    window.addEventListener(ACCOUNT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ACCOUNT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70 dark:border-white/[0.06] dark:bg-[#070b16]/80 dark:supports-[backdrop-filter]:bg-[#070b16]/70">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="ExamPrep India home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/25">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white">
              ExamPrep <span className="text-gradient">India</span>
            </span>
            <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.13em] text-slate-500 sm:block dark:text-slate-400">
              One site. Every exam. Free.
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
          {primaryNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <SearchBox />
          </div>
          <ThemeToggle />
          {account ? (
            <div className="flex items-center gap-1.5">
              <span
                title={`${account.name} · ${account.email}`}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-1.5 pl-1.5 pr-2.5 text-sm font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200"
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-[11px] font-bold text-white">
                  {getInitials(account.name)}
                </span>
                <span className="hidden max-w-24 truncate lg:inline">{account.name.split(" ")[0]}</span>
              </span>
              <button
                type="button"
                onClick={() => signOut()}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              aria-label="Create account or sign in"
              title="Create account or sign in"
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-sm font-semibold transition ${
                isActive(pathname, "/login")
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-700"
              }`}
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">Sign in</span>
            </Link>
          )}
          <Link
            href="/bookmarks"
            aria-label="Saved library"
            title="Saved library"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
              isActive(pathname, "/bookmarks")
                ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-700"
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          </Link>
          <span className="hidden md:block">
            <Link href="/quizzes" className={`${btnPrimary} px-3.5 py-2`}>
              Start free quiz
            </Link>
          </span>

          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-indigo-300 xl:hidden dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-700"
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
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200/70 bg-white xl:hidden dark:border-white/[0.06] dark:bg-[#070b16]"
        >
          <div className="wrap space-y-4 py-4">
            <div className="lg:hidden">
              <SearchBox fullWidth onNavigate={() => setMobileOpen(false)} />
            </div>

            <nav aria-label="Mobile navigation" className="grid gap-0.5 sm:grid-cols-2">
              {mobileNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.05]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <Link href="/quizzes" className={`${btnPrimary} w-full`}>
              Start a free quiz
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
