"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { signIn, signUp, type Account } from "@/lib/account";
import { btnPrimary, inputClass, labelClass } from "@/lib/ui";

type Mode = "signup" | "signin";

export function AuthForm({
  defaultMode = "signup",
  onSuccess,
  redirectTo,
}: {
  defaultMode?: Mode;
  onSuccess?: (account: Account) => void;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isSignup = mode === "signup";

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = isSignup ? await signUp(name, email, password) : await signIn(email, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onSuccess?.(result.account);
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-950/70" role="tablist" aria-label="Account options">
        <button
          type="button"
          role="tab"
          aria-selected={isSignup}
          onClick={() => switchMode("signup")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            isSignup
              ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-300"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          Create account
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isSignup}
          onClick={() => switchMode("signin")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            !isSignup
              ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-300"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          Sign in
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        {isSignup && (
          <div>
            <label htmlFor="auth-name" className={labelClass}>
              Your name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Aman Kumar"
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className={labelClass}>
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="auth-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isSignup ? "At least 6 characters" : "Your password"}
              className={`${inputClass} pl-10 pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={`${btnPrimary} w-full py-3`}>
          {busy ? "Please wait..." : isSignup ? "Create my account" : "Sign in"}
        </button>
      </form>

      <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Your account is saved in this browser only. We do not send your name, email or password to a server.
      </p>
    </div>
  );
}
