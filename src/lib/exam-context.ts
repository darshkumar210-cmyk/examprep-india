import { DEFAULT_EXAM_SLUG, examConfigById, examConfigBySlug, examData } from "./data/exams";
import { getAllExams, getExamBySlug } from "./queries";
import type { ExamConfig, ExamRow } from "./types";

export type SearchParamsRecord = Record<string, string | string[] | undefined>;

export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function getExamContext(slug?: string | null): { exam: ExamRow; config: ExamConfig } {
  const wanted = (slug ?? "").trim();
  const baseConfig = examConfigBySlug(wanted) ?? examConfigBySlug(DEFAULT_EXAM_SLUG) ?? examData[0];
  const exam = getExamBySlug(baseConfig.slug) ?? getAllExams()[0];
  return { exam, config: examConfigById(exam.id) ?? baseConfig };
}

export function getScopedExam(slug: string): { exam: ExamRow; config: ExamConfig } | null {
  const config = examConfigBySlug(slug);
  if (!config) return null;
  const exam = getExamBySlug(slug);
  if (!exam) return null;
  return { exam, config: examConfigById(exam.id) ?? config };
}

export function examOptions(): Array<{ slug: string; name: string }> {
  return examData.map((exam) => ({ slug: exam.slug, name: exam.name }));
}

export function examCrumbs(exam: Pick<ExamRow, "name" | "slug">, ...extra: Array<{ label: string; href?: string }>) {
  return [{ label: "Exams", href: "/exams" }, { label: exam.name, href: `/exams/${exam.slug}` }, ...extra];
}
