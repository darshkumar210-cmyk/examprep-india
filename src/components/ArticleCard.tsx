import Link from "next/link";
import { Clock, Eye } from "lucide-react";
import type { ArticleRow } from "@/lib/types";
import { countWords, getExcerpt } from "@/lib/markdown";
import { formatDate } from "@/lib/utils";
import { badgeClass, categoryClass } from "@/lib/ui";

export function ArticleCard({ article, headingLevel = 3 }: { article: ArticleRow; headingLevel?: 2 | 3 }) {
  const excerpt = getExcerpt(article.content, 150);
  const readMinutes = Math.max(1, Math.round(countWords(article.content) / 200));
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg dark:border-white/[0.07] dark:bg-slate-900/70 dark:hover:border-indigo-800">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`${badgeClass} ${categoryClass(article.category)}`}>{article.category}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(article.published_date)}</span>
      </div>
      <Heading className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-900 dark:text-white">
        <Link
          href={`/blog/${article.slug}`}
          className="transition group-hover:text-indigo-700 dark:group-hover:text-indigo-300"
        >
          {article.title}
        </Link>
      </Heading>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{excerpt}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {readMinutes} min read
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          {article.views.toLocaleString("en-IN")} views
        </span>
      </div>
    </article>
  );
}
