import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MockTestsView } from "@/components/views/MockTestsView";
import { getScopedExam } from "@/lib/exam-context";
import { mockTestsMetadata } from "@/lib/section-metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  return mockTestsMetadata(context.exam);
}

export default async function ExamMockTestsPage({ params }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();
  return <MockTestsView exam={context.exam} config={context.config} mode="scoped" />;
}
