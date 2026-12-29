"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, ShieldCheck, Sparkles } from "lucide-react";
import { ACCOUNT_EVENT, getSession, type Account } from "@/lib/account";
import { AuthForm } from "./AuthForm";

/**
 * Shown on the first visit when no account exists in this browser.
 * It appears after hydration, so search engines still read the full page.
 */
export function AccountGate() {
  const [hydrated, setHydrated] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);

  useEffect(() => {
    const sync = () => {
      setAccount(getSession());
      setHydrated(true);
    };
    sync();
    window.addEventListener(ACCOUNT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ACCOUNT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const open = hydrated && !account;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-950/60 px-4 py-8 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-gate-title"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl sm:p-8 dark:border-white/10 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/25">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Welcome to ExamPrep India
            </p>
            <h2 id="account-gate-title" className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Create your free account
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Enter your name, email and a password to start. Your saved articles, saved questions and quiz scores stay with
          your account on this device.
        </p>

        <div className="mt-5">
          <AuthForm defaultMode="signup" />
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-500 dark:border-white/[0.07] dark:bg-slate-950/50 dark:text-slate-400">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
          <span>
            Free forever. No payment details. Read our{" "}
            <Link href="/privacy-policy" className="font-semibold text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300">
              Privacy Policy
            </Link>
            .
          </span>
        </div>
      </div>
    </div>
  );
}
