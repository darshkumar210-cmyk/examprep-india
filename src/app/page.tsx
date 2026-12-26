import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  FileQuestion,
  GraduationCap,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { CountdownTimer } from "@/components/CountdownTimer";
import { ExamCard } from "@/components/ExamCard";
import { ExamLogo } from "@/components/ExamLogo";
import { ExamSelect } from "@/components/ExamSelect";
import { NewsletterForm } from "@/components/NewsletterForm";
import {
  DEFAULT_EXAM_SLUG,
  examConfigById,
  examConfigBySlug,
  examData,
  formatApplicants,
} from "@/lib/data/exams";
import { pageMetadata, SITE_DESCRIPTION } from "@/lib/metadata";
import { getAllExams, getArticles, getFeaturedArticles, getSiteStats } from "@/lib/queries";
import { badgeClass, btnPrimary, btnSecondary, cardClass } from "@/lib/ui";
import { daysUntil, formatDate, isNewNotification } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "One site. Every exam. Free.",
  description: SITE_DESCRIPTION,
  path: "/",
});

const tools = [
  {
    href: "/syllabus",
    title: "Syllabus",
    description: "Full subject-wise syllabus for all 18 exams, with subject filters.",
    icon: ClipboardList,
    tone: "from-blue-500 to-indigo-500",
  },
  {
    href: "/study-plan",
    title: "Study Plan",
    description: "6-month and 3-month weekly schedules with a downloadable PDF.",
    icon: CalendarRange,
    tone: "from-indigo-500 to-violet-500",
  },
  {
    href: "/pyqs",
    title: "Previous Year Questions",
    description: "Exam, year, subject and difficulty filters with answers and explanations.",
    icon: FileQuestion,
    tone: "from-violet-500 to-fuchsia-500",
  },
  {
    href: "/mock-tests",
    title: "Mock Tests",
    description: "Compare free and paid test series by price, tests and features.",
    icon: ListChecks,
    tone: "from-sky-500 to-blue-500",
  },
  {
    href: "/cutoffs",
    title: "Results & Cutoffs",
    description: "Category-wise cutoff trends for 2024, 2025 and 2026.",
    icon: GraduationCap,
    tone: "from-emerald-500 to-teal-500",
  },
  {
    href: "/quizzes",
    title: "Quizzes",
    description: "10-question quizzes for every subject with instant explanations.",
    icon: BookOpen,
    tone: "from-amber-500 to-orange-500",
  },
];

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const allExams = getAllExams();
  const requestedSlug = firstParam(params.exam) ?? DEFAULT_EXAM_SLUG;
  const requestedConfig = examConfigBySlug(requestedSlug);
  const selectedExam = allExams.find((exam) => exam.slug === requestedSlug) ?? allExams.find((exam) => exam.slug === DEFAULT_EXAM_SLUG) ?? allExams[0];
  const selectedConfig = examConfigById(selectedExam.id) ?? requestedConfig ?? examData[0];

  const featured = getFeaturedArticles(6);
  const weeklyAll = getArticles({ category: "Weekly" });
  const weeklyForExam = weeklyAll.filter((article) => article.exam_ids.includes(selectedExam.id));
  const weekly = [
    ...weeklyForExam,
    ...weeklyAll.filter((article) => !article.exam_ids.includes(selectedExam.id)),
  ].slice(0, 3);
  const popular = [...allExams].sort((a, b) => b.avg_applicants - a.avg_applicants).slice(0, 6);
  const stats = getSiteStats();
  const examOptions = examData.map((exam) => ({ slug: exam.slug, name: exam.name }));
  const days = daysUntil(selectedExam.next_exam_date);
  const isNew = isNewNotification(selectedExam);

  const statItems = [
    { value: String(stats.exams), label: "Exams covered" },
    { value: String(stats.pyqs), label: "PYQs with answers" },
    { value: String(stats.quizzes), label: "Subject quizzes" },
    { value: String(stats.studyPlanWeeks), label: "Study-plan weeks" },
  ];

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_72%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[860px] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-300/30 via-indigo-300/30 to-violet-300/30 blur-3xl dark:from-blue-600/15 dark:via-indigo-600/15 dark:to-violet-600/10"
          aria-hidden="true"
        />
        <div className="wrap relative grid gap-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-20">
          <div>
            <p className="inline-flex flex-wrap items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Free preparation for 18 exams · Updated for 2027
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-5xl xl:text-[3.7rem] dark:text-white">
              Crack <span className="text-gradient">{selectedExam.name}</span> in 2027
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              One site. Every exam. Free. Get the full syllabus, previous year questions, a week-by-week study plan,
              book lists, mock test comparisons and subject quizzes for {selectedConfig.shortName}. No account, no
              paywall.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="w-full sm:w-72">
                <label
                  htmlFor="home-exam-select"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400"
                >
                  Choose your exam
                </label>
                <ExamSelect
                  exams={examOptions}
                  value={selectedExam.slug}
                  basePath="/"
                  ariaLabel="Choose exam for the home page"
                  className="relative w-full"
                  selectClassName="!py-3 !text-[15px]"
                />
              </div>
              <Link href={`/exams/${selectedExam.slug}`} className={`${btnPrimary} w-full py-3 sm:w-auto`}>
                Explore {selectedConfig.shortName}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
              <Link
                href={`/quizzes?exam=${selectedExam.slug}`}
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 underline-offset-4 hover:underline dark:text-indigo-300"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Take a free quiz
              </Link>
              <Link
                href={`/exams/${selectedExam.slug}/study-plan`}
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 underline-offset-4 hover:underline dark:text-indigo-300"
              >
                <CalendarRange className="h-4 w-4" aria-hidden="true" />
                See the study plan
              </Link>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                No login needed
              </span>
            </div>

            <dl className="mt-9 grid max-w-lg grid-cols-2 gap-4 border-t border-slate-200/80 pt-6 sm:grid-cols-4 dark:border-white/[0.08]">
              {statItems.map((item) => (
                <div key={item.label}>
                  <dt className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{item.value}</dt>
                  <dd className="mt-0.5 text-xs leading-snug text-slate-500 dark:text-slate-400">{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div
              className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-blue-500/10 via-indigo-500/10 to-violet-500/10 blur-2xl"
              aria-hidden="true"
            />
            <div className="glass-panel rounded-3xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ExamLogo exam={selectedExam} size="lg" />
                  <div>
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-300">
                      Next exam countdown
                    </h2>
                    <p className="mt-0.5 text-xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                      {selectedExam.name}
                    </p>
                  </div>
                </div>
                {isNew && (
                  <span className={`${badgeClass} shrink-0 bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300`}>
                    New
                  </span>
                )}
              </div>

              <div className="mt-5 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/[0.06] dark:bg-slate-950/50">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      Exam date (tentative)
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                      {formatDate(selectedExam.next_exam_date, { month: "long" })}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {days >= 0 ? `${days} days to go` : "Exam date has passed"} ·{" "}
                      {formatApplicants(selectedExam.avg_applicants)} average applicants
                    </p>
                  </div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/25">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-4">
                  <CountdownTimer targetDate={selectedExam.next_exam_date} examName={selectedExam.name} />
                </div>
              </div>

              {selectedExam.notification_title && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
                  <BellRing className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>
                    <span className="font-semibold">Notification:</span> {selectedExam.notification_title}
                  </p>
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-2">
                <Link href={`/exams/${selectedExam.slug}/syllabus`} className={`${btnSecondary} px-3 py-2.5`}>
                  Syllabus
                </Link>
                <Link href={`/exams/${selectedExam.slug}/pyqs`} className={`${btnSecondary} px-3 py-2.5`}>
                  PYQs
                </Link>
                <Link href={`/exams/${selectedExam.slug}/quizzes`} className={`${btnSecondary} px-3 py-2.5`}>
                  Quizzes
                </Link>
                <Link href={`/exams/${selectedExam.slug}/cutoffs`} className={`${btnSecondary} px-3 py-2.5`}>
                  Cutoffs
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="wrap relative pb-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              All exams
            </span>
            {examData.map((exam) => (
              <Link
                key={exam.slug}
                href={`/exams/${exam.slug}`}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  exam.slug === selectedExam.slug
                    ? "border-transparent bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
                    : "border-slate-200/80 bg-white/70 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
                }`}
              >
                {exam.shortName}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-300">
              Everything in one place
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Free tools for every stage of your preparation
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-400">
              Start with the syllabus, build a routine, practise questions and check your progress. Every tool is free
              and open to everyone.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className={`${cardClass} group flex items-start gap-4 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg dark:hover:border-indigo-800`}
                >
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${tool.tone} text-white shadow-md`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{tool.title}</h3>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-300"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {tool.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {weekly.length > 0 && (
        <section className="border-y border-slate-200/70 bg-white/60 py-12 sm:py-16 dark:border-white/[0.06] dark:bg-white/[0.02]">
          <div className="wrap">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-300">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
                  </span>
                  Fresh every Monday
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  A new weekly planner for every exam
                </h2>
                <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-400">
                  Every Monday, ExamPrep India publishes a fresh weekly article for each of the 18 exams: one focus, a
                  seven-day plan and practice targets. New posts go live automatically.
                </p>
              </div>
              <Link
                href="/blog?category=Weekly"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
              >
                Browse weekly articles
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {weekly.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-12 sm:py-16">
        <div className="wrap">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Popular exams
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-400">
                The exams with the largest applicant pools. Open any card for the exam hub, dates and free resources.
              </p>
            </div>
            <Link
              href="/exams"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              View all 18 exams
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {popular.map((exam) => (
              <ExamCard key={exam.id} exam={exam} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200/70 py-12 sm:py-16 dark:border-white/[0.06]">
        <div className="wrap">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Featured articles
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Practical strategy, revision tips, exam news and honest book reviews from our editors.
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              View all articles
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 pt-2 sm:pb-20">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 px-6 py-8 shadow-2xl shadow-indigo-600/20 sm:px-10 sm:py-11 lg:px-14">
            <div
              className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
              <div className="text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-100">Weekly study digest</p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Never miss an exam notification
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-indigo-50 sm:text-base">
                  Get one useful email a week: new exam notifications, fresh practice questions and a simple plan for
                  the days ahead. Free, and you can unsubscribe anytime.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-indigo-50">
                  {[
                    "Exam calendar and notification alerts",
                    "New PYQs, quizzes and study plans",
                    "Short, practical tips you can use the same day",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-200" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <NewsletterForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
