import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudyPlanView } from "@/components/views/StudyPlanView";
import { getScopedExam } from "@/lib/exam-context";
import { studyPlanMetadata } from "@/lib/section-metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  return studyPlanMetadata(context.exam);
}

export default async function ExamStudyPlanPage({ params }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();
  return <StudyPlanView exam={context.exam} config={context.config} mode="scoped" />;
}
