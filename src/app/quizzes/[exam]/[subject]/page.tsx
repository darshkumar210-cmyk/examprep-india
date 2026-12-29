import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { PageHeader } from "@/components/PageHeader";
import { QuizRunner, type QuizQuestionClient } from "@/components/QuizRunner";
import { examCrumbs, getScopedExam } from "@/lib/exam-context";
import { findQuizSubject } from "@/lib/data/exams";
import { pageMetadata } from "@/lib/metadata";
import { getQuizBySubject, getQuizQuestions } from "@/lib/queries";
import { cardClass } from "@/lib/ui";

type Props = { params: Promise<{ exam: string; subject: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { exam: examSlug, subject: subjectSlug } = await params;
  const context = getScopedExam(examSlug);
  if (!context) return { title: "Exam not found" };
  const subject = findQuizSubject(context.config, subjectSlug);
  if (!subject) return { title: "Quiz not found" };
  return pageMetadata({
    title: `${context.config.shortName} ${subject.name} Quiz – 10 Questions with Answers`,
    description: `Take a free ${context.exam.name} ${subject.name} quiz. Answer 10 questions, submit and see your score, correct answers and clear explanations. Create a free account to track your scores.`,
    path: `/quizzes/${context.exam.slug}/${subject.slug}`,
    keywords: [
      `${context.exam.name} ${subject.name} quiz`,
      `${context.config.shortName} MCQ test`,
      `${subject.name} practice questions`,
    ],
  });
}

export default async function QuizPlayerPage({ params }: Props) {
  const { exam: examSlug, subject: subjectSlug } = await params;
  const context = getScopedExam(examSlug);
  if (!context) notFound();
  const { exam, config } = context;

  const subject = findQuizSubject(config, subjectSlug);
  if (!subject) notFound();
  const quiz = getQuizBySubject(exam.id, subject.name);
  if (!quiz) notFound();

  const questions = getQuizQuestions(quiz.id).map<QuizQuestionClient>((question) => ({
    id: question.id,
    question: question.question,
    options: question.options,
  }));
  if (!questions.length) notFound();

  return (
    <>
      <PageHeader
        breadcrumbs={examCrumbs(
          exam,
          { label: "Quizzes", href: `/exams/${exam.slug}/quizzes` },
          { label: `${subject.name} Quiz` },
        )}
        eyebrow="Free Quiz"
        title={`${exam.short_name} ${subject.name} Quiz`}
        description={`${questions.length} questions · no negative marking · instant answers and explanations. Select one option for each question, then submit to see your score.`}
      />
      <ExamSectionNav examSlug={exam.slug} active="quizzes" />

      <section className="py-8 sm:py-10">
        <div className="wrap">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <div className="min-w-0">
              <QuizRunner
                quiz={{
                  id: quiz.id,
                  title: quiz.title,
                  subject: subject.name,
                  examName: config.shortName,
                  examSlug: exam.slug,
                }}
                questions={questions}
              />
            </div>

            <aside className="space-y-4">
              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Quiz details</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500 dark:text-slate-400">Exam</dt>
                    <dd className="text-right font-semibold text-slate-900 dark:text-white">{exam.name}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500 dark:text-slate-400">Subject</dt>
                    <dd className="text-right font-semibold text-slate-900 dark:text-white">{subject.name}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500 dark:text-slate-400">Questions</dt>
                    <dd className="text-right font-semibold text-slate-900 dark:text-white">{questions.length}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500 dark:text-slate-400">Marking</dt>
                    <dd className="text-right font-semibold text-slate-900 dark:text-white">+1, no negative</dd>
                  </div>
                </dl>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  How it works
                </h2>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  <li>1. Answer all {questions.length} questions. You can move back and forth.</li>
                  <li>2. Submit the quiz to see your score and accuracy.</li>
                  <li>3. Read the correct answer and explanation for every question.</li>
                  <li>4. Retake the quiz after a few days and try to beat your best score.</li>
                </ol>
                <p className="mt-3 rounded-xl bg-indigo-50 px-3 py-2.5 text-xs leading-relaxed text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
                  Create a free account to save your progress. Your score history is saved in this browser and shown in your{" "}
                  <Link href="/bookmarks#quiz-history" className="font-semibold underline underline-offset-2">
                    saved library
                  </Link>
                  .
                </p>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">More from {config.shortName}</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>
                    <Link
                      href={`/exams/${exam.slug}/syllabus`}
                      className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
                    >
                      Revise the syllabus
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/exams/${exam.slug}/pyqs`}
                      className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
                    >
                      Practise previous year questions
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/exams/${exam.slug}/quizzes`}
                      className="font-medium text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
                    >
                      Try another subject quiz
                    </Link>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
