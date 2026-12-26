"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, FileQuestion, FileText, Loader2, Search } from "lucide-react";
import type { SearchResults } from "@/lib/queries";
import { badgeClass, difficultyClass } from "@/lib/ui";

export function SearchBox({
  fullWidth = false,
  inputClassName = "",
  initialQuery = "",
  onNavigate,
}: {
  fullWidth?: boolean;
  inputClassName?: string;
  initialQuery?: string;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);

  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < 2) {
      setResults(null);
      setLoading(false);
      setError(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Search failed");
        const data = (await response.json()) as SearchResults;
        setResults(data);
        setError(false);
      } catch (fetchError) {
        if ((fetchError as Error).name !== "AbortError") {
          setError(true);
          setResults(null);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("touchstart", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("touchstart", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (trimmed.length < 2) {
      setOpen(true);
      return;
    }
    setOpen(false);
    onNavigate?.();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const showPanel = open && trimmed.length > 0;

  return (
    <div ref={containerRef} className={`relative ${fullWidth ? "w-full" : ""}`}>
      <form role="search" onSubmit={handleSubmit} className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (trimmed.length > 0) setOpen(true);
          }}
          placeholder="Search articles, PYQs, books..."
          aria-label="Search articles, previous year questions and books"
          autoComplete="off"
          className={`rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950 ${fullWidth ? "w-full" : "w-44 xl:w-48 2xl:w-64"} ${inputClassName}`}
        />
      </form>

      {showPanel && (
        <div
          className={`absolute top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900 ${
            fullWidth ? "left-0 right-0 w-full" : "right-0 w-[min(92vw,420px)]"
          }`}
        >
          {trimmed.length < 2 ? (
            <p className="px-3 py-3 text-sm text-slate-500 dark:text-slate-400">
              Type at least 2 letters to search.
            </p>
          ) : loading && !results ? (
            <p className="flex items-center gap-2 px-3 py-3 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Searching...
            </p>
          ) : error ? (
            <p className="px-3 py-3 text-sm text-rose-600 dark:text-rose-400">
              Search is not available right now. Please try again.
            </p>
          ) : results && results.total === 0 ? (
            <div className="px-3 py-3">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No results for “{results.query}”
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try a subject like “percentage”, “polity” or “reasoning”.
              </p>
            </div>
          ) : results ? (
            <div>
              {results.articles.length > 0 && (
                <div>
                  <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Articles
                  </p>
                  {results.articles.map((article) => (
                    <Link
                      key={`article-${article.id}`}
                      href={article.href}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                          {article.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                          {article.category} · {article.excerpt}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {results.pyqs.length > 0 && (
                <div>
                  <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Previous Year Questions
                  </p>
                  {results.pyqs.map((pyq) => (
                    <Link
                      key={`pyq-${pyq.id}`}
                      href={pyq.href}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <FileQuestion className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                          {pyq.question}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span>{pyq.exam_name}</span>
                          <span>·</span>
                          <span>{pyq.subject}</span>
                          <span>·</span>
                          <span>{pyq.year}</span>
                          <span className={`${badgeClass} ${difficultyClass(pyq.difficulty)} !px-2 !py-0.5 !text-[10px]`}>
                            {pyq.difficulty}
                          </span>
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {results.books.length > 0 && (
                <div>
                  <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Books
                  </p>
                  {results.books.map((book) => (
                    <Link
                      key={`book-${book.id}`}
                      href={`/books?exam=${book.href.split("exam=")[1]?.split("#")[0] ?? ""}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                          {book.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                          {book.author} · {book.subject} · {book.price === 0 ? "Free" : `₹${book.price}`}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              <Link
                href={`/search?q=${encodeURIComponent(trimmed)}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="mt-1 flex items-center justify-between rounded-xl border-t border-slate-100 px-3 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 dark:border-slate-800 dark:text-blue-300 dark:hover:bg-blue-950/40"
              >
                See all results
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
