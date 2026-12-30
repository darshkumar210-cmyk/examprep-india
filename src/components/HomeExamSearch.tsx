"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

interface ExamSearchOption {
  slug: string;
  name: string;
  shortName: string;
  category: string;
}

export function HomeExamSearch({ exams }: { exams: ExamSearchOption[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return exams.slice(0, 6);
    return exams
      .filter(
        (exam) =>
          exam.name.toLowerCase().includes(trimmed) ||
          exam.shortName.toLowerCase().includes(trimmed) ||
          exam.category.toLowerCase().includes(trimmed),
      )
      .slice(0, 6);
  }, [exams, query]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/exams");
      return;
    }
    if (matches.length === 1) {
      router.push(`/exams/${matches[0].slug}`);
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div>
      <form onSubmit={handleSubmit} role="search" className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="home-exam-search" className="sr-only">
          Search exams, syllabus, PYQs, or subjects
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="home-exam-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by exam name or category (e.g. JEE Main, NEET, SSC CGL, UPSC, Banking)"
            className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
        >
          Search Exams
        </button>
      </form>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((exam) => (
          <Link
            key={exam.slug}
            href={`/exams/${exam.slug}`}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm transition hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-700"
          >
            <span className="truncate font-medium text-slate-900 dark:text-white">{exam.name}</span>
            <ArrowRight className="ml-2 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          </Link>
        ))}
        {matches.length === 0 && (
          <p className="col-span-full py-2 text-sm text-slate-600 dark:text-slate-400">
            No matching exam found. Submit your search to look across articles, PYQs, and books.
          </p>
        )}
      </div>
    </div>
  );
}
