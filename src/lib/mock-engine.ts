import { getDb, nowIso } from "./db";
import type { ExamRow } from "./types";
import { getAllExams, getExamBySlug } from "./queries";
import { getServiceSupabase } from "./supabase-server";
import { slugify } from "./utils";

export interface MockTestPaper {
  id: number;
  slug: string;
  exam_id: number;
  exam_name: string;
  exam_short_name: string;
  exam_slug: string;
  title: string;
  description: string;
  duration_minutes: number;
  positive_marks: number;
  negative_marks: number;
  total_questions: number;
  difficulty: string;
  language: string;
  question_ids: number[];
  is_active: number;
  created_at: string;
}

export interface TestQuestionPublic {
  id: number;
  index: number;
  subject: string;
  question: string;
  options: string[];
  marks: number;
  negative_marks: number;
}

export interface TestQuestionSolution extends TestQuestionPublic {
  correct_answer: number;
  selected_answer: number | null;
  is_correct: boolean;
  is_unanswered: boolean;
  explanation: string;
}

export interface SubjectBreakdown {
  subject: string;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  maxMarks: number;
}

export interface MockTestResultPayload {
  attemptUid: string;
  testId: number;
  testSlug: string;
  testTitle: string;
  examName: string;
  examSlug: string;
  score: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracy: number;
  timeTakenSeconds: number;
  submittedAt: string;
  subjectBreakdown: SubjectBreakdown[];
  solutions: TestQuestionSolution[];
}

export interface UnifiedQuestion {
  id: string;
  rawId: string | number;
  origin: "practice" | "custom";
  examSlug: string;
  examName: string;
  subject: string;
  chapter: string;
  topic: string;
  difficulty: string;
  questionType: "mcq" | "multi" | "numerical" | "descriptive";
  language: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  marks: number;
  negativeMarks: number;
  source: string;
  year: number | null;
}

export interface QuestionReportRow {
  id: number;
  question_type: string;
  question_id: string;
  exam_slug: string | null;
  reason: string;
  details: string | null;
  reporter_uid: string | null;
  reporter_email: string | null;
  status: string;
  created_at: string;
}

let mockSeededInMemory = false;

/**
 * Ensures playable mock test papers exist in SQLite, generated deterministically
 * from the real quiz question bank. Runs safely once and never deletes data.
 */
