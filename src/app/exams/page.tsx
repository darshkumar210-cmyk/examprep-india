import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, ShieldCheck } from "lucide-react";
import { ExamCard } from "@/components/ExamCard";
import { PageHeader } from "@/components/PageHeader";
import { verifiedExamData } from "@/lib/data/verified-exams";
import { examData } from "@/lib/data/exams";
import { pageMetadata } from "@/lib/metadata";
import { getAllExams } from "@/lib/queries";
import { badgeClass, btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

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

          <div className="mt-12">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  Bihar exam guides
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  Verified guides for Bihar exams. Every date, rule and vacancy comes from official sources, with the
                  source link and last-checked date shown on each page.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {verifiedExamData.map((exam) => (
                <Link
                  key={exam.slug}
                  href={`/exams/${exam.slug}`}
                  className={`${cardClass} group p-5 transition hover:border-indigo-400 dark:hover:border-indigo-600`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`${badgeClass} bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300`}>
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      Official-source verified
                    </span>
                    <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                      {exam.category}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{exam.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{exam.description}</p>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{exam.status}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                    Open verified guide
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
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
