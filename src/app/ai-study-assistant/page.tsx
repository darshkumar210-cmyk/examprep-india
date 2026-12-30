import type { Metadata } from "next";
import { AiAssistantClient } from "@/components/AiAssistantClient";
import { PageHeader } from "@/components/PageHeader";
import { examOptions } from "@/lib/exam-context";
import { SITE_NAME } from "@/lib/metadata";

export const metadata: Metadata = {
  title: `AI Study Assistant | ${SITE_NAME}`,
  description:
    "Solve doubts, generate custom practice quizzes, create revision notes, flashcards, study plans, and get feedback on written answers in English or Hindi.",
};

export default function AiStudyAssistantPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "AI Study Assistant" }]}
        eyebrow="Smart Study Tools"
        title="AI Study Assistant"
        description="Use server-side study tools for step-by-step doubts, custom practice quizzes, revision notes, flashcards, weekly planners, and answer feedback in English or Hindi."
      />
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <AiAssistantClient exams={examOptions()} />
        </div>
      </section>
    </>
  );
}
