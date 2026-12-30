"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

function CallbackInner() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function finish() {
      if (!isSupabaseConfigured) {
        if (active) setError("Supabase is not configured.");
        return;
      }
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      const tokenHash = url.searchParams.get("token_hash");
      const type = url.searchParams.get("type");
      const errorDescription = url.searchParams.get("error_description");
      const rawNext = url.searchParams.get("next");
      const nextPath =
        rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : null;

      if (errorDescription) {
        if (active) setError(errorDescription);
        return;
      }

      try {
        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) throw exchangeError;
        } else if (tokenHash && type) {
          const { error: otpError } = await supabase.auth.verifyOtp({
            type: type as "signup" | "magiclink" | "recovery" | "invite" | "email_change" | "email",
            token_hash: tokenHash,
          });
          if (otpError) throw otpError;
        }
        const { data } = await supabase.auth.getSession();
        if (!data.session) throw new Error("Sign-in link is invalid or expired. Please try again.");
        const destination = type === "recovery" ? "/reset-password" : (nextPath ?? "/dashboard");
        window.history.replaceState({}, "", "/auth/callback");
        router.replace(destination);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not finish sign-in.");
      }
    }
    void finish();
    return () => {
      active = false;
    };
  }, [router]);

  if (error) {
    return (
      <div className="wrap max-w-lg py-16">
        <div className={`${cardClass} p-8 text-center`}>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Sign-in could not be completed</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className={btnPrimary}>
              Back to Sign In
            </Link>
            <Link href="/" className={btnSecondary}>
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap max-w-lg py-24 text-center">
      <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
      <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Finishing sign-in...</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="wrap max-w-lg py-24 text-center text-sm text-slate-500">Loading...</div>}>
      <CallbackInner />
    </Suspense>
  );
}
