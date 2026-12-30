import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DailyPracticeClient } from "@/components/DailyPracticeClient";
import { PageHeader } from "@/components/PageHeader";
import { SITE_NAME } from "@/lib/metadata";
import { getDailyPracticeQuestions } from "@/lib/mock-engine";
import { btnSecondary } from "@/lib/ui";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Daily Practice Challenge | ${SITE_NAME}`,
  description:
    "Attempt a curated daily set of 10 competitive exam practice questions with instant accuracy scoring, detailed explanations, and dashboard tracking.",
};

export default function DailyPracticePage() {
  const dateLabel = new Date().toISOString().slice(0, 10);
  const questions = getDailyPracticeQuestions(10);

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Practice", href: "/practice" }, { label: "Daily Practice" }]}
        eyebrow="Daily Routine"
        title="Daily Practice Set"
        description="Build exam consistency with 10 fresh practice questions every day covering aptitude, reasoning, general awareness, and core subjects."
      >
        <Link href="/mock-tests" className={btnSecondary}>
          Full Mock Tests
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHeader>
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <DailyPracticeClient dateLabel={dateLabel} questions={questions} />
        </div>
      </section>
    </>
  );
}
