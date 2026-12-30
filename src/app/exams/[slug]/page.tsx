import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BellRing,
  BookOpen,
  BookMarked,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileQuestion,
  Gauge,
  GitCompareArrows,
  GraduationCap,
  LibraryBig,
  ListChecks,
  Users,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { ArticleCard } from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ExamLogo } from "@/components/ExamLogo";
import { ExamSectionNav } from "@/components/ExamSectionNav";
import { JsonLd } from "@/components/JsonLd";
import { ShareButtons } from "@/components/ShareButtons";
import { getScopedExam } from "@/lib/exam-context";
import { formatApplicants, formatINR } from "@/lib/data/exams";
import { countWords, getExcerpt } from "@/lib/markdown";
import { pageMetadata, SITE_URL } from "@/lib/metadata";
import { getSeoOverride } from "@/lib/seo-overrides";
import {
  getArticleBySlug,
  getArticlesByExam,
  getBooks,
  getCutoffs,
  getQuizSummaries,
} from "@/lib/queries";
import { badgeClass, btnPrimary, btnSecondary, cardClass, difficultyClass } from "@/lib/ui";
import { daysUntil, formatCutoffScore, formatDate, isNewNotification, truncate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

// Related articles include the automatic weekly posts, so refresh the cache every hour.
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) return { title: "Exam not found" };
  const { exam } = context;
  const override = await getSeoOverride(`/exams/${exam.slug}`);
  return pageMetadata({
    title: override?.title || `${exam.name} 2027: Exam Date, Eligibility, Pattern, Syllabus & Cutoffs`,
    description:
      override?.description ||
      truncate(
        `${exam.description} Next exam: ${formatDate(exam.next_exam_date)}. Free syllabus, PYQs, books, cutoffs and quizzes.`,
        158,
      ),
    path: `/exams/${exam.slug}`,
    keywords: [
      `${exam.name} 2027`,
      `${exam.name} exam date`,
      `${exam.name} eligibility`,
      `${exam.name} syllabus`,
      `${exam.short_name} preparation`,
    ],
  });
}

const sectionHeading = "text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white";

