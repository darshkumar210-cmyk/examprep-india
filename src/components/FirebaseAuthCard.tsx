"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { useToast } from "@/components/ui/Primitives";
import { btnPrimary, inputClass, labelClass } from "@/lib/ui";

function mapFirebaseError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("auth/operation-not-allowed")) {
    return "Email/Password sign-in is not yet enabled in Firebase Console. Enable Email/Password under Authentication → Sign-in method, or continue with Google Sign-In.";
  }
  if (message.includes("auth/operation-not-allowed")) {
    return "Email/Password sign-in is not yet enabled in Firebase Console. Enable it under Authentication → Sign-in method, or continue with Google Sign-In.";
  }
  if (message.includes("auth/unauthorized-domain")) {
    return "This domain is not allowed for sign-in yet. Add it under Authentication → Settings → Authorized domains in Firebase Console.";
  }
  if (message.includes("auth/popup-blocked")) {
    return "Your browser blocked the sign-in popup. Allow popups for this site and try again.";
  }
  if (message.includes("auth/popup-closed-by-user")) {
    return "Sign-in window was closed before finishing.";
  }
  if (message.includes("auth/invalid-api-key")) {
    return "Firebase is not configured correctly. Check firebase-applet-config.json.";
  }
  if (message.includes("auth/invalid-credential") || message.includes("auth/wrong-password") || message.includes("auth/user-not-found")) {
    return "Invalid email or password. Please try again.";
  }
  if (message.includes("auth/email-already-in-use")) {
    return "An account with this email already exists. Please sign in instead.";
  }
  if (message.includes("auth/weak-password")) {
    return "Password must be at least 6 characters long.";
  }
  if (message.includes("auth/network-request-failed")) {
    return "Network error. Check your internet connection and retry.";
  }
  return "Authentication failed. Please try again.";
}

export function FirebaseAuthCard({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { signInWithGoogle, loginWithEmail, signupWithEmail, user } = useAuth();
  const { pushToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setLoading(true);
    try {
      await signInWithGoogle();
      pushToast("Signed in with Google.", "success");
      router.push("/dashboard");
    } catch (err) {
      setError(mapFirebaseError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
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
        await signupWithEmail(name, email, password);
        pushToast("Account created! Verification email sent.", "success");
      } else {
        await loginWithEmail(email, password);
        pushToast("Welcome back!", "success");
      }
      router.push("/dashboard");
    } catch (err) {
      setError(mapFirebaseError(err));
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
            New to ExamPrep India?{" "}
            <Link href="/signup" className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              Create free account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
