import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PyqsView } from "@/components/views/PyqsView";
import { firstParam, getScopedExam, type SearchParamsRecord } from "@/lib/exam-context";
import { getPyqFilterMeta, getPyqs } from "@/lib/queries";
import { pyqsMetadata } from "@/lib/section-metadata";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParamsRecord>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  return pyqsMetadata(context.exam);
}

export default async function ExamPreviousYearPapersPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();

  const search = await searchParams;
  const meta = getPyqFilterMeta(context.exam.id);
  const rawSubject = firstParam(search.subject);
  const subject = meta.subjects.find((item) => item.label === rawSubject)?.label;
  const rawYear = Number(firstParam(search.year));
  const year = meta.years.includes(rawYear) ? rawYear : undefined;
  const rawDifficulty = firstParam(search.difficulty);
  const difficulty = meta.difficulties.includes(rawDifficulty ?? "") ? rawDifficulty : undefined;
  const filters = { subject, year, difficulty };
  const pyqs = getPyqs({ examId: context.exam.id, ...filters });

  return (
    <PyqsView
      exam={context.exam}
      config={context.config}
      meta={meta}
      pyqs={pyqs}
      current={filters}
      mode="scoped"
    />
  );
}