export default async function ExamHubPage({ params }: Props) {
  const { slug } = await params;
  const context = getScopedExam(slug);
  if (!context) notFound();
  const { exam, config } = context;

  const guide = getArticleBySlug(`${exam.slug}-2027-preparation-guide`);
  const related = getArticlesByExam(exam.id, 3, guide?.id).filter((article) => article.id !== guide?.id);
  const articleCards = guide ? related.slice(0, 2) : related.slice(0, 3);

  const cutoffs = getCutoffs(exam.id);
  const latestYear = cutoffs.reduce((max, row) => Math.max(max, row.year), 0);
  const urCutoff = cutoffs.find((row) => row.year === latestYear && row.category === "UR");
  const books = getBooks(exam.id).slice(0, 3);
  const quizCount = getQuizSummaries(exam.id).length;
  const examPageUrl = `${SITE_URL}/exams/${exam.slug}`;

  const days = daysUntil(exam.next_exam_date);
  const isNew = isNewNotification(exam);

  const faqs = [
    {
      q: `When is the ${exam.name} 2027 exam?`,
      a: `The next ${exam.name} exam is planned for ${formatDate(exam.next_exam_date)} (tentative). ${config.conductingBody} will confirm the final date in the official notification. Use our countdown, syllabus and study plan to prepare for this date.`,
    },
    {
      q: `Who is eligible for ${exam.name}?`,
      a: `${config.eligibility[0]} ${config.eligibility[1]}`,
    },
    {
      q: `What is the ${exam.name} exam pattern?`,
      a: `${config.pattern
        .slice(0, 2)
        .map(
          (stage) =>
            `${stage.paper}: ${stage.questions > 0 ? `${stage.questions} questions, ` : ""}${
              stage.marks > 0 ? `${stage.marks} marks, ` : ""
            }${stage.duration}.`,
        )
        .join(" ")} Check the exam pattern section above for every stage and section.`,
    },
    {
      q: `What is the difficulty level and competition for ${exam.name}?`,
      a: `${exam.name} is rated ${exam.difficulty_level} in our 2027 calendar. Around ${formatApplicants(
        exam.avg_applicants,
      )} candidates apply on average. With a steady six-month plan, regular practice and weekly mocks, the exam is manageable.`,
    },
    {
      q: `How should I prepare for ${exam.name} in 2027?`,
      a: `${config.strategy[0]} ${config.strategy[1]}`,
    },
    {
      q: `Where can I find free ${exam.short_name} previous year questions and quizzes?`,
      a: `ExamPrep India has free ${exam.name} previous year questions with answers and explanations, plus subject-wise quizzes. Open the PYQs section for year-wise practice or the Quizzes section to take a 10-question test and see instant explanations.`,
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${exam.name} 2027 Preparation Hub`,
    description: exam.description,
    url: `${SITE_URL}/exams/${exam.slug}`,
    inLanguage: "en-IN",
    about: { "@type": "Thing", name: exam.name },
    isPartOf: { "@type": "WebSite", name: "Exam Prep India", url: SITE_URL },
  };

  const sectionLinks = [
    { href: `/exams/${exam.slug}/syllabus`, label: "Syllabus", icon: ClipboardList },
    { href: `/exams/${exam.slug}/study-plan`, label: "Study plan", icon: CalendarRange },
    { href: `/exams/${exam.slug}/pyqs`, label: "Previous year questions", icon: FileQuestion },
    { href: `/exams/${exam.slug}/books`, label: "Book list", icon: LibraryBig },
    { href: `/exams/${exam.slug}/mock-tests`, label: "Mock tests", icon: ListChecks },
    { href: `/exams/${exam.slug}/cutoffs`, label: "Results & cutoffs", icon: GraduationCap },
    { href: `/exams/${exam.slug}/quizzes`, label: "Subject quizzes", icon: BookOpen },
  ];

  return (
    <>
      <JsonLd data={[pageJsonLd, faqJsonLd]} />

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="wrap pb-8 pt-5 sm:pb-10 sm:pt-6">
          <Breadcrumbs items={[{ label: "Exams", href: "/exams" }, { label: exam.name }]} />

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                  {exam.category}
                </span>
                <span className={`${badgeClass} ${difficultyClass(exam.difficulty_level)}`}>{exam.difficulty_level}</span>
                {isNew && (
                  <span className={`${badgeClass} bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300`}>
                    <BellRing className="h-3 w-3" aria-hidden="true" />
                    New Notification
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                <ExamLogo exam={exam} size="xl" />
                <div>
                  <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                    {exam.name}
                  </h1>
                  <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                    2027 preparation hub · Conducted by {config.conductingBody}
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {exam.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/exams/${exam.slug}/syllabus`} className={btnPrimary}>
                  Start with syllabus
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href={`/exams/${exam.slug}/quizzes`} className={btnSecondary}>
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Take a quiz
                </Link>
                <Link href={`/exams/${exam.slug}/study-plan`} className={btnSecondary}>
                  <CalendarRange className="h-4 w-4" aria-hidden="true" />
                  Study plan
                </Link>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  Next exam
                </dt>
                <dd className="mt-1.5 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                  {formatDate(exam.next_exam_date)}
                </dd>
                <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {days >= 0 ? `${days} days to go` : "Date has passed"}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Avg. applicants
                </dt>
                <dd className="mt-1.5 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                  {formatApplicants(exam.avg_applicants)}
                </dd>
                <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">candidates per cycle</dd>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                  Difficulty
                </dt>
                <dd className="mt-1.5 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                  {exam.difficulty_level}
                </dd>
                <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">our 2027 rating</dd>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  {latestYear || "Latest"} UR cutoff
                </dt>
                <dd className="mt-1.5 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                  {urCutoff ? `${formatCutoffScore(urCutoff.cutoff_score)} / ${config.cutoff.maxMarks}` : "Not available"}
                </dd>
                <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{config.cutoff.paper}</dd>
              </div>
            </dl>
          </div>

          {exam.notification_title && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
              <BellRing className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  New notification{exam.notification_published_at ? ` · ${formatDate(exam.notification_published_at)}` : ""}
                </p>
                <p className="mt-0.5 leading-relaxed">{exam.notification_title}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <ExamSectionNav examSlug={exam.slug} active="overview" />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-10">
              <section>
                <h2 className={sectionHeading}>Overview</h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">{exam.description}</p>
                <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  The next {exam.name} exam is planned for <strong className="font-semibold text-slate-900 dark:text-white">{formatDate(exam.next_exam_date, { month: "long" })}</strong>.
                  The difficulty level is {exam.difficulty_level.toLowerCase()}, with about {formatApplicants(exam.avg_applicants)} applicants per cycle. This hub brings together the eligibility rules, exam pattern, syllabus, free PYQs, books, cutoffs and subject quizzes you need for the 2027 attempt.
                </p>
              </section>

              <section>
                <h2 className={sectionHeading}>Eligibility</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Confirm these conditions before you apply. {config.conductingBody} publishes the final rules in the
                  official notification.
                </p>
                <ul className="mt-4 space-y-2.5">
                  {config.eligibility.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className={sectionHeading}>Exam Pattern</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Know the stages, number of questions, marks and time limit before you start practising.
                </p>
                <div className="mt-4 space-y-3">
                  {config.pattern.map((stage) => (
                    <div key={stage.paper} className={`${cardClass} p-4 sm:p-5`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold leading-snug text-slate-900 dark:text-white">{stage.paper}</h3>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {stage.mode} · {stage.duration}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {stage.questions > 0 && (
                            <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                              {stage.questions} questions
                            </span>
                          )}
                          {stage.marks > 0 && (
                            <span className={`${badgeClass} bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300`}>
                              {stage.marks} marks
                            </span>
                          )}
                        </div>
                      </div>
                      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                        {stage.sections.map((section) => (
                          <li key={section} className="flex items-start gap-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
                            {section}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className={sectionHeading}>Syllabus at a glance</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      Main subjects and a few starter topics for {config.shortName}. Open the full syllabus for every
                      paper and topic.
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {config.subjects.map((subject) => {
                    const topics = Array.from(
                      new Set(
                        config.syllabus
                          .filter((section) => section.subject === subject.name)
                          .flatMap((section) => section.topics),
                      ),
                    ).slice(0, 4);
                    return (
                      <div key={subject.slug} className={`${cardClass} p-4`}>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{subject.name}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {topics.length ? topics.join(" · ") : "Covered in the full syllabus."}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4">
                  <Link
                    href={`/exams/${exam.slug}/syllabus`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
                  >
                    View full {config.shortName} syllabus
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </section>

              <section>
                <h2 className={sectionHeading}>Preparation guide and articles</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Start with the complete 2027 guide, then read the latest strategy and analysis articles linked to this
                  exam.
                </p>
                {guide && (
                  <Link
                    href={`/blog/${guide.slug}`}
                    className={`${cardClass} group mt-4 flex flex-col gap-4 p-5 transition hover:border-blue-300 sm:flex-row sm:items-center dark:hover:border-blue-800`}
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      <BookMarked className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`${badgeClass} bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300`}>
                        Complete guide
                      </span>
                      <h3 className="mt-2 text-lg font-semibold leading-snug text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                        {guide.title}
                      </h3>
                      <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {getExcerpt(guide.content, 140)}
                      </span>
                      <span className="mt-2 block text-xs text-slate-500 dark:text-slate-400">
                        {Math.max(1, Math.round(countWords(guide.content) / 200))} min read · {formatDate(guide.published_date)}
                      </span>
                    </span>
                    <ArrowRight className="hidden h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600 sm:block dark:group-hover:text-blue-400" aria-hidden="true" />
                  </Link>
                )}
                {articleCards.length > 0 && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {articleCards.map((article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                )}
              </section>

              <section>
                <h2 className={sectionHeading}>Frequently asked questions</h2>
                <div className={`${cardClass} mt-4 divide-y divide-slate-100 dark:divide-slate-800`}>
                  {faqs.map((faq) => (
                    <details key={faq.q} className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50 sm:px-5 sm:text-base dark:text-white dark:hover:bg-slate-800/40 [&::-webkit-details-marker]:hidden">
                        {faq.q}
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <p className="px-4 pb-4 text-sm leading-relaxed text-slate-600 sm:px-5 dark:text-slate-400">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </section>

              <AdSlot placement="exam-banner" />

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Share {config.shortName} preparation hub
                </p>
                <ShareButtons url={examPageUrl} title={`${exam.name} 2027 preparation guide`} />
              </div>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Explore {config.shortName}</h2>
                <ul className="mt-3 space-y-1">
                  {sectionLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                            {item.label}
                          </span>
                          <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Quick practice</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {quizCount} subject quiz{quizCount === 1 ? "" : "zes"} with 10 questions each and instant explanations.
                </p>
                <Link href={`/exams/${exam.slug}/quizzes`} className={`${btnPrimary} mt-3 w-full`}>
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Take a free quiz
                </Link>
              </div>

              {books.length > 0 && (
                <div className={`${cardClass} p-5`}>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">Top books</h2>
                  <ul className="mt-3 space-y-3">
                    {books.map((book) => (
                      <li key={book.id}>
                        <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-white">{book.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {book.author} · {formatINR(book.price)} · {book.rating.toFixed(1)}/5
                        </p>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/exams/${exam.slug}/books`}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
                  >
                    View all books
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}

              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Compare exams</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Put {config.shortName} next to other exams on dates, pattern, eligibility and cutoffs.
                </p>
                <Link href={`/compare?exams=${exam.slug}`} className={`${btnSecondary} mt-3 w-full`}>
                  <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                  Compare {config.shortName}
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
