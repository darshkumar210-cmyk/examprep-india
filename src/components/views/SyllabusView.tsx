import Link from "next/link";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { ExamSelect } from "@/components/ExamSelect";
import { PageHeader } from "@/components/PageHeader";
import { SyllabusAccordion } from "@/components/SyllabusAccordion";
import { examCrumbs, examOptions } from "@/lib/exam-context";
import { subjectOptions } from "@/lib/data/exams";
import type { ExamConfig, ExamRow } from "@/lib/types";
import { cardClass } from "@/lib/ui";

export function SyllabusView({
  exam,
  config,
  mode,
}: {
  exam: ExamRow;
  config: ExamConfig;
  mode: "shared" | "scoped";
}) {
  const subjects = subjectOptions(config);
  const sectionCount = config.syllabus.length;
  const paperCount = new Set(config.syllabus.map((section) => section.paper)).size;
  const topicCount = new Set(config.syllabus.flatMap((section) => section.topics)).size;

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(exam, { label: "Syllabus" })}
        eyebrow="Syllabus"
        title={`${exam.name} Syllabus 2027 – Papers, Subjects & Topics`}
        description={`The complete ${exam.name} syllabus, broken into papers and subjects. Filter by subject and expand each section to see every topic you need to cover.`}
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-500 sm:inline dark:text-slate-400">
            Exam
          </span>
          <ExamSelect
            exams={examOptions()}
            value={exam.slug}
            mode={mode === "scoped" ? "path" : "query"}
            basePath="/syllabus"
            suffix="/syllabus"
            ariaLabel="Change exam for syllabus"
            className="relative min-w-0 flex-1 sm:w-64 sm:flex-none"
          />
        </div>
      </PageHeader>
      <ExamSectionNav examSlug={exam.slug} active="syllabus" />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className={`${cardClass} p-4`}>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Papers & stages
              </dt>
              <dd className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{paperCount}</dd>
            </div>
            <div className={`${cardClass} p-4`}>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Subjects & sections
              </dt>
              <dd className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{sectionCount}</dd>
            </div>
            <div className={`${cardClass} p-4`}>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Unique topics
              </dt>
              <dd className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{topicCount}</dd>
            </div>
          </dl>

          <h2 className="mt-9 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            Full syllabus by paper and subject
          </h2>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Use the subject buttons to focus on one area. Select a section to open its topic list. The same subject can
            appear in more than one paper, so both versions are shown separately.
          </p>

          <div className="mt-5">
            <SyllabusAccordion sections={config.syllabus} subjects={subjects} />
          </div>

          <div className={`${cardClass} mt-8 p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400`}>
            <p>
              <strong className="font-semibold text-slate-900 dark:text-white">Syllabus note:</strong> This page follows
              the latest available pattern for {exam.name}. {config.conductingBody} can add or remove topics in the
              official notification. Always download and check the official syllabus PDF before you apply. Next, build
              a weekly routine with the{" "}
              <Link
                href={`/exams/${exam.slug}/study-plan`}
                className="font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
              >
                {exam.short_name} study plan
              </Link>{" "}
              or practise the{" "}
              <Link
                href={`/exams/${exam.slug}/pyqs`}
                className="font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
              >
                previous year questions
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
