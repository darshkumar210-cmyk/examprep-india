import { getDb, nowIso, parseJsonArray } from "./db";
import type {
  ArticleRow,
  BookRow,
  CutoffRow,
  ExamRow,
  MockTestRow,
  PyqRow,
  QuizQuestionRow,
  QuizRow,
  StudyPlanRow,
} from "./types";
import { getExcerpt } from "./markdown";
import { slugify } from "./utils";
import { FEATURED_ARTICLE_SLUGS } from "./data/articles";
import { getWeeklyArticleById, getWeeklyArticles, getWeeklyArticleBySlug } from "./weekly";

type DbParam = string | number | null;

function all<T>(sql: string, ...params: DbParam[]): T[] {
  return getDb().prepare(sql).all(...params) as unknown as T[];
}

function one<T>(sql: string, ...params: DbParam[]): T | null {
  const row = getDb().prepare(sql).get(...params);
  return (row as unknown as T) ?? null;
}

/* ------------------------------ Exams ------------------------------ */

export function getAllExams(): ExamRow[] {
  return all<ExamRow>("SELECT * FROM exams ORDER BY id ASC");
}

export function getExamBySlug(slug: string): ExamRow | null {
  return one<ExamRow>("SELECT * FROM exams WHERE slug = ?", slug);
}

export function getExamById(id: number): ExamRow | null {
  return one<ExamRow>("SELECT * FROM exams WHERE id = ?", id);
}

export function getExamMap(): Map<number, ExamRow> {
  return new Map(getAllExams().map((exam) => [exam.id, exam]));
}

/* ------------------------------ Articles ------------------------------ */

type RawArticle = Omit<ArticleRow, "exam_ids"> & { exam_ids: string };

function mapArticle(row: RawArticle): ArticleRow {
  return { ...row, exam_ids: parseJsonArray(row.exam_ids) };
}

function getDatabaseArticles(): ArticleRow[] {
  return all<RawArticle>("SELECT * FROM articles ORDER BY published_date DESC, id DESC").map(mapArticle);
}

/** Database articles plus the automatic weekly article for each exam. */
export function getArticles(options?: { category?: string | null; examId?: number; limit?: number }): ArticleRow[] {
  const rows = [...getDatabaseArticles(), ...getWeeklyArticles()].sort(
    (a, b) => b.published_date.localeCompare(a.published_date) || b.id - a.id,
  );
  let result = rows;
  if (options?.category && options.category !== "All") {
    result = result.filter((article) => article.category === options.category);
  }
  if (typeof options?.examId === "number") {
    result = result.filter((article) => article.exam_ids.includes(options.examId as number));
  }
  if (options?.limit) result = result.slice(0, options.limit);
  return result;
}

export function getArticleBySlug(slug: string): ArticleRow | null {
  const row = one<RawArticle>("SELECT * FROM articles WHERE slug = ?", slug);
  return row ? mapArticle(row) : getWeeklyArticleBySlug(slug);
}

export function getArticleById(id: number): ArticleRow | null {
  if (id >= 9_000_000) return getWeeklyArticleById(id);
  const row = one<RawArticle>("SELECT * FROM articles WHERE id = ?", id);
  return row ? mapArticle(row) : null;
}

export function getFeaturedArticles(limit = 4): ArticleRow[] {
  const articles = getArticles();
  const bySlug = new Map(articles.map((article) => [article.slug, article]));
  const featured = FEATURED_ARTICLE_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (article): article is ArticleRow => Boolean(article),
  );
  for (const article of articles) {
    if (featured.length >= limit) break;
    if (!featured.includes(article)) featured.push(article);
  }
  return featured.slice(0, limit);
}

export function getRelatedArticles(article: ArticleRow, limit = 3): ArticleRow[] {
  const others = getArticles().filter((item) => item.id !== article.id);
  const scored = others.map((item) => {
    const shared = item.exam_ids.filter((id) => article.exam_ids.includes(id)).length;
    const sameCategory = item.category === article.category ? 1 : 0;
    return { item, score: shared * 10 + sameCategory * 2 };
  });
  scored.sort((a, b) => b.score - a.score || b.item.published_date.localeCompare(a.item.published_date));
  return scored.slice(0, limit).map((entry) => entry.item);
}

