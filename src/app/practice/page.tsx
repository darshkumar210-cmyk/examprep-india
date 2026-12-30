import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { PracticeBankClient } from "@/components/PracticeBankClient";
import { examOptions, firstParam, type SearchParamsRecord } from "@/lib/exam-context";
import { SITE_NAME } from "@/lib/metadata";

export const metadata: Metadata = {
  title: `Chapter-Wise Practice Question Bank | ${SITE_NAME}`,
  description:
    "Practice exam-focused multiple-choice questions filtered by exam, subject, difficulty, and keyword with instant explanations and bookmarking.",
};

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const initialExam = firstParam(params.exam) || "all";
  const initialSubject = firstParam(params.subject) || "all";

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Practice" }]}
        eyebrow="Question Bank"
        title="Chapter-Wise Practice"
        description="Filter editorial practice questions across competitive exams by subject, difficulty, or keyword. Review instant solutions and bookmark tricky items for revision."
      />
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <PracticeBankClient
            exams={examOptions()}
            initialExam={initialExam}
            initialSubject={initialSubject}
          />
        </div>
      </section>
    </>
  );
}
