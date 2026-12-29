"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { enterAccount, type Account } from "@/lib/account";
import { btnPrimary, inputClass, labelClass } from "@/lib/ui";

export function AuthForm({
  onSuccess,
  redirectTo,
}: {
  onSuccess?: (account: Account) => void;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = enterAccount(name);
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
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
              autoFocus
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Aman Kumar"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={`${btnPrimary} w-full py-3`}>
          {busy ? "Please wait..." : "Continue"}
        </button>
      </form>

      <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Your name is saved in this browser only. If you use the same name again on this browser, you return to the same
        account. We do not send your name to a server.
      </p>
    </div>
  );
}
