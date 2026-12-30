import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { examData } from "./data/exams";
import { buildArticleSeeds } from "./data/articles";
import { amazonSearchUrl, bookSeeds } from "./data/books";
import { buildMockSeeds } from "./data/mocks";
import { buildStudyPlans } from "./data/study-plan";
import { pickQuestions } from "./data/question-bank";

const PYQ_SUBJECT_LABELS: Record<string, string> = {
  quant: "Quant",
  reasoning: "Reasoning",
  english: "English",
  gk: "General Knowledge",
  economics: "Economics & Finance",
  management: "Management",
  computer: "Computer Science",
  maths: "Mathematics",
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
  law: "Legal Reasoning",
  history: "History",
  geography: "Geography",
  polity: "Indian Polity",
  science: "General Science & Environment",
};

const PYQ_YEARS = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2025, 2024, 2023, 2022, 2021, 2020, 2019];
const PYQS_PER_EXAM = 15;

export interface SeedResult {
  seeded: boolean;
  counts?: Record<string, number>;
}

function writeLogos(): void {
  const dir = path.join(process.cwd(), "public", "logos");
  fs.mkdirSync(dir, { recursive: true });
  for (const exam of examData) {
    const label = exam.shortName.length > 10 ? exam.shortName.slice(0, 9) + "." : exam.shortName;
    const fontSize = label.length <= 4 ? 32 : label.length <= 6 ? 25 : label.length <= 8 ? 20 : 17;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" role="img" aria-label="${exam.name}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2563eb"/>
      <stop offset="1" stop-color="#1d4ed8"/>
    </linearGradient>
  </defs>
  <rect width="96" height="96" rx="24" fill="url(#g)"/>
  <circle cx="76" cy="20" r="22" fill="#ffffff" fill-opacity="0.10"/>
  <text x="48" y="50" text-anchor="middle" dominant-baseline="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${fontSize}" fill="#ffffff">${label.replace(/&/g, "&amp;")}</text>
</svg>
`;
    fs.writeFileSync(path.join(dir, `${exam.slug}.svg`), svg, "utf8");
  }
}

function resetTables(db: DatabaseSync, resetUsers: boolean): void {
  const tables = [
    "bookmarks",
    "quiz_attempts",
    "quiz_questions",
    "quizzes",
    "study_plans",
    "cutoffs",
    "mock_tests",
    "books",
    "pyqs",
    "articles",
    "exams",
  ];
  if (resetUsers) {
    tables.push("sessions", "magic_tokens", "contact_submissions", "newsletter_subscribers", "users");
  } else {
    tables.push("sessions", "magic_tokens");
  }
  for (const table of tables) {
    db.exec(`DELETE FROM ${table};`);
  }
  try {
    db.exec("DELETE FROM sqlite_sequence;");
  } catch {
    // sqlite_sequence exists only after the first AUTOINCREMENT insert.
  }
}

export function seedDatabase(db: DatabaseSync, force = false): SeedResult {
  const existing = db.prepare("SELECT COUNT(*) AS count FROM exams").get() as { count: number };
  if (existing.count > 0 && !force) {
    writeLogos();
    return { seeded: false };
  }

  const startedAt = Date.now();
  const slugToId = new Map(examData.map((exam) => [exam.slug, exam.id]));
  const toIds = (slugs: string[]): number[] =>
    slugs.map((slug) => slugToId.get(slug)).filter((id): id is number => typeof id === "number");

  db.exec("BEGIN IMMEDIATE;");
  try {
    resetTables(db, true);

    const insertExam = db.prepare(
      `INSERT INTO exams (id, name, slug, next_exam_date, difficulty_level, avg_applicants, description, logo_url, short_name, category, notification_title, notification_published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const exam of examData) {
      insertExam.run(
        exam.id,
        exam.name,
        exam.slug,
        exam.nextExamDate,
        exam.difficulty,
        exam.avgApplicants,
        exam.description,
        exam.logoUrl,
        exam.shortName,
        exam.category,
        exam.notificationTitle ?? null,
        exam.notificationPublishedAt ?? null,
      );
    }

    const insertArticle = db.prepare(
      `INSERT INTO articles (title, slug, content, category, author, published_date, views, exam_ids) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const article of buildArticleSeeds()) {
      insertArticle.run(
        article.title,
        article.slug,
        article.content,
        article.category,
        article.author,
        article.publishedDate,
        article.views,
        JSON.stringify(toIds(article.examSlugs)),
      );
    }

    const insertPyq = db.prepare(
      `INSERT INTO pyqs (question, subject, exam_id, year, difficulty, answer, explanation) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    let pyqCount = 0;
    for (const exam of examData) {
      const usedQuestions = new Set<string>();
      for (let i = 0; i < PYQS_PER_EXAM; i += 1) {
        const subject = exam.subjects[i % exam.subjects.length];
        const year = PYQ_YEARS[i % PYQ_YEARS.length];
        let question = pickQuestions(subject.bank, `${exam.slug}-${subject.slug}-${year}-pyq-${i}`, 1)[0];
        let retry = 0;
        while (question && usedQuestions.has(question.question) && retry < 30) {
          retry += 1;
          question = pickQuestions(subject.bank, `${exam.slug}-${subject.slug}-${year}-pyq-${i}-${retry}`, 1)[0];
        }
        if (!question) continue;
        usedQuestions.add(question.question);
        const answer = `${String.fromCharCode(65 + question.correct)}. ${question.options[question.correct]}`;
        insertPyq.run(
          question.question,
          PYQ_SUBJECT_LABELS[subject.bank] ?? subject.name,
          exam.id,
          year,
          question.difficulty,
          answer,
          question.explanation,
        );
        pyqCount += 1;
      }
    }

    const insertBook = db.prepare(
      `INSERT INTO books (subject, title, author, price, rating, url, exam_ids) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const book of bookSeeds) {
      insertBook.run(
        book.subject,
        book.title,
        book.author,
        book.price,
        book.rating,
        amazonSearchUrl(book.title, book.author),
        JSON.stringify(toIds(book.examSlugs)),
      );
    }

    const insertMock = db.prepare(
      `INSERT INTO mock_tests (name, provider, price, num_tests, features, url, exam_ids) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    let mockCount = 0;
    for (const mock of buildMockSeeds()) {
      insertMock.run(
        mock.name,
        mock.provider,
        mock.price,
        mock.numTests,
        mock.features,
        mock.url,
        JSON.stringify(toIds(mock.examSlugs)),
      );
      mockCount += 1;
    }

    const insertCutoff = db.prepare(
      `INSERT INTO cutoffs (exam_id, year, category, paper, cutoff_score, total_applicants) VALUES (?, ?, ?, ?, ?, ?)`,
    );
    let cutoffCount = 0;
    for (const exam of examData) {
      for (const year of [2024, 2025, 2026]) {
        for (const category of ["UR", "OBC", "SC", "ST"] as const) {
          const value = exam.cutoff.base[category] + (year - 2024) * exam.cutoff.trend;
          const cutoffScore = Math.min(exam.cutoff.maxMarks, Math.max(0, Math.round(value * 10) / 10));
          insertCutoff.run(
            exam.id,
            year,
            category,
            exam.cutoff.paper,
            cutoffScore,
            exam.avgApplicants,
          );
          cutoffCount += 1;
        }
      }
    }

    const insertPlan = db.prepare(
      `INSERT INTO study_plans (exam_id, title, duration_weeks, week_number, content, subject) VALUES (?, ?, ?, ?, ?, ?)`,
    );
    let planCount = 0;
    for (const exam of examData) {
      for (const plan of buildStudyPlans(exam)) {
        insertPlan.run(plan.examId, plan.title, plan.durationWeeks, plan.weekNumber, plan.content, plan.subject);
        planCount += 1;
      }
    }

    const insertQuiz = db.prepare(
      `INSERT INTO quizzes (exam_id, subject, title, num_questions) VALUES (?, ?, ?, ?)`,
    );
    const insertQuizQuestion = db.prepare(
      `INSERT INTO quiz_questions (quiz_id, question, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?)`,
    );
    let quizCount = 0;
    let quizQuestionCount = 0;
    for (const exam of examData) {
      for (const subject of exam.subjects) {
        const result = insertQuiz.run(
          exam.id,
          subject.name,
          `${exam.shortName} ${subject.name} Quiz`,
          10,
        );
        const quizId = Number(result.lastInsertRowid);
        quizCount += 1;
        const questions = pickQuestions(subject.bank, `${exam.slug}-${subject.slug}`, 10);
        for (const question of questions) {
          insertQuizQuestion.run(
            quizId,
            question.question,
            JSON.stringify(question.options),
            question.correct,
            question.explanation,
          );
          quizQuestionCount += 1;
        }
      }
    }

    db.exec("COMMIT;");

    writeLogos();
    console.log(`Seeded database in ${Date.now() - startedAt} ms.`);
    return {
      seeded: true,
      counts: {
        exams: examData.length,
        articles: buildArticleSeeds().length,
        pyqs: pyqCount,
        books: bookSeeds.length,
        mock_tests: mockCount,
        cutoffs: cutoffCount,
        study_plans: planCount,
        quizzes: quizCount,
        quiz_questions: quizQuestionCount,
      },
    };
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}