export function getArticlesByExam(examId: number, limit = 3, excludeId?: number): ArticleRow[] {
  return getArticles({ examId })
    .filter((article) => article.id !== excludeId)
    .slice(0, limit);
}

/* ------------------------------ PYQs ------------------------------ */

export interface PyqWithExam extends PyqRow {
  exam_name: string;
  exam_slug: string;
}

export function getPyqById(id: number): PyqWithExam | null {
  return one<PyqWithExam>(
    `SELECT p.*, e.name AS exam_name, e.slug AS exam_slug
     FROM pyqs p JOIN exams e ON e.id = p.exam_id WHERE p.id = ?`,
    id,
  );
}

export interface PyqFilters {
  examId?: number;
  year?: number;
  subject?: string;
  difficulty?: string;
  limit?: number;
}

export function getPyqs(filters: PyqFilters = {}): PyqWithExam[] {
  const where: string[] = [];
  const params: DbParam[] = [];
  if (typeof filters.examId === "number") {
    where.push("p.exam_id = ?");
    params.push(filters.examId);
  }
  if (typeof filters.year === "number") {
    where.push("p.year = ?");
    params.push(filters.year);
  }
  if (filters.subject) {
    where.push("p.subject = ?");
    params.push(filters.subject);
  }
  if (filters.difficulty) {
    where.push("p.difficulty = ?");
    params.push(filters.difficulty);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const limit = filters.limit ? `LIMIT ${Number(filters.limit)}` : "";
  return all<PyqWithExam>(
    `SELECT p.*, e.name AS exam_name, e.slug AS exam_slug
     FROM pyqs p JOIN exams e ON e.id = p.exam_id
     ${clause}
     ORDER BY p.year DESC, p.id ASC
     ${limit}`,
    ...params,
  );
}

export function getPyqFilterMeta(examId: number): {
  subjects: Array<{ label: string; slug: string; count: number }>;
  years: number[];
  difficulties: string[];
} {
  const subjects = all<{ subject: string; count: number }>(
    "SELECT subject, COUNT(*) AS count FROM pyqs WHERE exam_id = ? GROUP BY subject ORDER BY subject ASC",
    examId,
  ).map((row) => ({ label: row.subject, slug: slugify(row.subject), count: row.count }));
  const years = all<{ year: number }>(
    "SELECT DISTINCT year FROM pyqs WHERE exam_id = ? ORDER BY year DESC",
    examId,
  ).map((row) => row.year);
  const difficulties = all<{ difficulty: string }>(
    "SELECT DISTINCT difficulty FROM pyqs WHERE exam_id = ?",
    examId,
  )
    .map((row) => row.difficulty)
    .sort((a, b) => ["Easy", "Moderate", "Hard"].indexOf(a) - ["Easy", "Moderate", "Hard"].indexOf(b));
  return { subjects, years, difficulties };
}

/* ------------------------------ Books, mocks, cutoffs, plans ------------------------------ */

type RawBook = Omit<BookRow, "exam_ids"> & { exam_ids: string };
type RawMock = Omit<MockTestRow, "exam_ids"> & { exam_ids: string };

export function getBooks(examId?: number): BookRow[] {
  const rows = all<RawBook>("SELECT * FROM books ORDER BY subject ASC, rating DESC, id ASC").map((row) => ({
    ...row,
    exam_ids: parseJsonArray(row.exam_ids),
  }));
  if (typeof examId === "number") return rows.filter((row) => row.exam_ids.includes(examId));
  return rows;
}

export function getMockTests(examId?: number): MockTestRow[] {
  const rows = all<RawMock>("SELECT * FROM mock_tests ORDER BY price ASC, id ASC").map((row) => ({
    ...row,
    exam_ids: parseJsonArray(row.exam_ids),
  }));
  if (typeof examId === "number") return rows.filter((row) => row.exam_ids.includes(examId));
  return rows;
}

export function getCutoffs(examId: number, year?: number): CutoffRow[] {
  if (typeof year === "number") {
    return all<CutoffRow>(
      "SELECT * FROM cutoffs WHERE exam_id = ? AND year = ? ORDER BY year DESC, CASE category WHEN 'UR' THEN 1 WHEN 'OBC' THEN 2 WHEN 'SC' THEN 3 ELSE 4 END",
      examId,
      year,
    );
  }
  return all<CutoffRow>(
    "SELECT * FROM cutoffs WHERE exam_id = ? ORDER BY year DESC, CASE category WHEN 'UR' THEN 1 WHEN 'OBC' THEN 2 WHEN 'SC' THEN 3 ELSE 4 END",
    examId,
  );
}

export function getStudyPlans(examId: number, durationWeeks: number): StudyPlanRow[] {
  return all<StudyPlanRow>(
    "SELECT * FROM study_plans WHERE exam_id = ? AND duration_weeks = ? ORDER BY week_number ASC",
    examId,
    durationWeeks,
  );
}

/* ------------------------------ Quizzes ------------------------------ */

export interface QuizSummary extends QuizRow {
  attempts: number;
  best_score: number | null;
  best_total: number | null;
}

type RawQuiz = QuizRow;

export function getQuizSummaries(examId: number): QuizSummary[] {
  return all<RawQuiz>("SELECT * FROM quizzes WHERE exam_id = ? ORDER BY id ASC", examId).map((quiz) => ({
    ...quiz,
    attempts: 0,
    best_score: null,
    best_total: null,
  }));
}

export function getQuizBySubject(examId: number, subjectName: string): QuizRow | null {
  return one<QuizRow>("SELECT * FROM quizzes WHERE exam_id = ? AND subject = ?", examId, subjectName);
}

export function getQuizById(id: number): QuizRow | null {
  return one<QuizRow>("SELECT * FROM quizzes WHERE id = ?", id);
}

export function getQuizQuestions(quizId: number): QuizQuestionRow[] {
  const rows = all<Omit<QuizQuestionRow, "options"> & { options: string }>(
    "SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC",
    quizId,
  );
  return rows.map((row) => {
    try {
      const options: unknown = JSON.parse(row.options);
      return { ...row, options: Array.isArray(options) ? options.map(String) : [] };
    } catch {
      return { ...row, options: [] };
    }
  });
}

/* ------------------------------ Newsletter and contact ------------------------------ */

export function addNewsletterSubscriber(email: string): { subscribed: boolean; already: boolean } {
  const result = getDb()
    .prepare("INSERT OR IGNORE INTO newsletter_subscribers (email, created_at) VALUES (?, ?)")
    .run(email.toLowerCase(), nowIso());
  return { subscribed: true, already: Number(result.changes) === 0 };
}

export function addContactSubmission(name: string, email: string, message: string): number {
  const result = getDb()
    .prepare("INSERT INTO contact_submissions (name, email, message, created_at) VALUES (?, ?, ?, ?)")
    .run(name, email.toLowerCase(), message, nowIso());
  return Number(result.lastInsertRowid);
}

/* ------------------------------ Search ------------------------------ */

export interface SearchArticleResult {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  published_date: string;
  href: string;
}

export interface SearchPyqResult {
  id: number;
  question: string;
  subject: string;
  year: number;
  difficulty: string;
  exam_name: string;
  exam_slug: string;
  href: string;
}

export interface SearchBookResult {
  id: number;
  title: string;
  author: string;
  subject: string;
  price: number;
  rating: number;
  href: string;
}

export interface SearchResults {
  query: string;
  articles: SearchArticleResult[];
  pyqs: SearchPyqResult[];
  books: SearchBookResult[];
  total: number;
}

export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export function searchSite(rawQuery: string): SearchResults {
  const query = rawQuery.trim().slice(0, 80);
  if (query.length < 2) {
    return { query, articles: [], pyqs: [], books: [], total: 0 };
  }
  const pattern = `%${escapeLike(query)}%`;
  const exams = getExamMap();

  const articleRows = all<RawArticle>(
    `SELECT * FROM articles
     WHERE title LIKE ? ESCAPE '\\' OR content LIKE ? ESCAPE '\\'
     ORDER BY CASE WHEN title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END, published_date DESC
     LIMIT 5`,
    pattern,
    pattern,
    pattern,
  ).map(mapArticle);

  const needle = query.toLowerCase();
  const weeklyRows = getWeeklyArticles()
    .filter((article) => article.title.toLowerCase().includes(needle) || article.content.toLowerCase().includes(needle))
    .slice(0, 5);

  const articles: SearchArticleResult[] = [...weeklyRows, ...articleRows]
    .sort((a, b) => b.published_date.localeCompare(a.published_date))
    .slice(0, 5)
    .map((article) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      category: article.category,
      excerpt: getExcerpt(article.content, 130),
      published_date: article.published_date,
      href: `/blog/${article.slug}`,
    }));

  const pyqRows = all<PyqWithExam>(
    `SELECT p.*, e.name AS exam_name, e.slug AS exam_slug
     FROM pyqs p JOIN exams e ON e.id = p.exam_id
     WHERE p.question LIKE ? ESCAPE '\\' OR p.answer LIKE ? ESCAPE '\\' OR p.explanation LIKE ? ESCAPE '\\'
     ORDER BY CASE WHEN p.question LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END, p.year DESC
     LIMIT 5`,
    pattern,
    pattern,
    pattern,
    pattern,
  );

  const pyqs: SearchPyqResult[] = pyqRows.map((pyq) => ({
    id: pyq.id,
    question: pyq.question,
    subject: pyq.subject,
    year: pyq.year,
    difficulty: pyq.difficulty,
    exam_name: pyq.exam_name,
    exam_slug: pyq.exam_slug,
    href: `/exams/${pyq.exam_slug}/pyqs/${slugify(pyq.subject)}-${pyq.year}`,
  }));

  const bookRows = all<RawBook>(
    `SELECT * FROM books
     WHERE title LIKE ? ESCAPE '\\' OR author LIKE ? ESCAPE '\\' OR subject LIKE ? ESCAPE '\\'
     ORDER BY CASE WHEN title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END, rating DESC
     LIMIT 5`,
    pattern,
    pattern,
    pattern,
    pattern,
  );

  const books: SearchBookResult[] = bookRows.map((book) => {
    const examIds = parseJsonArray(book.exam_ids);
    const examSlug = examIds.length ? exams.get(examIds[0])?.slug : undefined;
    return {
      id: book.id,
      title: book.title,
      author: book.author,
      subject: book.subject,
      price: book.price,
      rating: book.rating,
      href: examSlug ? `/books?exam=${examSlug}#book-${book.id}` : `/books#book-${book.id}`,
    };
  });

  return { query, articles, pyqs, books, total: articles.length + pyqs.length + books.length };
}

/* ------------------------------ Stats ------------------------------ */

export interface SiteStats {
  exams: number;
  articles: number;
  pyqs: number;
  quizzes: number;
  quizQuestions: number;
  books: number;
  mockTests: number;
  studyPlanWeeks: number;
}

export function getSiteStats(): SiteStats {
  const count = (table: string): number => one<{ count: number }>(`SELECT COUNT(*) AS count FROM ${table}`)?.count ?? 0;
  return {
    exams: count("exams"),
    articles: count("articles") + getWeeklyArticles().length,
    pyqs: count("pyqs"),
    quizzes: count("quizzes"),
    quizQuestions: count("quiz_questions"),
    books: count("books"),
    mockTests: count("mock_tests"),
    studyPlanWeeks: count("study_plans"),
  };
}
