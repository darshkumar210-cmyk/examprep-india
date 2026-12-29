import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { getSiteStats } from "@/lib/queries";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";
import { getInitials } from "@/lib/utils";


export const metadata: Metadata = pageMetadata({
  title: "About Exam Prep India – Free Preparation for Every Exam",
  description:
    "Learn about Exam Prep India: our mission, editorial approach, team and disclaimer. We offer free syllabus, PYQs, study plans, books, mock test comparisons, cutoffs and quizzes for 18 Indian competitive exams.",
  path: "/about",
  keywords: ["about Exam Prep India", "free exam preparation India", "exam preparation website"],
});


export default function AboutPage() {
  const stats = getSiteStats();

  const statCards = [
    { label: "Exams covered", value: stats.exams },
    { label: "Articles and guides", value: stats.articles },
    { label: "Practice questions", value: stats.pyqs },
    { label: "Subject quizzes", value: stats.quizzes },
    { label: "Books reviewed", value: stats.books },
    { label: "Mock series compared", value: stats.mockTests },
  ];

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "About" }]}
        eyebrow="About Us"
        title="Free, clear preparation for every Indian exam aspirant"
        description="ExamPrep India brings 18 competitive exams into one clean, fast and free website. No paywall, no confusing packages and no noisy pop-ups. Just the syllabus, practice and planning help you need."
      />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className={`${cardClass} p-5 sm:p-8`}>
              <div className="article-body">
                <h2>Our mission</h2>
                <p>
                  Good exam preparation should not depend on how much you can spend. Yet many aspirants spend thousands
                  of rupees on applications, books and test series before they even know whether their exam choice is
                  right. ExamPrep India exists to make the first layer of preparation free for everyone.
                </p>
                <p>
                  We cover 18 exams across SSC, banking, defence, medical, engineering, management, law, university
                  admissions, engineering postgraduate and civil services. For each exam, you get the same core set of
                  resources: a full syllabus, a week-by-week study plan, previous year practice questions, a book list,
                  a mock test comparison, cutoff trends and subject quizzes.
                </p>
                <p>
                  The goal is simple: a student in a small town with a phone and a data connection should have the same
                  starting point as a student in a metro with expensive coaching. The site is built to load fast on
                  mobile networks and to work well on every screen size.
                </p>

                <h2>What you get</h2>
                <ul>
                  <li><strong>Exam pages:</strong> one hub per exam with dates, eligibility, pattern, syllabus snapshot, FAQs and links.</li>
                  <li><strong>Study plans:</strong> 6-month and 3-month weekly plans with a downloadable PDF for every exam.</li>
                  <li><strong>Practice:</strong> previous year style questions with answers and explanations, plus 10-question subject quizzes.</li>
                  <li><strong>Guidance:</strong> book lists with prices and ratings, mock test comparisons and cutoff snapshots.</li>
                  <li><strong>Blog:</strong> strategy, tips, exam news, analysis and book reviews written by our Admin editorial desk.</li>
                  <li><strong>Saved library:</strong> create a free account and save articles and questions, and keep your quiz scores in one place. Your account and saved items stay in your browser.</li>
                </ul>

                <h2>How we build our content</h2>
                <ul>
                  <li><strong>Official sources first:</strong> we start from official notifications, syllabus PDFs and exam calendars.</li>
                  <li><strong>Simple language:</strong> we explain in plain English and avoid unnecessary jargon.</li>
                  <li><strong>Clearly labelled placeholders:</strong> some dates, cutoffs and prices are indicative. We say so on the page instead of pretending they are official.</li>
                  <li><strong>Regular review:</strong> when a new notification is published, we update the exam card and the related pages.</li>
                  <li><strong>Corrections welcome:</strong> if you find a mistake, send us the page link through the contact form and we will fix it.</li>
                </ul>

                <h2>Our editorial desk</h2>
                <p>
                  ExamPrep India publishes its guides and articles under one editorial name, Admin. We do not use
                  invented writer names, and we do not show invented read counts. Every article is prepared from the
                  official syllabus, exam pattern and exam calendar, and is reviewed before it is published.
                </p>
              </div>

              <div className="mt-5">
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    {getInitials("Admin")}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">Admin</h3>
                    <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Editorial desk · ExamPrep India</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900/70 dark:bg-amber-950/30">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                <div>
                  <h2 className="text-lg font-semibold text-amber-950 dark:text-amber-100">Disclaimer</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                    ExamPrep India is an independent educational website. We are not affiliated with, endorsed by or
                    connected to the Staff Selection Commission, Reserve Bank of India, IBPS, SBI, UPSC, NTA, IIMs, the
                    CLAT Consortium, GATE organising IITs, or any government department or university. Exam names and
                    logos belong to their respective owners and are used only for identification. Dates, cutoffs,
                    eligibility, fees, book prices and mock test details are indicative. Always check the official
                    notification and website before you apply, pay or make a decision.
                  </p>
                </div>
              </div>
            </div>

            <aside className="space-y-4">
              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">ExamPrep India at a glance</h2>
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  {statCards.map((item) => (
                    <div key={item.label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/50">
                      <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {item.label}
                      </dt>
                      <dd className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Start exploring</h2>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {[
                    { href: "/exams", label: "Explore all 18 exams" },
                    { href: "/compare", label: "Compare exams side by side" },
                    { href: "/blog", label: "Read the preparation blog" },
                    { href: "/study-plan", label: "Get a weekly study plan" },
                  ].map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center gap-1.5 font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Have feedback?</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Tell us what is missing or what we can make clearer. Every message is read by a real person.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link href="/contact" className={btnPrimary}>
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Contact us
                  </Link>
                  <Link href="/terms-of-service" className={btnSecondary}>
                    Read our terms
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
