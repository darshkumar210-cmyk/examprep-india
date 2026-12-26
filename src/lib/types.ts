export type Category = "UR" | "OBC" | "SC" | "ST";
export type DifficultyLevel = "Easy" | "Moderate" | "Hard";

export interface ExamSubject {
  name: string;
  slug: string;
  /** Key into the quiz question bank. */
  bank: string;
}

export interface SyllabusSection {
  paper: string;
  subject: string;
  topics: string[];
}

export interface ExamPatternStage {
  paper: string;
  mode: string;
  duration: string;
  questions: number;
  marks: number;
  sections: string[];
}

export interface CutoffMeta {
  paper: string;
  maxMarks: number;
  base: Record<Category, number>;
  trend: number;
}

export interface ExamConfig {
  id: number;
  name: string;
  shortName: string;
  slug: string;
  category: string;
  nextExamDate: string;
  difficulty: string;
  avgApplicants: number;
  description: string;
  logoUrl: string;
  notificationTitle?: string;
  notificationPublishedAt?: string;
  conductingBody: string;
  eligibility: string[];
  subjects: ExamSubject[];
  pattern: ExamPatternStage[];
  syllabus: SyllabusSection[];
  cutoff: CutoffMeta;
  strategy: string[];
  mistakes: string[];
}

export interface ExamRow {
  id: number;
  name: string;
  slug: string;
  next_exam_date: string;
  difficulty_level: string;
  avg_applicants: number;
  description: string;
  logo_url: string;
  short_name: string;
  category: string;
  notification_title: string | null;
  notification_published_at: string | null;
}

export interface ArticleRow {
  id: number;
  title: string;
  slug: string;
  content: string;
  category: string;
  author: string;
  published_date: string;
  views: number;
  exam_ids: number[];
}

export interface PyqRow {
  id: number;
  question: string;
  subject: string;
  exam_id: number;
  year: number;
  difficulty: string;
  answer: string;
  explanation: string;
}

export interface BookRow {
  id: number;
  subject: string;
  title: string;
  author: string;
  price: number;
  rating: number;
  url: string;
  exam_ids: number[];
}

export interface MockTestRow {
  id: number;
  name: string;
  provider: string;
  price: number;
  num_tests: number;
  features: string;
  url: string;
  exam_ids: number[];
}

export interface CutoffRow {
  id: number;
  exam_id: number;
  year: number;
  category: string;
  paper: string;
  cutoff_score: number;
  total_applicants: number;
}

export interface StudyPlanRow {
  id: number;
  exam_id: number;
  title: string;
  duration_weeks: number;
  week_number: number;
  content: string;
  subject: string;
}

export interface QuizRow {
  id: number;
  exam_id: number;
  subject: string;
  title: string;
  num_questions: number;
}

export interface QuizQuestionRow {
  id: number;
  quiz_id: number;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

export interface QuizAttemptRow {
  id: number;
  user_id: number;
  quiz_id: number;
  score: number;
  total: number;
  completed_at: string;
}

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password: string | null;
  created_at: string;
}

export interface BookmarkRow {
  id: number;
  user_id: number;
  article_id: number | null;
  pyq_id: number | null;
  created_at: string;
}
