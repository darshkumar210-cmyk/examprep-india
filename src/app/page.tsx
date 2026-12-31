import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarCheck2,
  Clock,
  FileQuestion,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { FaqAccordion } from "@/components/FaqAccordion";
import { HomeExamSearch } from "@/components/HomeExamSearch";
import { verifiedExamData } from "@/lib/data/verified-exams";
import { examData } from "@/lib/data/exams";
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME } from "@/lib/metadata";
import { getMockTestPapers } from "@/lib/mock-engine";
import { getAllExams, getSiteStats } from "@/lib/queries";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: `${SITE_NAME} – Free Mock Tests, PYQs & Exam Preparation`,
  description: SITE_DESCRIPTION,
  path: "/",
});

const EXAM_CATEGORIES = [
  { name: "JEE Main", desc: "Engineering entrance preparation", href: "/exams/jee-main" },
  { name: "JEE Advanced", desc: "Planned expansion — core IIT-level practice", href: "/practice?subject=Physics" },
  { name: "NEET UG", desc: "Medical entrance biology, physics & chemistry", href: "/exams/neet-ug" },
  { name: "CUET", desc: "Central university undergraduate entrance", href: "/exams/cuet-ug" },
  { name: "UPSC", desc: "Civil Services & CDS preparation", href: "/exams/upsc-civil-services" },
  { name: "SSC", desc: "CGL, CHSL & MTS recruitment exams", href: "/exams/ssc-cgl" },
  { name: "Banking", desc: "RBI Grade B, IBPS & SBI exams", href: "/exams/ibps-po" },
  { name: "Bihar Police", desc: "CSBC constable eligibility, written exam & PET", href: "/exams/bihar-police" },
  { name: "Bihar PSC", desc: "BPSC CCE exam date, pattern & eligibility", href: "/exams/bpsc" },
  { name: "CBSE Classes 6–12", desc: "NCERT fundamentals for school boards", href: "/exams/cuet-ug/syllabus" },
  { name: "Olympiads", desc: "Logical reasoning & math problem solving", href: "/practice?subject=Mathematics" },
  { name: "Defence & Other", desc: "NDA, AFCAT, CAT, CLAT & GATE", href: "/exams" },
];

const HOME_FAQS = [
  {
    q: "Is ExamPrep India free to use?",
    a: "Yes. Core mock tests, practice questions, syllabus references, previous year question sets, study plans, and book comparisons are free to access without a paywall.",
  },
  {
    q: "Are ExamPrep India mock tests and practice questions official PYQs?",
    a: "No. Editorial practice questions and AI-generated quizzes are clearly labeled as practice content. Official examination dates, rules, and question papers must always be verified directly on conducting-body websites.",
  },
  {
    q: "Is ExamPrep India affiliated with NTA, UPSC, SSC, CBSE, or IBPS?",
    a: "No. ExamPrep India is an independent educational platform built to help aspirants organize preparation and practise effectively. Exam names belong to their respective authorities.",
  },
  {
    q: "How does the Student Dashboard save my progress?",
    a: "When you sign in with your Google account or email, your bookmarks, mock test attempt history, study planner goals, and exam preferences sync securely to your private account in Supabase.",
  },
  {
    q: "How does the AI Study Assistant work?",
    a: "The AI Study Assistant runs securely through server-side Groq API routes for doubt solving, revision notes, flashcards, study planning, concept explanations, answer feedback, and practice quiz generation in English or Hindi. All AI responses are clearly marked as AI-generated.",
  },
];

