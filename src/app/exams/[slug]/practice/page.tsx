import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { PageHeader } from "@/components/PageHeader";
import { PracticeBankClient } from "@/components/PracticeBankClient";
import { examCrumbs, examOptions, getScopedExam } from "@/lib/exam-context";
import { SITE_NAME } from "@/lib/metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  return {
    title: `${context.exam.name} Practice Questions | ${SITE_NAME}`,
    description: `Practice ${context.exam.short_name} multiple-choice questions by subject and difficulty with instant explanations.`,
  };
}

export default async function ExamPracticePage({ params }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(context.exam, { label: "Practice" })}
        eyebrow="Practice"
        title={`${context.exam.name} Practice Bank`}
        description={`Drill subject-wise editorial MCQs tailored to ${context.exam.short_name} with instant answers, explanations, and bookmarking.`}
      />
      <ExamSectionNav examSlug={context.exam.slug} active="quizzes" />
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <PracticeBankClient exams={examOptions()} initialExam={context.exam.slug} />
        </div>
      </section>
    </>
  );
}
