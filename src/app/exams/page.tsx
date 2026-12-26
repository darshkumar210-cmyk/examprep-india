import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GitCompareArrows } from "lucide-react";
import { ExamCard } from "@/components/ExamCard";
import { PageHeader } from "@/components/PageHeader";
import { examData } from "@/lib/data/exams";
import { pageMetadata } from "@/lib/metadata";
import { getAllExams } from "@/lib/queries";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Exams Hub 2027 – Explore 18 Competitive Exams",
  description:
    "Explore 18 Indian competitive exams in one place: SSC CGL, SSC CHSL, SSC MTS, RBI Grade B, IBPS PO, IBPS Clerk, SBI PO, SBI Clerk, UPSC CDS, NDA, AFCAT, NEET UG, JEE Main, CAT, CLAT, CUET UG, GATE and UPSC Civil Services.",
  path: "/exams",
  keywords: [
    "competitive exams in India",
    "list of government exams 2027",
    "SSC CGL",
    "IBPS PO",
    "UPSC Civil Services",
    "NEET UG",
    "JEE Main",
  ],
});

export default function ExamsHubPage() {
  const exams = getAllExams();
  const categories = Array.from(new Set(examData.map((exam) => exam.category)));

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Exams" }]}
        eyebrow="Exams Hub"
        title="Explore 18 exams in one place"
        description={`From SSC and banking to defence, medical, engineering, law and civil services. Pick an exam to see its date, eligibility, pattern, syllabus, free resources and preparation tips.`}
      >
        <Link href="/compare" className={btnPrimary}>
          <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
          Compare exams
        </Link>
      </PageHeader>

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                All {exams.length} exams
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Across {categories.length} streams: {categories.join(", ")}. A “New Notification” badge means a recent
                update is available for that exam.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {exams.map((exam) => (
              <ExamCard key={exam.id} exam={exam} />
            ))}
          </div>

          <div className={`${cardClass} mt-10 flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6`}>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Not sure which exam to pick?
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Put two or three exams side by side. Compare next exam dates, difficulty, average applicants, pattern,
                eligibility, main subjects and cutoff snapshots.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link href="/compare" className={btnPrimary}>
                <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                Open comparison tool
              </Link>
              <Link href="/blog/exam-calendar-2027-key-dates" className={btnSecondary}>
                View 2027 calendar
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