export default function HomePage() {
  const allExams = getAllExams();
  const stats = getSiteStats();
  const mockPapers = getMockTestPapers({ limit: 6 });
  const popularExams = [...allExams].sort((a, b) => b.avg_applicants - a.avg_applicants).slice(0, 6);
  const searchOptions = [
    ...examData.map((e) => ({
      slug: e.slug,
      name: e.name,
      shortName: e.shortName,
      category: e.category,
    })),
    ...verifiedExamData.map((e) => ({
      slug: e.slug,
      name: e.name,
      shortName: e.shortName,
      category: e.category,
    })),
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950">
      {/* 1. Navbar rendered in layout.tsx */}

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-teal-50 dark:border-slate-800 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
        <div className="wrap relative py-14 sm:py-20 lg:py-24">
          <div className="mb-6 max-w-3xl">
            <AnnouncementBanner />
          </div>
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur dark:border-indigo-800 dark:bg-slate-900/80 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Free forever · {stats.exams} exam hubs · Updated for 2027
              </p>
              <h1 className="mt-5 max-w-2xl text-balance text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem] dark:text-white">
                Crack your exam with <span className="text-gradient">free mocks, PYQs</span> and smart practice
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Timed mock tests, previous year question practice, chapter-wise drills, detailed solutions, and a
                personal dashboard that tracks your progress across every subject.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/mock-tests" className={`${btnPrimary} px-6 py-3 text-sm shadow-lg shadow-indigo-700/20`}>
                  Start a Free Mock Test
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/exams" className={`${btnSecondary} px-6 py-3 text-sm`}>
                  Explore {stats.exams} Exams
                </Link>
              </div>
              <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white/80 p-3.5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
                  <dt className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{stats.exams}</dt>
                  <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Exam hubs</dd>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white/80 p-3.5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
                  <dt className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {stats.quizQuestions + stats.pyqs}
                  </dt>
                  <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Practice items</dd>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white/80 p-3.5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
                  <dt className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{stats.quizzes}</dt>
                  <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Subject quizzes</dd>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white/80 p-3.5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
                  <dt className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{stats.studyPlanWeeks}</dt>
                  <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Study weeks</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-indigo-900/5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Jump into your preparation workspace
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Every test, solution, and study tool opens in one click.
                </p>
                <div className="mt-5 space-y-2.5">
                  {[
                    {
                      href: "/mock-tests",
                      label: "Take a timed mock test",
                      note: "Full mocks, grand tests & sectionals",
                      icon: FileQuestion,
                      tone: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
                    },
                    {
                      href: "/previous-year-papers",
                      label: "Solve PYQ practice sets",
                      note: "Year-wise and subject-wise questions",
                      icon: BookOpen,
                      tone: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
                    },
                    {
                      href: "/daily-practice",
                      label: "Today’s daily practice set",
                      note: "10 mixed questions every day",
                      icon: CalendarCheck2,
                      tone: "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300",
                    },
                    {
                      href: "/ai-study-assistant",
                      label: "Open AI Study Assistant",
                      note: "Doubts, notes, flashcards & quizzes",
                      icon: Sparkles,
                      tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                    },
                    {
                      href: "/dashboard",
                      label: "View student dashboard",
                      note: "History, analytics & study planner",
                      icon: Target,
                      tone: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                    },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 transition hover:border-indigo-400 hover:bg-white hover:shadow-sm dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-600 dark:hover:bg-slate-900"
                    >
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${item.tone}`}>
                        <item.icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-900 dark:text-white">{item.label}</span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">{item.note}</span>
                      </span>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>
              <p className="mt-6 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Independent study platform. Always confirm official dates and notices on conducting-body websites.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2b. All study tools */}
      <section className="border-b border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="wrap">
          <AdSlot placement="home-banner" className="mb-6" />
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Everything you need to prepare
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Free study tools for every stage of your preparation, from syllabus to final revision.
              </p>
            </div>
            <Link href="/exams" className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              Browse exam hubs
            </Link>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/mock-tests", label: "Mock Tests", desc: "Timed CBT papers with instant scoring", icon: FileQuestion },
              { href: "/previous-year-papers", label: "Previous Year Papers", desc: "Year-wise PYQ practice with solutions", icon: BookOpen },
              { href: "/practice", label: "Chapter Practice", desc: "Filter by exam, subject and difficulty", icon: Layers },
              { href: "/daily-practice", label: "Daily Practice", desc: "Fresh mixed 10-question set daily", icon: CalendarCheck2 },
              { href: "/syllabus", label: "Syllabus", desc: "Topic-wise syllabus for 18 exams", icon: Target },
              { href: "/study-plan", label: "Study Plans", desc: "Week-by-week plans with PDF export", icon: Clock },
              { href: "/cutoffs", label: "Cutoffs & Books", desc: "Previous cutoffs and book lists", icon: BarChart3 },
              { href: "/ai-study-assistant", label: "AI Assistant", desc: "Doubt solving, notes and quiz maker", icon: Sparkles },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className={`${cardClass} group flex items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:hover:border-indigo-600`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  <tool.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                    {tool.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">{tool.desc}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Exam Search */}
      <section className="py-12">
        <div className="wrap">
          <div className={`${cardClass} p-6 sm:p-8`}>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Search examinations
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Find syllabus outlines, mock tests, cutoffs, and practice questions in seconds.
            </p>
            <div className="mt-5">
              <HomeExamSearch exams={searchOptions} />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Popular Exam Categories */}
      <section className="py-12">
        <div className="wrap">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Popular exam categories
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Structured preparation paths across major Indian entrance and recruitment streams.
              </p>
            </div>
            <Link href="/exams" className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              View all categories
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EXAM_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={cat.href}
                className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                    {cat.name}
                  </h3>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" aria-hidden="true" />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{cat.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Popular Examinations */}
      <section className="border-y border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="wrap">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Popular examinations
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Complete hubs with exam pattern, syllabus, cutoffs, practice sets, and mock tests.
              </p>
            </div>
            <Link href="/compare" className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              Compare exams
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {popularExams.map((exam) => (
              <Link
                key={exam.id}
                href={`/exams/${exam.slug}`}
                className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition hover:border-indigo-400 hover:bg-white dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600"
              >
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{exam.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{exam.difficulty_level}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{exam.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {exam.description}
                </p>
                <div className="mt-auto flex items-center justify-between pt-4 text-xs text-slate-600 dark:text-slate-400">
                  <span className="tabular-nums">Tentative: {formatDate(exam.next_exam_date)}</span>
                  <span className="font-semibold text-indigo-700 dark:text-indigo-300">Open hub</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Explore All Exams */}
      <section className="py-12">
        <div className="wrap">
          <div className={`${cardClass} flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8`}>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Explore all {allExams.length} examinations
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Browse every SSC, Banking, Defence, Medical, Engineering, Law, Management, and Civil Services exam hub
                with unified navigation and study resources.
              </p>
            </div>
            <Link href="/exams" className={btnPrimary}>
              Browse All Exams
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Free Mock Tests */}
      <section className="py-12">
        <div className="wrap">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Free mock tests
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Full exam-style simulation with countdown timer, question palette, mark for review, negative marking, and server-side scoring. Includes full mocks, grand tests, speed drills and subject-wise sectional tests.
              </p>
            </div>
            <Link href="/mock-tests" className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              All mock tests
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mockPapers.map((paper) => (
              <div key={paper.id} className={`${cardClass} flex flex-col p-5`}>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{paper.exam_short_name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{paper.difficulty}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{paper.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{paper.description}</p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <FileQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                    {paper.total_questions} Qs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {paper.duration_minutes} mins
                  </span>
                  <span>
                    +{paper.positive_marks} / -{paper.negative_marks}
                  </span>
                </div>
                <div className="mt-auto pt-5">
                  <Link href={`/test/${paper.slug}/instructions`} className={`${btnPrimary} w-full`}>
                    Start Mock Test
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Previous Year Papers, 9. Chapter-wise Practice, 10. Daily Practice */}
      <section className="border-y border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="wrap grid gap-6 lg:grid-cols-3">
          {/* 8. Previous Year Papers */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900">
            <FileQuestion className="h-6 w-6 text-indigo-700 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Previous year papers</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Filter {stats.pyqs} year-wise and subject-wise practice questions with clear answers and explanations across
              all 18 exam hubs.
            </p>
            <div className="mt-auto pt-6">
              <Link href="/previous-year-papers" className={btnSecondary}>
                Browse Papers
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 9. Chapter-wise Practice */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900">
            <Layers className="h-6 w-6 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Chapter-wise practice</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Drill individual subjects and chapters with difficulty filters, random mode, bookmarking, and instant
              solution checks.
            </p>
            <div className="mt-auto pt-6">
              <Link href="/practice" className={btnSecondary}>
                Start Practice
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 10. Daily Practice */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900">
            <CalendarCheck2 className="h-6 w-6 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Daily practice</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              A fresh 10-question mixed set every day to keep speed, recall, and consistency sharp between full mock
              tests.
            </p>
            <div className="mt-auto pt-6">
              <Link href="/daily-practice" className={btnSecondary}>
                Open Daily Set
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Why ExamPrep India */}
      <section className="py-14">
        <div className="wrap">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Why ExamPrep India
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Built for clarity, accuracy, and mobile-first reliability across low-bandwidth connections.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Transparent sources",
                body: "Official exam details are separated from editorial practice banks and AI-generated content.",
              },
              {
                icon: Target,
                title: "Real scoring engine",
                body: "Server-side mock test scoring with positive/negative marking, accuracy metrics, and recovery.",
              },
              {
                icon: BookOpen,
                title: "Complete exam hubs",
                body: "Syllabus, cutoffs, study plans, books, quizzes, and mock tests unified under one clean URL structure.",
              },
              {
                icon: BarChart3,
                title: "Actionable analytics",
                body: "Track completed attempts, subject performance, bookmarked items, and daily study goals in your account.",
              },
            ].map((item) => (
              <div key={item.title} className={`${cardClass} p-5`}>
                <item.icon className="h-5 w-5 text-indigo-700 dark:text-indigo-400" aria-hidden="true" />
                <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Student Dashboard Preview */}
      <section className="border-y border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="wrap grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Your personal student dashboard
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Sign in with Google or email to unlock a synced workspace containing your target exams, saved questions,
              mock test history, subject accuracy analytics, personal study planner, and notifications.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard" className={btnPrimary}>
                Open Dashboard
              </Link>
              <Link href="/signup" className={btnSecondary}>
                Create Free Account
              </Link>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-950">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: "My Exams", value: "Target tracking", href: "/dashboard/my-exams" },
                { label: "Bookmarks", value: "Saved revision list", href: "/dashboard/bookmarks" },
                { label: "Test History", value: "Synced score logs", href: "/dashboard/test-history" },
                { label: "Analytics", value: "Subject accuracy", href: "/dashboard/analytics" },
                { label: "Study Planner", value: "Daily goal checklist", href: "/dashboard/study-planner" },
                { label: "Notifications", value: "Account updates", href: "/dashboard/notifications" },
              ].map((tile) => (
                <Link
                  key={tile.label}
                  href={tile.href}
                  className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{tile.label}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{tile.value}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 13. AI Study Assistant Introduction */}
      <section className="py-14">
        <div className="wrap">
          <div className={`${cardClass} grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center`}>
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 dark:text-teal-400">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Powered by server-side Groq API
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                AI Study Assistant for doubts, notes & quizzes
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Ask concept doubts, create structured revision notes, generate active-recall flashcards, draft weekly
                study plans, review written answers, or build custom practice quizzes in English or Hindi. Every output
                is clearly marked as AI-generated study guidance.
              </p>
              <div className="mt-6">
                <Link href="/ai-study-assistant" className={btnPrimary}>
                  Open AI Study Assistant
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm lg:col-span-5">
              {[
                "Doubt Solver",
                "Quiz Generator",
                "Revision Notes",
                "Flashcards",
                "Study Planner",
                "Concept Explainer",
                "Answer Feedback",
                "Hindi & English",
              ].map((tool) => (
                <div
                  key={tool}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  {tool}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 14. Transparency Note (Genuine testimonials only — zero fabricated reviews) */}
      <section className="py-8">
        <div className="wrap">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">No fabricated testimonials or fake ratings</h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              ExamPrep India publishes verified platform metrics instead of invented student quotes or star ratings.
              Currently serving {stats.exams} structured exam hubs, {stats.articles} editorial guides, {stats.books}{" "}
              book listings, and {stats.quizQuestions + stats.pyqs} practice questions. Share honest feedback through our{" "}
              <Link href="/contact" className="font-semibold text-indigo-700 underline dark:text-indigo-300">
                contact page
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* 15. FAQ Accordion */}
      <section className="py-12">
        <div className="wrap max-w-4xl">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Frequently asked questions
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Clear answers about free access, data privacy, official sources, and AI tools.
              </p>
            </div>
            <Link href="/faq" className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
              View full FAQ
            </Link>
          </div>
          <div className="mt-6">
            <FaqAccordion items={HOME_FAQS} />
          </div>
        </div>
      </section>

      {/* 16. Final Call to Action */}
      <section className="py-16">
        <div className="wrap">
          <div className="rounded-2xl bg-indigo-900 px-6 py-12 text-center text-white sm:px-12">
            <h2 className="mx-auto max-w-2xl text-balance text-2xl font-bold sm:text-3xl">
              Build consistent exam momentum starting today
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-indigo-100 sm:text-base">
              Pick your target exam, attempt a timed mock test, and review detailed solutions—completely free.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/exams"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-indigo-900 transition hover:bg-indigo-50"
              >
                Explore Exams
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center rounded-lg border border-indigo-400/60 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 17. Footer rendered in layout.tsx */}
    </div>
  );
}
