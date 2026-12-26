import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizzesView } from "@/components/views/QuizzesView";
import { getScopedExam } from "@/lib/exam-context";
import { quizzesMetadata } from "@/lib/section-metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  return quizzesMetadata(context.exam);
}

export default async function ExamQuizzesPage({ params }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();
  return <QuizzesView exam={context.exam} config={context.config} mode="scoped" />;
}
