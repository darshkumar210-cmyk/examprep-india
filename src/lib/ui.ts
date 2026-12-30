export const btnPrimary =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-indigo-400 hover:text-indigo-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-600 dark:hover:text-indigo-300";

export const btnTeal =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";

export const cardClass =
  "rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";

export const badgeClass =
  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium";

export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500";

export const labelClass = "mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300";

export const categoryStyles: Record<string, string> = {
  Strategy: "bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  Tips: "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300",
  News: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  Analysis: "bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300",
  "Book Reviews": "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  "Exam Preparation": "bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  "Study Tips": "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300",
  "Education News": "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  "Current Affairs": "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
  "General Knowledge": "bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300",
  Mathematics: "bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300",
  Reasoning: "bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300",
  English: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  "Government Job Updates": "bg-orange-50 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300",
  "Exam Strategies": "bg-fuchsia-50 text-fuchsia-800 dark:bg-fuchsia-950/60 dark:text-fuchsia-300",
};

export function categoryClass(category: string): string {
  return categoryStyles[category] ?? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}

export const difficultyStyles: Record<string, string> = {
  Easy: "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300",
  Moderate: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  Hard: "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
};

export function difficultyClass(difficulty: string): string {
  return difficultyStyles[difficulty] ?? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}
