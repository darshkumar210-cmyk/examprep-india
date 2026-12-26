import { ExamSectionNav } from "@/components/ExamSectionNav";
import { ExamSelect } from "@/components/ExamSelect";
import { PageHeader } from "@/components/PageHeader";
import { StudyPlanTabs, type PlanItem } from "@/components/StudyPlanTabs";
import { examCrumbs, examOptions } from "@/lib/exam-context";
import { getStudyPlans } from "@/lib/queries";
import type { ExamConfig, ExamRow, StudyPlanRow } from "@/lib/types";
import { cardClass } from "@/lib/ui";

export function StudyPlanView({
  exam,
  config,
  mode,
}: {
  exam: ExamRow;
  config: ExamConfig;
  mode: "shared" | "scoped";
}) {
  const toItems = (rows: StudyPlanRow[]): PlanItem[] =>
    rows.map((row) => ({
      week_number: row.week_number,
      title: row.title,
      content: row.content,
      subject: row.subject,
    }));
  const plans6 = toItems(getStudyPlans(exam.id, 26));
  const plans3 = toItems(getStudyPlans(exam.id, 13));

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(exam, { label: "Study Plan" })}
        eyebrow="Study Plan"
        title={`${exam.name} Study Plan 2027 – 6-Month & 3-Month Weekly Schedule`}
        description={`A ready-to-use week-by-week plan for ${exam.name}. Pick a 6-month or 3-month timeline, see what to study each week and download the full plan as a PDF.`}
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-500 sm:inline dark:text-slate-400">
            Exam
          </span>
          <ExamSelect
            exams={examOptions()}
            value={exam.slug}
            mode={mode === "scoped" ? "path" : "query"}
            basePath="/study-plan"
            suffix="/study-plan"
            ariaLabel="Change exam for study plan"
            className="relative min-w-0 flex-1 sm:w-64 sm:flex-none"
          />
        </div>
      </PageHeader>
      <ExamSectionNav examSlug={exam.slug} active="study-plan" />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="max-w-3xl">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Weekly breakdown
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Every week focuses on one main subject and one secondary subject. The 6-month plan builds foundations
                slowly; the 3-month plan moves to practice and mocks sooner. Choose the one that fits your remaining
                time.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <StudyPlanTabs examSlug={exam.slug} plans6={plans6} plans3={plans3} />
          </div>

          <div className={`${cardClass} mt-8 p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              How to use this plan
            </h2>
            <ul className="mt-3 grid gap-3 text-sm leading-relaxed text-slate-600 sm:grid-cols-3 dark:text-slate-400">
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Keep one buffer day</strong>
                Use it for pending topics, weaker subjects or rest. A plan you can repeat matters more than a perfect
                weekly list.
              </li>
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Take the weekly test</strong>
                A sectional or full mock every week shows what the week actually taught you. Spend equal time on its
                analysis.
              </li>
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Follow your exam pattern</strong>
                {" "}
                {config.conductingBody} can change dates or pattern. Check the official notification and adjust the plan,
                not the habit.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