export function ensureMockTestPapers(): void {
  const db = getDb();
  if (mockSeededInMemory) return;

  const exams = getAllExams();
  const insert = db.prepare(
    `INSERT OR IGNORE INTO mock_test_papers
     (slug, exam_id, title, description, duration_minutes, positive_marks, negative_marks, total_questions, difficulty, language, question_ids_json, is_active, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
  );

  const now = nowIso();
  db.exec("BEGIN IMMEDIATE;");
  try {
    for (const exam of exams) {
      const qRows = db
        .prepare(
          `SELECT qq.id, q.subject FROM quiz_questions qq
           JOIN quizzes q ON q.id = qq.quiz_id
           WHERE q.exam_id = ?
           ORDER BY qq.id ASC`,
        )
        .all(exam.id) as Array<{ id: number; subject: string }>;

      const allIds = qRows.map((row) => row.id);
      if (allIds.length === 0) continue;

      const addPaper = (
        slug: string,
        title: string,
        description: string,
        ids: number[],
        minutes: number,
        difficulty: string,
      ) => {
        insert.run(
          slug,
          exam.id,
          title,
          description,
          minutes,
          2,
          0.5,
          ids.length,
          difficulty,
          "English",
          JSON.stringify(ids),
          now,
        );
      };

      // Full-length practice mock (up to 30 questions from the bank)
      const fullIds = allIds.slice(0, Math.min(30, allIds.length));
      addPaper(
        `${exam.slug}-full-practice-mock`,
        `${exam.short_name} Full Practice Mock Test`,
        `Practice simulation built from the ${exam.name} editorial question bank covering all core subjects with negative marking.`,
        fullIds,
        Math.max(15, Math.min(60, Math.round(fullIds.length * 1.2))),
        exam.difficulty_level || "Moderate",
      );

      // Quick 10-question speed drill
      const drillIds = allIds.slice(0, Math.min(10, allIds.length));
      if (drillIds.length >= 5) {
        addPaper(
          `${exam.slug}-speed-drill`,
          `${exam.short_name} Speed Drill (10 Questions)`,
          `Focused 10-question timed drill for daily revision and accuracy training in ${exam.name}.`,
          drillIds,
          10,
          "Easy",
        );
      }

      // Grand test uses a rotated question set so it differs from the full mock
      if (allIds.length >= 12) {
        const rotated = allIds.length > 30 ? [...allIds.slice(10), ...allIds.slice(0, 10)] : [...allIds.slice(5), ...allIds.slice(0, 5)];
        const grandIds = rotated.slice(0, Math.min(30, rotated.length));
        addPaper(
          `${exam.slug}-grand-test`,
          `${exam.short_name} Grand Test`,
          `Second full-length practice paper with a different question order and mix for ${exam.name}.`,
          grandIds,
          Math.max(15, Math.min(45, Math.round(grandIds.length * 1.2))),
          "Hard",
        );
      }

      // Subject-wise sectional tests
      const bySubject = new Map<string, number[]>();
      for (const row of qRows) {
        const list = bySubject.get(row.subject) ?? [];
        list.push(row.id);
        bySubject.set(row.subject, list);
      }
      for (const [subject, ids] of bySubject.entries()) {
        const sectionalIds = ids.slice(0, Math.min(10, ids.length));
        if (sectionalIds.length < 5) continue;
        const subjectSlug = slugify(subject);
        addPaper(
          `${exam.slug}-${subjectSlug}-sectional`,
          `${exam.short_name} ${subject} Sectional Test`,
          `Subject-wise sectional test for ${exam.name} covering ${subject} with instant scoring and solutions.`,
          sectionalIds,
          Math.max(8, Math.min(20, Math.round(sectionalIds.length * 1.2))),
          "Moderate",
        );
      }
    }
    db.exec("COMMIT;");
    mockSeededInMemory = true;
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}

type RawPaperRow = {
  id: number;
  slug: string;
  exam_id: number;
  exam_name: string;
  exam_short_name: string;
  exam_slug: string;
  title: string;
  description: string;
  duration_minutes: number;
  positive_marks: number;
  negative_marks: number;
  total_questions: number;
  difficulty: string;
  language: string;
  question_ids_json: string;
  is_active: number;
  created_at: string;
};

function mapPaper(row: RawPaperRow): MockTestPaper {
  let questionIds: number[] = [];
  try {
    const parsed: unknown = JSON.parse(row.question_ids_json);
    if (Array.isArray(parsed)) questionIds = parsed.map(Number).filter(Number.isFinite);
  } catch {
    questionIds = [];
  }
  return {
    id: row.id,
    slug: row.slug,
    exam_id: row.exam_id,
    exam_name: row.exam_name,
    exam_short_name: row.exam_short_name,
    exam_slug: row.exam_slug,
    title: row.title,
    description: row.description,
    duration_minutes: row.duration_minutes,
    positive_marks: row.positive_marks,
    negative_marks: row.negative_marks,
    total_questions: questionIds.length || row.total_questions,
    difficulty: row.difficulty,
    language: row.language,
    question_ids: questionIds,
    is_active: row.is_active,
    created_at: row.created_at,
  };
}

export function getMockTestPapers(filters?: {
  examSlug?: string;
  difficulty?: string;
  limit?: number;
  includeInactive?: boolean;
}): MockTestPaper[] {
  ensureMockTestPapers();
  const db = getDb();
  const where: string[] = [];
  const params: Array<string | number> = [];
  if (!filters?.includeInactive) where.push("p.is_active = 1");
  if (filters?.examSlug) {
    where.push("e.slug = ?");
    params.push(filters.examSlug);
  }
  if (filters?.difficulty && filters.difficulty !== "All") {
    where.push("p.difficulty = ?");
    params.push(filters.difficulty);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const limitSql = filters?.limit ? `LIMIT ${Math.max(1, Math.min(200, Number(filters.limit)))}` : "";
  const rows = db
    .prepare(
      `SELECT p.*, e.name AS exam_name, e.short_name AS exam_short_name, e.slug AS exam_slug
       FROM mock_test_papers p
       JOIN exams e ON e.id = p.exam_id
       ${clause}
       ORDER BY p.id ASC
       ${limitSql}`,
    )
    .all(...params) as RawPaperRow[];
  return rows.map(mapPaper);
}

export function getMockTestPaperByIdOrSlug(testId: string): MockTestPaper | null {
  ensureMockTestPapers();
  const db = getDb();
  const isNumeric = /^\d+$/.test(testId);
  const row = db
    .prepare(
      `SELECT p.*, e.name AS exam_name, e.short_name AS exam_short_name, e.slug AS exam_slug
       FROM mock_test_papers p
       JOIN exams e ON e.id = p.exam_id
       WHERE ${isNumeric ? "p.id = ?" : "p.slug = ?"}`,
    )
    .get(isNumeric ? Number(testId) : testId) as RawPaperRow | undefined;
  return row ? mapPaper(row) : null;
}

type FullBankRow = {
  id: number;
  subject: string;
  question: string;
  options: string;
  correct_answer: number;
  explanation: string;
};

function loadPaperBankQuestions(paper: MockTestPaper): FullBankRow[] {
  if (paper.question_ids.length === 0) return [];
  const db = getDb();
  const placeholders = paper.question_ids.map(() => "?").join(",");
  const rows = db
    .prepare(
      `SELECT qq.id, q.subject, qq.question, qq.options, qq.correct_answer, qq.explanation
       FROM quiz_questions qq
       JOIN quizzes q ON q.id = qq.quiz_id
       WHERE qq.id IN (${placeholders})`,
    )
    .all(...paper.question_ids) as FullBankRow[];
  const byId = new Map(rows.map((row) => [row.id, row]));
  return paper.question_ids.map((id) => byId.get(id)).filter((r): r is FullBankRow => Boolean(r));
}

export function getMockTestPublicQuestions(paper: MockTestPaper): TestQuestionPublic[] {
  return loadPaperBankQuestions(paper).map((row, idx) => {
    let options: string[] = [];
    try {
      const parsed: unknown = JSON.parse(row.options);
      options = Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      options = [];
    }
    return {
      id: row.id,
      index: idx,
      subject: row.subject,
      question: row.question,
      options,
      marks: paper.positive_marks,
      negative_marks: paper.negative_marks,
    };
  });
}

export function scoreAndPersistMockAttempt(input: {
  paper: MockTestPaper;
  attemptUid: string;
  userId?: string | null;
  userEmail?: string | null;
  answers: Record<string, number | null>;
  timeTakenSeconds: number;
}): { result: MockTestResultPayload; duplicate: boolean } {
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM mock_test_attempts WHERE attempt_uid = ?")
    .get(input.attemptUid) as
    | {
        attempt_uid: string;
        answers_json: string;
        score: number;
        max_marks: number;
        correct_count: number;
        incorrect_count: number;
        unanswered_count: number;
        accuracy: number;
        time_taken_seconds: number;
        subject_breakdown_json: string;
        submitted_at: string;
      }
    | undefined;

  const bankRows = loadPaperBankQuestions(input.paper);

  const buildSolutions = (answerMap: Record<string, number | null>): TestQuestionSolution[] =>
    bankRows.map((row, idx) => {
      let options: string[] = [];
      try {
        const parsed: unknown = JSON.parse(row.options);
        options = Array.isArray(parsed) ? parsed.map(String) : [];
      } catch {
        options = [];
      }
      const rawChoice = answerMap[String(row.id)];
      const selected = typeof rawChoice === "number" && Number.isInteger(rawChoice) ? rawChoice : null;
      const isUnanswered = selected === null || selected < 0 || selected >= options.length;
      const isCorrect = !isUnanswered && selected === row.correct_answer;
      return {
        id: row.id,
        index: idx,
        subject: row.subject,
        question: row.question,
        options,
        marks: input.paper.positive_marks,
        negative_marks: input.paper.negative_marks,
        correct_answer: row.correct_answer,
        selected_answer: isUnanswered ? null : selected,
        is_correct: isCorrect,
        is_unanswered: isUnanswered,
        explanation: row.explanation,
      };
    });

  if (existing) {
    let parsedAnswers: Record<string, number | null> = {};
    let parsedBreakdown: SubjectBreakdown[] = [];
    try {
      parsedAnswers = JSON.parse(existing.answers_json) as Record<string, number | null>;
    } catch {
      parsedAnswers = {};
    }
    try {
      parsedBreakdown = JSON.parse(existing.subject_breakdown_json) as SubjectBreakdown[];
    } catch {
      parsedBreakdown = [];
    }
    return {
      duplicate: true,
      result: {
        attemptUid: existing.attempt_uid,
        testId: input.paper.id,
        testSlug: input.paper.slug,
        testTitle: input.paper.title,
        examName: input.paper.exam_name,
        examSlug: input.paper.exam_slug,
        score: existing.score,
        maxMarks: existing.max_marks,
        correctCount: existing.correct_count,
        incorrectCount: existing.incorrect_count,
        unansweredCount: existing.unanswered_count,
        accuracy: existing.accuracy,
        timeTakenSeconds: existing.time_taken_seconds,
        submittedAt: existing.submitted_at,
        subjectBreakdown: parsedBreakdown,
        solutions: buildSolutions(parsedAnswers),
      },
    };
  }

  const solutions = buildSolutions(input.answers);
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let score = 0;
  const maxMarks = Math.round(solutions.length * input.paper.positive_marks * 100) / 100;

  const subjectMap = new Map<string, SubjectBreakdown>();
  for (const item of solutions) {
    const bucket = subjectMap.get(item.subject) ?? {
      subject: item.subject,
      total: 0,
      correct: 0,
      incorrect: 0,
      unanswered: 0,
      score: 0,
      maxMarks: 0,
    };
    bucket.total += 1;
    bucket.maxMarks = Math.round((bucket.maxMarks + item.marks) * 100) / 100;
    if (item.is_unanswered) {
      unansweredCount += 1;
      bucket.unanswered += 1;
    } else if (item.is_correct) {
      correctCount += 1;
      score += item.marks;
      bucket.correct += 1;
      bucket.score += item.marks;
    } else {
      incorrectCount += 1;
      score -= item.negative_marks;
      bucket.incorrect += 1;
      bucket.score -= item.negative_marks;
    }
    bucket.score = Math.round(bucket.score * 100) / 100;
    subjectMap.set(item.subject, bucket);
  }

  score = Math.round(score * 100) / 100;
  const attempted = correctCount + incorrectCount;
  const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 1000) / 10 : 0;
  const safeTime = Math.max(0, Math.min(86400, Math.round(input.timeTakenSeconds)));
  const submittedAt = nowIso();
  const subjectBreakdown = Array.from(subjectMap.values());

  db.prepare(
    `INSERT INTO mock_test_attempts
     (attempt_uid, test_id, user_id, user_email, answers_json, score, max_marks, correct_count, incorrect_count, unanswered_count, accuracy, time_taken_seconds, subject_breakdown_json, submitted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    input.attemptUid,
    input.paper.id,
    input.userId ?? null,
    input.userEmail ?? null,
    JSON.stringify(input.answers),
    score,
    maxMarks,
    correctCount,
    incorrectCount,
    unansweredCount,
    accuracy,
    safeTime,
    JSON.stringify(subjectBreakdown),
    submittedAt,
  );

  return {
    duplicate: false,
    result: {
      attemptUid: input.attemptUid,
      testId: input.paper.id,
      testSlug: input.paper.slug,
      testTitle: input.paper.title,
      examName: input.paper.exam_name,
      examSlug: input.paper.exam_slug,
      score,
      maxMarks,
      correctCount,
      incorrectCount,
      unansweredCount,
      accuracy,
      timeTakenSeconds: safeTime,
      submittedAt,
      subjectBreakdown,
      solutions,
    },
  };
}

export function getMockAttemptResultByUid(attemptUid: string): MockTestResultPayload | null {
  ensureMockTestPapers();
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM mock_test_attempts WHERE attempt_uid = ?")
    .get(attemptUid) as
    | {
        attempt_uid: string;
        test_id: number;
        answers_json: string;
        score: number;
        max_marks: number;
        correct_count: number;
        incorrect_count: number;
        unanswered_count: number;
        accuracy: number;
        time_taken_seconds: number;
        subject_breakdown_json: string;
        submitted_at: string;
      }
    | undefined;
  if (!row) return null;
  const paper = getMockTestPaperByIdOrSlug(String(row.test_id));
  if (!paper) return null;
  const bankRows = loadPaperBankQuestions(paper);
  let answerMap: Record<string, number | null> = {};
  let breakdown: SubjectBreakdown[] = [];
  try {
    answerMap = JSON.parse(row.answers_json) as Record<string, number | null>;
  } catch {
    answerMap = {};
  }
  try {
    breakdown = JSON.parse(row.subject_breakdown_json) as SubjectBreakdown[];
  } catch {
    breakdown = [];
  }

  const solutions: TestQuestionSolution[] = bankRows.map((bank, idx) => {
    let options: string[] = [];
    try {
      const parsed: unknown = JSON.parse(bank.options);
      options = Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      options = [];
    }
    const choice = answerMap[String(bank.id)];
    const selected = typeof choice === "number" && Number.isInteger(choice) ? choice : null;
    const isUnanswered = selected === null || selected < 0 || selected >= options.length;
    const isCorrect = !isUnanswered && selected === bank.correct_answer;
    return {
      id: bank.id,
      index: idx,
      subject: bank.subject,
      question: bank.question,
      options,
      marks: paper.positive_marks,
      negative_marks: paper.negative_marks,
      correct_answer: bank.correct_answer,
      selected_answer: isUnanswered ? null : selected,
      is_correct: isCorrect,
      is_unanswered: isUnanswered,
      explanation: bank.explanation,
    };
  });

  return {
    attemptUid: row.attempt_uid,
    testId: paper.id,
    testSlug: paper.slug,
    testTitle: paper.title,
    examName: paper.exam_name,
    examSlug: paper.exam_slug,
    score: row.score,
    maxMarks: row.max_marks,
    correctCount: row.correct_count,
    incorrectCount: row.incorrect_count,
    unansweredCount: row.unanswered_count,
    accuracy: row.accuracy,
    timeTakenSeconds: row.time_taken_seconds,
    submittedAt: row.submitted_at,
    subjectBreakdown: breakdown,
    solutions,
  };
}

interface CustomQuestionRecord {
  id: string | number;
  exam_slug: string;
  subject: string;
  chapter: string;
  topic: string;
  difficulty: string;
  question_type: string;
  language: string;
  question: string;
  options_json: unknown;
  correct_answer: number;
  explanation: string;
  marks: number;
  negative_marks: number;
  source: string;
  year: number | null;
}

const CUSTOM_QUESTION_COLUMNS =
  "id,exam_slug,subject,chapter,topic,difficulty,question_type,language,question,options_json,correct_answer,explanation,marks,negative_marks,source,year,created_at";

function parseQuestionOptions(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function readSqliteCustomQuestions(db: ReturnType<typeof getDb>): CustomQuestionRecord[] {
  return db.prepare("SELECT * FROM custom_questions ORDER BY id DESC").all() as unknown as CustomQuestionRecord[];
}

/** Custom questions live in Supabase when configured; SQLite stays as an offline fallback. */
async function readCustomQuestionRows(db: ReturnType<typeof getDb>): Promise<CustomQuestionRecord[]> {
  const service = getServiceSupabase();
  if (!service) return readSqliteCustomQuestions(db);
  try {
    const { data, error } = await service
      .from("custom_questions")
      .select(CUSTOM_QUESTION_COLUMNS)
      .order("created_at", { ascending: false });
    if (error || !Array.isArray(data)) {
      if (error) console.error("Supabase custom_questions read failed:", error.message);
      return readSqliteCustomQuestions(db);
    }
    return data as CustomQuestionRecord[];
  } catch (error) {
    console.error("Supabase custom_questions read failed:", error instanceof Error ? error.message : error);
    return readSqliteCustomQuestions(db);
  }
}

export async function getUnifiedQuestions(options: {
  examSlug?: string;
  subject?: string;
  difficulty?: string;
  search?: string;
  random?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<{ items: UnifiedQuestion[]; total: number; subjects: string[] }> {
  const db = getDb();
  const exams = getAllExams();
  const examBySlug = new Map<string, ExamRow>(exams.map((e) => [e.slug, e]));

  const baseRows = db
    .prepare(
      `SELECT qq.id, qq.question, qq.options, qq.correct_answer, qq.explanation,
              q.subject, e.slug AS exam_slug, e.name AS exam_name
       FROM quiz_questions qq
       JOIN quizzes q ON q.id = qq.quiz_id
       JOIN exams e ON e.id = q.exam_id
       ORDER BY qq.id ASC`,
    )
    .all() as Array<{
    id: number;
    question: string;
    options: string;
    correct_answer: number;
    explanation: string;
    subject: string;
    exam_slug: string;
    exam_name: string;
  }>;

  const customRows = await readCustomQuestionRows(db);

  const allItems: UnifiedQuestion[] = [];
  for (const row of customRows) {
    const options = parseQuestionOptions(row.options_json);
    const qType =
      row.question_type === "multi" || row.question_type === "numerical" || row.question_type === "descriptive"
        ? row.question_type
        : "mcq";
    allItems.push({
      id: `custom-${row.id}`,
      rawId: row.id,
      origin: "custom",
      examSlug: row.exam_slug,
      examName: examBySlug.get(row.exam_slug)?.name ?? row.exam_slug,
      subject: row.subject,
      chapter: row.chapter,
      topic: row.topic,
      difficulty: row.difficulty,
      questionType: qType,
      language: row.language,
      question: row.question,
      options,
      correctAnswer: row.correct_answer,
      explanation: row.explanation,
      marks: row.marks,
      negativeMarks: row.negative_marks,
      source: row.source,
      year: row.year,
    });
  }

  for (const row of baseRows) {
    const options = parseQuestionOptions(row.options);
    const diff = row.id % 3 === 0 ? "Hard" : row.id % 2 === 0 ? "Moderate" : "Easy";
    allItems.push({
      id: `practice-${row.id}`,
      rawId: row.id,
      origin: "practice",
      examSlug: row.exam_slug,
      examName: row.exam_name,
      subject: row.subject,
      chapter: row.subject,
      topic: "Core Concepts",
      difficulty: diff,
      questionType: "mcq",
      language: "en",
      question: row.question,
      options,
      correctAnswer: row.correct_answer,
      explanation: row.explanation,
      marks: 2,
      negativeMarks: 0.5,
      source: "Editorial Practice Bank (Not Official PYQ)",
      year: null,
    });
  }

  const subjectsSet = new Set<string>();
  let filtered = allItems;
  if (options.examSlug && options.examSlug !== "all") {
    filtered = filtered.filter((item) => item.examSlug === options.examSlug);
  }
  for (const item of filtered) subjectsSet.add(item.subject);
  if (options.subject && options.subject !== "all") {
    filtered = filtered.filter((item) => item.subject.toLowerCase() === options.subject?.toLowerCase());
  }
  if (options.difficulty && options.difficulty !== "all") {
    filtered = filtered.filter((item) => item.difficulty.toLowerCase() === options.difficulty?.toLowerCase());
  }
  if (options.search && options.search.trim().length > 0) {
    const q = options.search.trim().toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.chapter.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q),
    );
  }

  if (options.random) {
    filtered = [...filtered];
    for (let i = filtered.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
    }
  }

  const pageSize = Math.max(1, Math.min(50, options.pageSize ?? 12));
  const page = Math.max(1, options.page ?? 1);
  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    subjects: Array.from(subjectsSet).sort(),
  };
}

export async function getDailyPracticeQuestions(count = 10): Promise<UnifiedQuestion[]> {
  const todayKey = new Date().toISOString().slice(0, 10);
  let seed = 0;
  for (let i = 0; i < todayKey.length; i += 1) {
    seed = (seed * 31 + todayKey.charCodeAt(i)) >>> 0;
  }
  const pool: UnifiedQuestion[] = [];
  const seen = new Set<string>();
  for (let page = 1; page <= 200; page += 1) {
    const batch = await getUnifiedQuestions({ page, pageSize: 50 });
    for (const item of batch.items) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        pool.push(item);
      }
    }
    if (batch.items.length < 50 || pool.length >= batch.total) break;
  }
  if (pool.length <= count) return pool;
  const picked: UnifiedQuestion[] = [];
  const used = new Set<number>();
  for (let i = 0; i < pool.length && picked.length < count; i += 1) {
    const idx = (seed + i * 17) % pool.length;
    if (!used.has(idx)) {
      used.add(idx);
      picked.push(pool[idx]);
    }
  }
  return picked;
}

