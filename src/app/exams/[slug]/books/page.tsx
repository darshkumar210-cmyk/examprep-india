import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BooksView } from "@/components/views/BooksView";
import { getScopedExam } from "@/lib/exam-context";
import { booksMetadata } from "@/lib/section-metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  return booksMetadata(context.exam);
}

export default async function ExamBooksPage({ params }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();
  return <BooksView exam={context.exam} config={context.config} mode="scoped" />;
}
