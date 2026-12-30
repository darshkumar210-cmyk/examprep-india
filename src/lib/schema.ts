export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS exams (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  next_exam_date TEXT NOT NULL,
  difficulty_level TEXT NOT NULL,
  avg_applicants INTEGER NOT NULL,
  description TEXT NOT NULL,
  logo_url TEXT NOT NULL,
  short_name TEXT NOT NULL,
  category TEXT NOT NULL,
  notification_title TEXT,
  notification_published_at TEXT
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  author TEXT NOT NULL,
  published_date TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  exam_ids TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS pyqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  subject TEXT NOT NULL,
  exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  difficulty TEXT NOT NULL,
  answer TEXT NOT NULL,
  explanation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price INTEGER NOT NULL,
  rating REAL NOT NULL,
  url TEXT NOT NULL,
  exam_ids TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS mock_tests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  provider TEXT NOT NULL,
  price INTEGER NOT NULL,
  num_tests INTEGER NOT NULL,
  features TEXT NOT NULL,
  url TEXT NOT NULL,
  exam_ids TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS cutoffs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  category TEXT NOT NULL,
  paper TEXT NOT NULL,
  cutoff_score REAL NOT NULL,
  total_applicants INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS study_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  duration_weeks INTEGER NOT NULL,
  week_number INTEGER NOT NULL,
  content TEXT NOT NULL,
  subject TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS quizzes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  num_questions INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options TEXT NOT NULL,
  correct_answer INTEGER NOT NULL,
  explanation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  completed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  article_id INTEGER REFERENCES articles(id) ON DELETE CASCADE,
  pyq_id INTEGER REFERENCES pyqs(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS magic_tokens (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_date DESC);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_pyqs_exam ON pyqs(exam_id, year, subject);
CREATE INDEX IF NOT EXISTS idx_cutoffs_exam ON cutoffs(exam_id, year, category);
CREATE INDEX IF NOT EXISTS idx_study_plans_exam ON study_plans(exam_id, duration_weeks, week_number);
CREATE INDEX IF NOT EXISTS idx_quizzes_exam ON quizzes(exam_id);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz ON quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON quiz_attempts(user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bookmarks_user_article ON bookmarks(user_id, article_id) WHERE article_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_bookmarks_user_pyq ON bookmarks(user_id, pyq_id) WHERE pyq_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS mock_test_papers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  positive_marks REAL NOT NULL DEFAULT 2,
  negative_marks REAL NOT NULL DEFAULT 0.5,
  total_questions INTEGER NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Moderate',
  language TEXT NOT NULL DEFAULT 'English',
  question_ids_json TEXT NOT NULL DEFAULT '[]',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mock_test_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_uid TEXT NOT NULL UNIQUE,
  test_id INTEGER NOT NULL REFERENCES mock_test_papers(id) ON DELETE CASCADE,
  user_id TEXT,
  user_email TEXT,
  answers_json TEXT NOT NULL,
  score REAL NOT NULL,
  max_marks REAL NOT NULL,
  correct_count INTEGER NOT NULL,
  incorrect_count INTEGER NOT NULL,
  unanswered_count INTEGER NOT NULL,
  accuracy REAL NOT NULL,
  time_taken_seconds INTEGER NOT NULL,
  subject_breakdown_json TEXT NOT NULL,
  submitted_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_slug TEXT NOT NULL,
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL DEFAULT 'General',
  topic TEXT NOT NULL DEFAULT 'Core Concept',
  difficulty TEXT NOT NULL DEFAULT 'Moderate',
  question_type TEXT NOT NULL DEFAULT 'mcq',
  language TEXT NOT NULL DEFAULT 'en',
  question TEXT NOT NULL,
  options_json TEXT NOT NULL,
  correct_answer INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  marks REAL NOT NULL DEFAULT 2,
  negative_marks REAL NOT NULL DEFAULT 0.5,
  source TEXT NOT NULL DEFAULT 'Editorial Practice Bank',
  year INTEGER,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS question_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_type TEXT NOT NULL,
  question_id TEXT NOT NULL,
  exam_slug TEXT,
  reason TEXT NOT NULL,
  details TEXT,
  reporter_uid TEXT,
  reporter_email TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  href TEXT,
  is_verified INTEGER NOT NULL DEFAULT 0,
  published_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_mock_papers_exam ON mock_test_papers(exam_id, is_active);
CREATE INDEX IF NOT EXISTS idx_mock_attempts_test ON mock_test_attempts(test_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_mock_attempts_user ON mock_test_attempts(user_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_custom_questions_exam ON custom_questions(exam_slug, subject, difficulty);
CREATE INDEX IF NOT EXISTS idx_question_reports_status ON question_reports(status, created_at DESC);
`;
