import type { Metadata } from "next";
import { ExamComparison, type CompareExam } from "@/components/ExamComparison";
import { PageHeader } from "@/components/PageHeader";
import { firstParam, type SearchParamsRecord } from "@/lib/exam-context";
import { examData } from "@/lib/data/exams";
import { pageMetadata } from "@/lib/metadata";
import {
  getAllExams,
  getCutoffs,
  getMockTests,
  getQuizSummaries,
} from "@/lib/queries";
import { cardClass } from "@/lib/ui";
import { formatCutoffScore } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Compare Exams 2027 – Side-by-Side Comparison Tool",
  description:
    "Compare any 2 or 3 Indian competitive exams side by side: next exam date, difficulty, average applicants, exam pattern, eligibility, subjects and latest cutoff snapshot.",
  path: "/compare",
  keywords: ["compare exams", "SSC CGL vs IBPS PO", "exam comparison tool India", "competitive exams comparison 2027"],
});

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const examRows = getAllExams();
  const rowById = new Map(examRows.map((exam) => [exam.id, exam]));

  const compareExams: CompareExam[] = examData
    .map((config) => {
      const exam = rowById.get(config.id);
      if (!exam) return null;
      const cutoffs = getCutoffs(exam.id);
      const latestYear = cutoffs.reduce((max, row) => Math.max(max, row.year), 0);
      const urCutoff = cutoffs.find((row) => row.year === latestYear && row.category === "UR");
      const firstStage = config.pattern[0];
      const patternBits = [
        firstStage?.questions ? `${firstStage.questions} questions` : null,
        firstStage?.marks ? `${firstStage.marks} marks` : null,
        firstStage?.duration ? firstStage.duration : null,
      ].filter(Boolean);
      const compareExam: CompareExam = {
        slug: exam.slug,
        name: exam.name,
        logo_url: exam.logo_url,
        next_exam_date: exam.next_exam_date,
        difficulty_level: exam.difficulty_level,
        avg_applicants: exam.avg_applicants,
        category: exam.category,
        conductingBody: config.conductingBody,
        stageSummary: config.pattern.map((stage, index) => `${index + 1}. ${stage.paper}`).join(" → "),
        patternSummary: firstStage
          ? `${patternBits.join(", ")}. ${firstStage.mode.split("(")[0].trim()}.`
          : "Pattern details in the official notification.",
        eligibilitySummary: `${config.eligibility[0]} ${config.eligibility[1]}`,
        subjectsSummary: config.subjects.map((subject) => subject.name).join(", "),
        cutoffSummary: urCutoff
          ? `${latestYear} UR cutoff: ${formatCutoffScore(urCutoff.cutoff_score)} / ${config.cutoff.maxMarks} (${urCutoff.paper})`
          : "Cutoff data not available",
        quizCount: getQuizSummaries(exam.id).length,
        freeMockCount: getMockTests(exam.id).filter((mock) => mock.price === 0).length,
      };
      return compareExam;
    })
    .filter((exam): exam is CompareExam => exam !== null);

  const rawExams = firstParam(params.exams);
  const requested = rawExams
    ? rawExams
        .split(",")
        .map((slug) => slug.trim())
        .filter(Boolean)
    : [];
  const initialSelected = requested.length
    ? requested.filter((slug) => compareExams.some((exam) => exam.slug === slug)).slice(0, 3)
    : ["ssc-cgl", "ibps-po"];

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Compare Exams" }]}
        eyebrow="Comparison Tool"
        title="Compare exams side by side"
        description="Choose 2 or 3 exams and compare dates, difficulty, applicants, pattern, eligibility, subjects and cutoff snapshots in one table. You can also share the comparison link."
      />

      <section className="py-8 sm:py-10">
        <div className="wrap">
          <ExamComparison exams={compareExams} initialSelected={initialSelected} />

          <div className={`${cardClass} mt-8 p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">How to use this tool</h2>
            <ul className="mt-3 grid gap-3 text-sm leading-relaxed text-slate-600 sm:grid-cols-3 dark:text-slate-400">
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Start with your goal</strong>
                Pick exams that lead to the career you want, not just the ones with the highest applicant numbers.
              </li>
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Check the overlap</strong>
                If two exams share subjects, you can prepare a common core and add exam-specific topics later.
              </li>
              <li className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <strong className="block font-semibold text-slate-900 dark:text-white">Plan around dates</strong>
                Look at the next exam date and work backwards to set your syllabus deadline and mock schedule.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
