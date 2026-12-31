import type { MetadataRoute } from "next";
import { verifiedExamData } from "@/lib/data/verified-exams";
import { examData, findQuizSubject } from "@/lib/data/exams";
import { SITE_URL } from "@/lib/metadata";
import { getAllBlogArticles } from "@/lib/content";
import { getAllExams, getPyqs } from "@/lib/queries";
import { slugify } from "@/lib/utils";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];
  const allArticles = await getAllBlogArticles();
  const latestArticleUpdate = allArticles.reduce((latest, article) => {
    const date = article.updatedAt || article.published_date || "";
    return date > latest ? date : latest;
  }, "");
  const add = (
    path: string,
    priority = 0.5,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "weekly",
    lastModified: Date | string = now,
  ) => {
    entries.push({ url: `${SITE_URL}${path}`, lastModified, changeFrequency, priority });
  };

  // Main tabs and key public pages (exclude /dashboard, /admin, /login, /signup, /api, /test).
  add("", 1.0, "daily");
  add("/exams", 0.9);
  add("/blog", 0.8, "daily", latestArticleUpdate || now);
  add("/pyqs", 0.8);
  add("/previous-year-papers", 0.8);
  add("/practice", 0.8);
  add("/daily-practice", 0.8, "daily");
  add("/ai-study-assistant", 0.7);
  add("/quizzes", 0.8);
  add("/books", 0.7);
  add("/mock-tests", 0.8);
  add("/cutoffs", 0.7);
  add("/syllabus", 0.7);
  add("/study-plan", 0.7);
  add("/compare", 0.6, "monthly");
  add("/faq", 0.5, "monthly");
  add("/about", 0.4, "monthly");
  add("/contact", 0.4, "yearly");
  add("/privacy-policy", 0.2, "yearly");
  add("/terms-of-service", 0.2, "yearly");

  for (const exam of verifiedExamData) {
    add(`/exams/${exam.slug}`, 0.85, "weekly", exam.lastChecked);
  }

  const dbExams = getAllExams();
  const dbExamBySlug = new Map(dbExams.map((exam) => [exam.slug, exam]));

  for (const exam of examData) {
    const base = `/exams/${exam.slug}`;
    add(base, 0.9);
    for (const section of [
      "syllabus",
      "study-plan",
      "pyqs",
      "previous-year-papers",
      "practice",
      "books",
      "mock-tests",
      "cutoffs",
      "quizzes",
    ]) {
      add(`${base}/${section}`, 0.7);
    }

    const dbExam = dbExamBySlug.get(exam.slug);
    if (dbExam) {
      const combos = new Set<string>();
      for (const pyq of getPyqs({ examId: dbExam.id })) {
        combos.add(`${slugify(pyq.subject)}-${pyq.year}`);
      }
      for (const combo of combos) add(`${base}/pyqs/${combo}`, 0.5, "monthly");
    }

    for (const subject of exam.subjects) {
      if (findQuizSubject(exam, subject.slug)) {
        add(`/quizzes/${exam.slug}/${subject.slug}`, 0.5, "monthly");
      }
    }
  }

  for (const article of allArticles) {
    add(
      `/blog/${article.slug}`,
      article.exam_ids.length === 1 ? 0.7 : 0.8,
      "monthly",
      article.updatedAt || article.published_date,
    );
  }

  return entries;
}
