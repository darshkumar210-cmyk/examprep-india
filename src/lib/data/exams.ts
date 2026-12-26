import type { ExamConfig, ExamSubject } from "@/lib/types";
import { bankPoExams } from "./bank-po";
import { bankClerkExams } from "./bank-clerk";
import { defenceExams } from "./defence";
import { managementLawExams } from "./management-law";
import { scienceExams } from "./science";
import { sscExams } from "./ssc";
import { upscCseExam } from "./upsc-cse";

export const examData: ExamConfig[] = [
  ...sscExams,
  ...bankPoExams,
  ...bankClerkExams,
  ...defenceExams,
  ...scienceExams,
  ...managementLawExams,
  upscCseExam,
].sort((a, b) => a.id - b.id);

export const examConfigBySlug = (slug: string): ExamConfig | undefined =>
  examData.find((exam) => exam.slug === slug);

export const examConfigById = (id: number): ExamConfig | undefined =>
  examData.find((exam) => exam.id === id);

export const DEFAULT_EXAM_SLUG = "ssc-cgl";

export function findQuizSubject(exam: ExamConfig, subjectSlug: string): ExamSubject | undefined {
  return exam.subjects.find((subject) => subject.slug === subjectSlug);
}

export function subjectOptions(exam: ExamConfig): string[] {
  return Array.from(new Set(exam.syllabus.map((item) => item.subject)));
}

export function formatApplicants(count: number): string {
  if (count >= 10000000) return `${(count / 10000000).toFixed(1).replace(/\.0$/, "")} crore`;
  if (count >= 100000) return `${(count / 100000).toFixed(1).replace(/\.0$/, "")} lakh`;
  if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
  return String(count);
}

export function formatINR(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}
