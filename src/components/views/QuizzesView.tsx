import Link from "next/link";
import {
  ArrowRight,
  Atom,
  Brain,
  Briefcase,
  Building2,
  Calculator,
  Cpu,
  Dna,
  FlaskConical,
  Globe,
  Landmark,
  Languages,
  Map as MapIcon,
  Microscope,
  Scale,
  Sigma,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { ExamSelect } from "@/components/ExamSelect";
import { PageHeader } from "@/components/PageHeader";
import { examCrumbs, examOptions } from "@/lib/exam-context";
import { getQuizSummaries } from "@/lib/queries";
import type { ExamConfig, ExamRow } from "@/lib/types";
import { badgeClass, btnPrimary, cardClass } from "@/lib/ui";

const subjectIcons: Record<string, LucideIcon> = {
  quant: Calculator,
  reasoning: Brain,
  english: Languages,
  gk: Globe,
  maths: Sigma,
  physics: Atom,
  chemistry: FlaskConical,
  biology: Dna,
  computer: Cpu,
  economics: TrendingUp,
  management: Briefcase,
  law: Scale,
  history: Landmark,
  geography: MapIcon,
  polity: Building2,
  science: Microscope,
};

export function QuizzesView({
  exam,
  config,
  mode,
}: {
  exam: ExamRow;
  config: ExamConfig;
  mode: "shared" | "scoped";
}) {
  const summaries = getQuizSummaries(exam.id);
  const summaryBySubject = new Map(summaries.map((quiz) => [quiz.subject, quiz]));
  const items = config.subjects
    .map((subject) => ({ subject, quiz: summaryBySubject.get(subject.name) }))
    .filter((item): item is { subject: (typeof config.subjects)[number]; quiz: NonNullable<typeof item.quiz> } => Boolean(item.quiz));

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(exam, { label: "Quizzes" })}
        title={`${exam.name} Quizzes 2027 – Free Subject-wise MCQ Tests`}
        description={`Choose a subject and take a 10-question ${exam.short_name} quiz. Submit to see your score, the correct answers and a clear explanation for every question. No account needed.`}
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-500 sm:inline dark:text-slate-400">
            Exam
          </span>
          <ExamSelect
            exams={examOptions()}
            value={exam.slug}
            mode={mode === "scoped" ? "path" : "query"}
            basePath="/quizzes"
            suffix="/quizzes"
            ariaLabel="Change exam for quizzes"
            className="relative min-w-0 flex-1 sm:w-64 sm:flex-none"
          />
        </div>
      </PageHeader>
      <ExamSectionNav examSlug={exam.slug} active="quizzes" />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Choose a subject
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {items.length} subject quiz{items.length === 1 ? "" : "zes"} for {config.shortName}. Each quiz has 10
              questions, no negative marking, and an explanation after you submit. Start right away: no login is needed,
              and your scores stay in this browser.
            </p>
          </div>

          {items.length === 0 ? (
            <div className={`${cardClass} mt-5 p-6 text-sm text-slate-600 dark:text-slate-400`}>
              Quizzes for this exam are coming soon.
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(({ subject, quiz }) => {
                const Icon = subjectIcons[subject.bank] ?? Brain;
                return (
                  <article
                    key={subject.slug}
                    className={`${cardClass} group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg dark:hover:border-indigo-800`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-600 ring-1 ring-indigo-100 dark:from-indigo-950/60 dark:to-violet-950/40 dark:text-indigo-300 dark:ring-indigo-900">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className={`${badgeClass} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>
                        {quiz.num_questions} questions
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold leading-snug text-slate-900 dark:text-white">
                      {subject.name} Quiz
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {quiz.title} · {config.shortName}
                    </p>
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                      Instant score, correct answers and explanations.
                    </p>
                    <div className="mt-auto pt-4">
                      <Link href={`/quizzes/${exam.slug}/${subject.slug}`} className={`${btnPrimary} w-full`}>
                        Start quiz
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className={`${cardClass} mt-8 p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400`}>
            <p>
              Quizzes are a quick check, not a full mock. Use them to find weak topics, then revise those topics and
              return after a few days. For full-length practice, compare{" "}
              <Link
                href={`/exams/${exam.slug}/mock-tests`}
                className="font-semibold text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
              >
                {exam.short_name} mock test series
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
