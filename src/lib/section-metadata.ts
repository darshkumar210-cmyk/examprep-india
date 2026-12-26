import type { Metadata } from "next";
import type { ExamRow } from "@/lib/types";
import { pageMetadata } from "@/lib/metadata";

type ExamMeta = Pick<ExamRow, "name" | "slug" | "short_name">;

export function syllabusMetadata(exam: ExamMeta): Metadata {
  return pageMetadata({
    title: `${exam.name} Syllabus 2027 – Papers, Subjects & Topics`,
    description: `Full ${exam.name} syllabus for 2027, split into papers and subjects. Filter topics by subject and expand each section. Free and updated for ${exam.short_name} aspirants.`,
    path: `/exams/${exam.slug}/syllabus`,
    keywords: [`${exam.name} syllabus`, `${exam.name} syllabus 2027`, `${exam.short_name} exam pattern`],
  });
}

export function studyPlanMetadata(exam: ExamMeta): Metadata {
  return pageMetadata({
    title: `${exam.name} Study Plan 2027 – 6-Month & 3-Month Weekly Schedule`,
    description: `${exam.name} 2027 study plan with a 6-month (26 weeks) and 3-month (13 weeks) weekly breakdown. Download the full ${exam.short_name} plan as a PDF.`,
    path: `/exams/${exam.slug}/study-plan`,
    keywords: [`${exam.name} study plan`, `${exam.name} timetable`, `${exam.short_name} 3 month plan`],
  });
}

export function pyqsMetadata(exam: ExamMeta, filterLabel?: string, filterSlug?: string): Metadata {
  return pageMetadata({
    title: filterLabel
      ? `${exam.name} PYQs – ${filterLabel} with Answers & Explanations`
      : `${exam.name} Previous Year Questions (PYQs) – 2027 Practice`,
    description: filterLabel
      ? `Practice ${filterLabel} previous year questions for ${exam.name} with answers and explanations. Filter more ${exam.short_name} questions by year, subject and difficulty.`
      : `Practice ${exam.name} previous year questions with answers and explanations. Filter ${exam.short_name} PYQs by subject, year and difficulty for 2027.`,
    path: filterSlug ? `/exams/${exam.slug}/pyqs/${filterSlug}` : `/exams/${exam.slug}/pyqs`,
    keywords: [`${exam.name} PYQs`, `${exam.name} previous year questions`, `${exam.short_name} questions with answers`],
  });
}

export function booksMetadata(exam: ExamMeta): Metadata {
  return pageMetadata({
    title: `${exam.name} Book List 2027 – Best Books, Prices & Ratings`,
    description: `Best books for ${exam.name} 2027 with subject, author, price in rupees, rating and buy link. Pick the right ${exam.short_name} books without wasting money.`,
    path: `/exams/${exam.slug}/books`,
    keywords: [`${exam.name} books`, `best books for ${exam.name}`, `${exam.short_name} book list`],
  });
}

export function mockTestsMetadata(exam: ExamMeta): Metadata {
  return pageMetadata({
    title: `${exam.name} Mock Test Series 2027 – Free & Paid Comparison`,
    description: `Compare ${exam.name} mock test series for 2027 by name, provider, price, number of tests, features and link. See free and paid ${exam.short_name} test series in one table.`,
    path: `/exams/${exam.slug}/mock-tests`,
    keywords: [`${exam.name} mock test`, `${exam.name} test series`, `free ${exam.short_name} mock tests`],
  });
}

export function cutoffsMetadata(exam: ExamMeta): Metadata {
  return pageMetadata({
    title: `${exam.name} Cutoff 2024–2026 – Category-wise Cutoff Trends`,
    description: `${exam.name} cutoff scores for 2024, 2025 and 2026 across UR, OBC, SC and ST categories, with paper or tier and total applicants. Compare ${exam.short_name} cutoff trends.`,
    path: `/exams/${exam.slug}/cutoffs`,
    keywords: [`${exam.name} cutoff`, `${exam.short_name} cutoff 2026`, `${exam.name} previous year cutoff`],
  });
}

export function quizzesMetadata(exam: ExamMeta): Metadata {
  return pageMetadata({
    title: `${exam.name} Quizzes 2027 – Free Subject-wise MCQ Tests`,
    description: `Free ${exam.name} subject-wise quizzes for 2027. Take 10-question ${exam.short_name} MCQ tests and get instant answers, explanations and saved scores.`,
    path: `/exams/${exam.slug}/quizzes`,
    keywords: [`${exam.name} quiz`, `${exam.short_name} MCQ test`, `free ${exam.name} practice questions`],
  });
}
