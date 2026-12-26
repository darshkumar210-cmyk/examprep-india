import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SyllabusView } from "@/components/views/SyllabusView";
import { getScopedExam } from "@/lib/exam-context";
import { syllabusMetadata } from "@/lib/section-metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  return syllabusMetadata(context.exam);
}

export default async function ExamSyllabusPage({ params }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();
  return <SyllabusView exam={context.exam} config={context.config} mode="scoped" />;
}
