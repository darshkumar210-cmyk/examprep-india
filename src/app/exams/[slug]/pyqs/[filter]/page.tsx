import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PyqsView } from "@/components/views/PyqsView";
import { getScopedExam } from "@/lib/exam-context";
import { parsePyqFilter } from "@/lib/pyq-utils";
import { getPyqFilterMeta, getPyqs } from "@/lib/queries";
import { pyqsMetadata } from "@/lib/section-metadata";

type Props = { params: Promise<{ slug: string; filter: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, filter } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  const parsed = parsePyqFilter(context.exam.id, filter);
  if (!parsed) return { title: "Questions not found" };
  return pyqsMetadata(context.exam, parsed.label, parsed.slug);
}

export default async function ExamPyqFilterPage({ params }: Props) {
  const { slug, filter } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();

  const parsed = parsePyqFilter(context.exam.id, filter);
  if (!parsed) notFound();

  const meta = getPyqFilterMeta(context.exam.id);
  const pyqs = getPyqs({
    examId: context.exam.id,
    subject: parsed.subject,
    year: parsed.year,
  });

  return (
    <PyqsView
      exam={context.exam}
      config={context.config}
      meta={meta}
      pyqs={pyqs}
      current={{ subject: parsed.subject, year: parsed.year }}
      mode="scoped"
      filterLabel={parsed.label}
    />
  );
}
