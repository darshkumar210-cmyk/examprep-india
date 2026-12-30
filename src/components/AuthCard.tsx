"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/components/SupabaseProvider";
import { useToast } from "@/components/ui/Primitives";
import { btnPrimary, inputClass, labelClass } from "@/lib/ui";

function mapAuthError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Invalid email or password. Please try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email with the link we sent, then sign in again.";
  }
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return "An account with this email already exists. Please sign in instead.";
  }
  if (lower.includes("password should be") || lower.includes("password is too short")) {
    return "Password must be at least 6 characters long.";
  }
  if (lower.includes("unable to validate email") || lower.includes("invalid email")) {
    return "Please enter a valid email address.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (lower.includes("provider is not enabled")) {
    return "Google sign-in is not enabled yet in Supabase Authentication → Providers.";
  }
  if (lower.includes("redirect") && lower.includes("url")) {
    return "This domain is not allowed for sign-in yet. Add it under Supabase Authentication → URL Configuration.";
  }
  if (lower.includes("not configured")) {
    return "Supabase is not configured yet. Add the Supabase URL and anon key to the environment.";
  }
  if (lower.includes("network") || lower.includes("fetch")) {
    return "Network error. Check your internet connection and retry.";
  }
  return message || "Authentication failed. Please try again.";
}

export function AuthCard({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { signInWithGoogle, loginWithEmail, signupWithEmail, user } = useAuth();
  const { pushToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (user) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          You are signed in as <strong className="text-slate-900 dark:text-white">{user.email}</strong>.
        </p>
        <Link href="/dashboard" className={btnPrimary}>
          Go to Student Dashboard
        </Link>
      </div>
    );
  }

  async function handleGoogle() {
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(mapAuthError(err));
      setLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const result = await signupWithEmail(name, email, password);
        if (result.needsConfirmation) {
          setNotice("Account created. Open the confirmation link in your email, then sign in.");
          setLoading(false);
          return;
        }
        pushToast("Account created. Welcome!", "success");
      } else {
        await loginWithEmail(email, password);
        pushToast("Welcome back!", "success");
      }
      router.push("/dashboard");
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="rounded-lg border border-teal-200 bg-teal-50 p-3 text-sm text-teal-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-200"
        >
          {notice}
        </div>
      )}

      <button
        type="button"
        onClick={() => void handleGoogle()}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-indigo-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
          />
        </svg>
        Continue with Google
      </button>

      <div className="relative flex items-center py-1">
        <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
        <span className="px-3 text-xs text-slate-500">or with email</span>
        <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label htmlFor="auth-name" className={labelClass}>
              Full name
            </label>
            <input
              id="auth-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className={inputClass}
            />
          </div>
        )}
        <div>
          <label htmlFor="auth-email" className={labelClass}>
            Email address
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="auth-password" className={labelClass}>
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className={inputClass}
          />
          {mode === "login" && (
            <div className="mt-1.5 text-right">
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
              >
                Forgot password?
              </Link>
            </div>
          )}
        </div>
        <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {mode === "signup" ? "Create Free Account" : "Sign In"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-600 dark:text-slate-400">
        {mode === "signup" ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to Exam Prep India?{" "}
            <Link href="/signup" className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              Create free account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
