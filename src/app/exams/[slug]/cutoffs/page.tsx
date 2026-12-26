import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CutoffsView } from "@/components/views/CutoffsView";
import { getScopedExam } from "@/lib/exam-context";
import { cutoffsMetadata } from "@/lib/section-metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  return cutoffsMetadata(context.exam);
}

export default async function ExamCutoffsPage({ params }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();
  return <CutoffsView exam={context.exam} config={context.config} mode="scoped" />;
}
