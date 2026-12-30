"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { btnPrimary, inputClass, labelClass } from "@/lib/ui";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!isSupabaseConfigured) {
      setError("Supabase is not configured yet.");
      return;
    }
    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (resetError) {
        const message = resetError.message.toLowerCase();
        if (message.includes("rate limit") || message.includes("too many")) {
          throw new Error("Too many reset emails requested. Please wait a few minutes and try again.");
        }
        if (message.includes("invalid email") || message.includes("unable to validate email")) {
          throw new Error("Please enter a valid email address.");
        }
        throw resetError;
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">Check your email</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          If an account exists for <strong className="text-slate-900 dark:text-white">{email.trim()}</strong>, we
          sent a password reset link. Open the link on this device to set a new password.
        </p>
        <Link href="/login" className={`${btnPrimary} mt-5`}>
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div>
        <label htmlFor="forgot-email" className={labelClass}>
          Email address
        </label>
        <input
          id="forgot-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={inputClass}
        />
      </div>
      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        Send reset link
      </button>
      <p className="text-center text-sm text-slate-600 dark:text-slate-400">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    async function check() {
      if (!isSupabaseConfigured) {
        if (active) setReady(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (active) setReady(Boolean(data.session));
    }
    void check();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        const message = updateError.message.toLowerCase();
        if (message.includes("should be different") || message.includes("same password")) {
          throw new Error("Choose a new password that is different from the old one.");
        }
        if (message.includes("expired") || message.includes("session")) {
          throw new Error("This reset link has expired. Request a new reset email from the forgot password page.");
        }
        throw updateError;
      }
      setDone(true);
      window.setTimeout(() => router.replace("/dashboard"), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (ready === null) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-700" aria-hidden="true" />
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">Checking your reset link...</p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-amber-600" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">Reset link needed</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Open the password reset link from your email on this device, or request a new link.
        </p>
        <Link href="/forgot-password" className={`${btnPrimary} mt-5`}>
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">Password updated</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          You are signed in. Opening your dashboard now...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div>
        <label htmlFor="reset-password" className={labelClass}>
          New password
        </label>
        <input
          id="reset-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="reset-confirm" className={labelClass}>
          Confirm new password
        </label>
        <input
          id="reset-confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Re-enter the new password"
          className={inputClass}
        />
      </div>
      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        Save new password
      </button>
    </form>
  );
}
