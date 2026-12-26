import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { SavedLibrary, type SavedArticleInfo, type SavedPyqInfo } from "@/components/SavedLibrary";
import { countWords, getExcerpt } from "@/lib/markdown";
import { pageMetadata } from "@/lib/metadata";
import { getArticles, getPyqs } from "@/lib/queries";
import { btnSecondary } from "@/lib/ui";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Saved Library – Saved Articles, PYQs and Quiz Scores",
    description:
      "Your personal ExamPrep India library: saved preparation articles, saved previous year questions with answers, and your quiz score history. Stored in your browser, no login needed.",
    path: "/bookmarks",
  }),
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default function BookmarksPage() {
  const articles: SavedArticleInfo[] = getArticles().map((article) => ({
    id: article.id,
    slug: article.slug,
    title: article.title,
    category: article.category,
    published_date: article.published_date,
    excerpt: getExcerpt(article.content, 150),
    readMinutes: Math.max(1, Math.round(countWords(article.content) / 200)),
  }));

  const pyqs: SavedPyqInfo[] = getPyqs().map((pyq) => ({
    id: pyq.id,
    question: pyq.question,
    subject: pyq.subject,
    year: pyq.year,
    difficulty: pyq.difficulty,
    answer: pyq.answer,
    explanation: pyq.explanation,
    exam_name: pyq.exam_name,
    exam_slug: pyq.exam_slug,
  }));

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Saved Library" }]}
        eyebrow="Your space"
        title="Saved library"
        description="Articles you saved, questions to revise and your quiz scores. Everything is stored in this browser, with no account and no password."
      >
        <Link href="/quizzes" className={btnSecondary}>
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Take a quiz
        </Link>
      </PageHeader>

      <section className="py-8 sm:py-10">
        <div className="wrap">
          <SavedLibrary articles={articles} pyqs={pyqs} />
        </div>
      </section>
    </>
  );
}
