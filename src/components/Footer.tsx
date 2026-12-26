import Link from "next/link";
import { GraduationCap, Instagram, Linkedin, Send, Twitter, Youtube } from "lucide-react";
import { examData } from "@/lib/data/exams";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/exams", label: "Exams Hub" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/study-plan", label: "Study Plan" },
  { href: "/pyqs", label: "PYQs" },
  { href: "/blog", label: "Blog" },
  { href: "/compare", label: "Compare Exams" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const resourceLinks = [
  { href: "/books", label: "Book List" },
  { href: "/mock-tests", label: "Mock Tests" },
  { href: "/cutoffs", label: "Results & Cutoffs" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/bookmarks", label: "Saved Library" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
];

const socialLinks = [
  { href: "https://www.youtube.com/", label: "ExamPrep India on YouTube", icon: Youtube },
  { href: "https://www.instagram.com/", label: "ExamPrep India on Instagram", icon: Instagram },
  { href: "https://x.com/", label: "ExamPrep India on X", icon: Twitter },
  { href: "https://t.me/", label: "ExamPrep India on Telegram", icon: Send },
  { href: "https://www.linkedin.com/", label: "ExamPrep India on LinkedIn", icon: Linkedin },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200/70 bg-white/80 dark:border-white/[0.06] dark:bg-[#060913]">
      <div className="wrap py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="ExamPrep India home">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/25">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                ExamPrep <span className="text-gradient">India</span>
              </span>
            </Link>
            <p className="mt-3 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
              One site. Every exam. Free.
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Free, clear and exam-focused preparation for Indian students. Syllabus, PYQs, study plans, books, mock
              tests, cutoffs and quizzes in one place. No account needed.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-900 dark:text-white">Exams</h2>
            <ul className="mt-4 grid grid-cols-1 gap-x-5 gap-y-2 text-sm sm:grid-cols-2">
              {examData.map((exam) => (
                <li key={exam.slug}>
                  <Link
                    href={`/exams/${exam.slug}`}
                    className="text-slate-600 transition hover:text-indigo-700 dark:text-slate-400 dark:hover:text-indigo-300"
                  >
                    {exam.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-900 dark:text-white">
              Quick links
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {quickLinks.map((item) => (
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
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-900 dark:text-white">
              Resources
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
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
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-400">
          <strong className="font-semibold text-slate-700 dark:text-slate-200">Disclaimer:</strong> ExamPrep India is an
          independent educational website. We are not affiliated with SSC, RBI, IBPS, SBI, UPSC, NTA, IIMs, the CLAT
          Consortium, GATE organising IITs or any government body. Exam dates, cutoffs, fees, book prices and other
          details are indicative. Always check the official notification before you apply or pay.
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-200/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.06] dark:text-slate-400">
          <p>© 2026 ExamPrep India. Built for Indian exam aspirants.</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-indigo-700 dark:hover:text-indigo-300">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="hover:text-indigo-700 dark:hover:text-indigo-300">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
