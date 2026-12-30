import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { PageHeader } from "@/components/PageHeader";
import { PracticeBankClient } from "@/components/PracticeBankClient";
import { examCrumbs, examOptions, getScopedExam } from "@/lib/exam-context";
import { SITE_NAME } from "@/lib/metadata";
import { slugify } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string; subject: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, subject } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  const matched = context.config.subjects.find((s) => s.slug === subject || slugify(s.name) === subject);
  const label = matched?.name || subject.replace(/-/g, " ");
  return {
    title: `${context.exam.short_name} ${label} Practice | ${SITE_NAME}`,
    description: `Practice ${label} questions for ${context.exam.name} with step-by-step explanations.`,
  };
}

export default async function ExamSubjectPracticePage({ params }: Props) {
  const { slug, subject } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();

  const matched = context.config.subjects.find((s) => s.slug === subject || slugify(s.name) === subject);
  const subjectLabel = matched?.name || subject.replace(/-/g, " ");

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(
          context.exam,
          { label: "Practice", href: `/exams/${context.exam.slug}/practice` },
          { label: subjectLabel },
        )}
        eyebrow="Subject Practice"
        title={`${context.exam.short_name} — ${subjectLabel}`}
        description={`Targeted practice questions for ${subjectLabel} aligned with the ${context.exam.name} syllabus.`}
      />
      <ExamSectionNav examSlug={context.exam.slug} active="quizzes" />
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <PracticeBankClient
            exams={examOptions()}
            initialExam={context.exam.slug}
            initialSubject={subjectLabel}
          />
        </div>
      </section>
    </>
  );
}
