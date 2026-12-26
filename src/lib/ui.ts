export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-blue-700 hover:to-indigo-700 hover:shadow-indigo-600/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:border-indigo-300 hover:text-indigo-700 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:text-indigo-300";

export const cardClass =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-24px_rgba(15,23,42,0.18)] dark:border-white/[0.07] dark:bg-slate-900/70 dark:shadow-none";

export const badgeClass =
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold";

export const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-100 dark:placeholder:text-slate-500";

export const labelClass = "mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300";

export const categoryStyles: Record<string, string> = {
  Strategy: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  Tips: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  News: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  Analysis: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
  "Book Reviews": "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  Weekly: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
};

export function categoryClass(category: string): string {
  return categoryStyles[category] ?? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}

export const difficultyStyles: Record<string, string> = {
  Easy: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  Moderate: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  Hard: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

export function difficultyClass(difficulty: string): string {
  return difficultyStyles[difficulty] ?? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}