export function addQuestionReport(input: {
  questionType: string;
  questionId: string;
  examSlug?: string;
  reason: string;
  details?: string;
  reporterUid?: string | null;
  reporterEmail?: string | null;
}): number {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO question_reports (question_type, question_id, exam_slug, reason, details, reporter_uid, reporter_email, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?)`,
    )
    .run(
      input.questionType.slice(0, 40),
      input.questionId.slice(0, 80),
      input.examSlug?.slice(0, 80) ?? null,
      input.reason.slice(0, 100),
      input.details?.slice(0, 600) ?? null,
      input.reporterUid ?? null,
      input.reporterEmail ?? null,
      nowIso(),
    );
  return Number(res.lastInsertRowid);
}

export async function getAdminAnalytics() {
  ensureMockTestPapers();
  const db = getDb();
  const scalar = (sql: string): number =>
    (db.prepare(sql).get() as { count: number } | undefined)?.count ?? 0;

  const recentAttempts = db
    .prepare(
      `SELECT a.attempt_uid, a.score, a.max_marks, a.accuracy, a.submitted_at, p.title AS test_title, e.short_name AS exam_short_name
       FROM mock_test_attempts a
       JOIN mock_test_papers p ON p.id = a.test_id
       JOIN exams e ON e.id = p.exam_id
       ORDER BY a.submitted_at DESC
       LIMIT 10`,
    )
    .all() as Array<{
    attempt_uid: string;
    score: number;
    max_marks: number;
    accuracy: number;
    submitted_at: string;
    test_title: string;
    exam_short_name: string;
  }>;

  const openReports = db
    .prepare("SELECT * FROM question_reports ORDER BY created_at DESC LIMIT 25")
    .all() as unknown as QuestionReportRow[];

  const contacts = db
    .prepare("SELECT id, name, email, message, created_at FROM contact_submissions ORDER BY created_at DESC LIMIT 20")
    .all() as Array<{ id: number; name: string; email: string; message: string; created_at: string }>;

  let customQuestions = scalar("SELECT COUNT(*) AS count FROM custom_questions");
  const service = getServiceSupabase();
  if (service) {
    try {
      const { count, error } = await service
        .from("custom_questions")
        .select("id", { count: "exact", head: true });
      if (!error && typeof count === "number") customQuestions = count;
    } catch {
      // Keep the SQLite fallback count.
    }
  }

  return {
    counts: {
      exams: scalar("SELECT COUNT(*) AS count FROM exams"),
      articles: scalar("SELECT COUNT(*) AS count FROM articles"),
      pyqs: scalar("SELECT COUNT(*) AS count FROM pyqs"),
      practiceQuestions: scalar("SELECT COUNT(*) AS count FROM quiz_questions"),
      customQuestions,
      mockPapers: scalar("SELECT COUNT(*) AS count FROM mock_test_papers"),
      mockAttempts: scalar("SELECT COUNT(*) AS count FROM mock_test_attempts"),
      openReports: scalar("SELECT COUNT(*) AS count FROM question_reports WHERE status = 'open'"),
      newsletterSubscribers: scalar("SELECT COUNT(*) AS count FROM newsletter_subscribers"),
      contactMessages: scalar("SELECT COUNT(*) AS count FROM contact_submissions"),
    },
    recentAttempts,
    openReports,
    contacts,
  };
}

export interface CustomQuestionInput {
  examSlug: string;
  subject: string;
  chapter?: string;
  topic?: string;
  difficulty: string;
  questionType?: string;
  language?: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  marks?: number;
  negativeMarks?: number;
  source?: string;
  year?: number | null;
}

interface PreparedCustomQuestion {
  exam_slug: string;
  subject: string;
  chapter: string;
  topic: string;
  difficulty: string;
  question_type: string;
  language: string;
  question: string;
  options_json: string;
  correct_answer: number;
  explanation: string;
  marks: number;
  negative_marks: number;
  source: string;
  year: number | null;
  created_at: string;
}

function prepareCustomQuestion(input: CustomQuestionInput): PreparedCustomQuestion {
  const exam = getExamBySlug(input.examSlug);
  if (!exam) throw new Error("Invalid exam slug.");
  return {
    exam_slug: exam.slug,
    subject: input.subject.trim().slice(0, 80),
    chapter: (input.chapter || "General").trim().slice(0, 80),
    topic: (input.topic || "Core Concept").trim().slice(0, 80),
    difficulty: ["Easy", "Moderate", "Hard"].includes(input.difficulty) ? input.difficulty : "Moderate",
    question_type: input.questionType || "mcq",
    language: input.language === "hi" ? "hi" : "en",
    question: input.question.trim().slice(0, 2000),
    options_json: JSON.stringify(input.options.slice(0, 6).map((opt) => String(opt).trim().slice(0, 400))),
    correct_answer: Math.max(0, Math.min(5, Number(input.correctAnswer) || 0)),
    explanation: input.explanation.trim().slice(0, 2000),
    marks: Number(input.marks ?? 2) || 2,
    negative_marks: Math.max(0, Number(input.negativeMarks ?? 0.5) || 0),
    source: (input.source || "Admin Added Practice Question").trim().slice(0, 120),
    year: input.year ? Number(input.year) : null,
    created_at: nowIso(),
  };
}

const INSERT_CUSTOM_QUESTION_SQL = `INSERT INTO custom_questions
  (exam_slug, subject, chapter, topic, difficulty, question_type, language, question, options_json, correct_answer, explanation, marks, negative_marks, source, year, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

export async function createCustomQuestion(input: CustomQuestionInput): Promise<string | number> {
  const record = prepareCustomQuestion(input);
  const service = getServiceSupabase();
  if (service) {
    const { data, error } = await service
      .from("custom_questions")
      .insert(record)
      .select("id")
      .single();
    if (error || !data) throw new Error(error?.message || "Could not save question to Supabase.");
    return String((data as { id: string }).id);
  }
  const db = getDb();
  const res = db
    .prepare(INSERT_CUSTOM_QUESTION_SQL)
    .run(
      record.exam_slug,
      record.subject,
      record.chapter,
      record.topic,
      record.difficulty,
      record.question_type,
      record.language,
      record.question,
      record.options_json,
      record.correct_answer,
      record.explanation,
      record.marks,
      record.negative_marks,
      record.source,
      record.year,
      record.created_at,
    );
  return Number(res.lastInsertRowid);
}

/** Inserts many validated custom questions in one Supabase request (or one SQLite transaction). */
export async function createCustomQuestions(inputs: CustomQuestionInput[]): Promise<number> {
  if (inputs.length === 0) return 0;
  const records = inputs.map(prepareCustomQuestion);
  const service = getServiceSupabase();
  if (service) {
    const { data, error } = await service.from("custom_questions").insert(records).select("id");
    if (error) throw new Error(error.message || "Could not save questions to Supabase.");
    return Array.isArray(data) ? data.length : records.length;
  }
  const db = getDb();
  const insert = db.prepare(INSERT_CUSTOM_QUESTION_SQL);
  db.exec("BEGIN");
  try {
    for (const record of records) {
      insert.run(
        record.exam_slug,
        record.subject,
        record.chapter,
        record.topic,
        record.difficulty,
        record.question_type,
        record.language,
        record.question,
        record.options_json,
        record.correct_answer,
        record.explanation,
        record.marks,
        record.negative_marks,
        record.source,
        record.year,
        record.created_at,
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return records.length;
}

export async function deleteCustomQuestion(id: string | number): Promise<boolean> {
  const rawId = String(id).trim();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawId);
  if (isUuid) {
    const service = getServiceSupabase();
    if (!service) return false;
    const { data, error } = await service.from("custom_questions").delete().eq("id", rawId).select("id");
    if (error) {
      console.error("Supabase custom_questions delete failed:", error.message);
      return false;
    }
    return Array.isArray(data) && data.length > 0;
  }
  const numericId = Number(rawId);
  if (!Number.isInteger(numericId) || numericId <= 0) return false;
  const db = getDb();
  const res = db.prepare("DELETE FROM custom_questions WHERE id = ?").run(numericId);
  return Number(res.changes) > 0;
}

export function updateReportStatus(id: number, status: "open" | "reviewed" | "resolved"): boolean {
  const db = getDb();
  const res = db.prepare("UPDATE question_reports SET status = ? WHERE id = ?").run(status, id);
  return Number(res.changes) > 0;
}

export function createMockTestPaper(input: {
  examSlug: string;
  title: string;
  description: string;
  durationMinutes: number;
  positiveMarks: number;
  negativeMarks: number;
  difficulty: string;
  questionCount: number;
}): number {
  const exam = getExamBySlug(input.examSlug);
  if (!exam) throw new Error("Exam not found.");
  const db = getDb();
  const count = Math.max(5, Math.min(50, Math.round(input.questionCount)));
  const qRows = db
    .prepare(
      `SELECT qq.id FROM quiz_questions qq
       JOIN quizzes q ON q.id = qq.quiz_id
       WHERE q.exam_id = ?
       ORDER BY RANDOM()
       LIMIT ?`,
    )
    .all(exam.id, count) as Array<{ id: number }>;
  const ids = qRows.map((row) => row.id);
  if (ids.length === 0) throw new Error("No questions available for this exam.");
  const baseSlug = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
  const slug = `${baseSlug}-${Date.now().toString(36)}`;
  const res = db
    .prepare(
      `INSERT INTO mock_test_papers
       (slug, exam_id, title, description, duration_minutes, positive_marks, negative_marks, total_questions, difficulty, language, question_ids_json, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'English', ?, 1, ?)`,
    )
    .run(
      slug,
      exam.id,
      input.title.trim().slice(0, 140),
      input.description.trim().slice(0, 400),
      Math.max(5, Math.min(180, Math.round(input.durationMinutes))),
      Math.max(0.5, Math.min(10, Number(input.positiveMarks) || 2)),
      Math.max(0, Math.min(5, Number(input.negativeMarks) || 0)),
      ids.length,
      ["Easy", "Moderate", "Hard"].includes(input.difficulty) ? input.difficulty : "Moderate",
      JSON.stringify(ids),
      nowIso(),
    );
  return Number(res.lastInsertRowid);
}
