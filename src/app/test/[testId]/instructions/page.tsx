import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, FileQuestion, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getMockTestPaperByIdOrSlug } from "@/lib/mock-engine";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

type Props = { params: Promise<{ testId: string }> };

export default async function TestInstructionsPage({ params }: Props) {
  const { testId } = await params;
  const paper = getMockTestPaperByIdOrSlug(testId);
  if (!paper) notFound();

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Mock Tests", href: "/mock-tests" },
          { label: paper.title },
        ]}
        eyebrow="Test Instructions"
        title={paper.title}
        description={paper.description}
      />
      <section className="py-10">
        <div className="wrap max-w-4xl space-y-6">
          <div className={`${cardClass} grid gap-4 p-6 sm:grid-cols-4`}>
            <div>
              <p className="text-xs text-slate-500">Exam</p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{paper.exam_short_name}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Questions</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                <FileQuestion className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                {paper.total_questions}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Duration</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                <Clock className="h-4 w-4 text-teal-600" aria-hidden="true" />
                {paper.duration_minutes} mins
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Marking scheme</p>
              <p className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                +{paper.positive_marks} / -{paper.negative_marks}
              </p>
            </div>
          </div>

          <div className={`${cardClass} p-6`}>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Before you begin</h2>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <li>The countdown timer starts immediately after clicking Start Test and auto-submits when time runs out.</li>
              <li>Each correct answer awards +{paper.positive_marks} marks; each incorrect answer deducts {paper.negative_marks} marks. Unanswered questions carry zero penalty.</li>
              <li>Use the Question Palette to jump between questions, Mark for Review, or Clear your selected option.</li>
              <li>Your in-progress selections are saved temporarily in this browser tab so accidental refreshes do not lose your work.</li>
              <li>Final scores and explanations are calculated strictly on the server after submission.</li>
            </ol>
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                This mock test uses the ExamPrep India editorial practice bank and is not an official conducting-body
                question paper.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/test/${paper.slug}/attempt`} className={btnPrimary}>
                Start Test Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/mock-tests" className={btnSecondary}>
                Back to Mock Tests
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
