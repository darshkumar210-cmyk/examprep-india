import Link from "next/link";
import { examData } from "@/lib/data/exams";

const platformLinks = [
  { href: "/exams", label: "All Exams" },
  { href: "/mock-tests", label: "Mock Tests" },
  { href: "/previous-year-papers", label: "Previous Year Papers" },
  { href: "/practice", label: "Chapter Practice" },
  { href: "/daily-practice", label: "Daily Practice" },
  { href: "/ai-study-assistant", label: "AI Study Assistant" },
];

const resourceLinks = [
  { href: "/syllabus", label: "Syllabus" },
  { href: "/study-plan", label: "Study Plans" },
  { href: "/cutoffs", label: "Results & Cutoffs" },
  { href: "/books", label: "Book List" },
  { href: "/quizzes", label: "Subject Quizzes" },
  { href: "/blog", label: "Preparation Blog" },
  { href: "/compare", label: "Compare Exams" },
];

const companyLinks = [
  { href: "/about", label: "About ExamPrep India" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="wrap py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              ExamPrep <span className="text-indigo-700 dark:text-indigo-400">India</span>
            </Link>
            <p className="mt-2 text-sm font-medium text-teal-700 dark:text-teal-400">
              Your Complete Journey to Exam Success Starts Here
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              An independent All-India examination preparation platform offering free mock tests, practice questions,
              syllabus references, study plans, and student analytics.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Platform</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {platformLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 transition hover:text-indigo-700 dark:text-slate-400 dark:hover:text-indigo-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Resources</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {resourceLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 transition hover:text-indigo-700 dark:text-slate-400 dark:hover:text-indigo-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Trust & Legal</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {companyLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-600 transition hover:text-indigo-700 dark:text-slate-400 dark:hover:text-indigo-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Popular Exams</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {examData.slice(0, 8).map((exam) => (
                <li key={exam.slug}>
                  <Link
                    href={`/exams/${exam.slug}`}
                    className="text-slate-600 transition hover:text-indigo-700 dark:text-slate-400 dark:hover:text-indigo-300"
                  >
                    {exam.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
          <strong className="font-semibold text-slate-800 dark:text-slate-200">Disclaimer:</strong> ExamPrep India is an
          independent educational platform and is not officially affiliated with, endorsed by, or connected to NTA, CBSE,
          UPSC, SSC, RBI, IBPS, SBI, IITs, IIMs, the CLAT Consortium, or any government examination authority. Practice
          questions and AI-generated content are clearly labeled and are not official previous year question papers.
          Always verify dates, eligibility, fees, and syllabus rules on official conducting-body websites.
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} ExamPrep India. Independent exam preparation platform.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy-policy" className="hover:text-indigo-700 dark:hover:text-indigo-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-indigo-700 dark:hover:text-indigo-300">
              Terms & Conditions
            </Link>
            <Link href="/faq" className="hover:text-indigo-700 dark:hover:text-indigo-300">
              FAQ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
