import Link from "next/link";
import { ArrowRight, BookOpen, Compass, FileQuestion } from "lucide-react";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

const helpfulLinks = [
  {
    href: "/exams",
    icon: Compass,
    title: "Exams Hub",
    text: "Browse all 18 exam hubs with dates, pattern and free resources.",
  },
  {
    href: "/pyqs",
    icon: FileQuestion,
    title: "Previous Year Questions",
    text: "Practise filtered questions with answers and explanations.",
  },
  {
    href: "/quizzes",
    icon: BookOpen,
    title: "Subject Quizzes",
    text: "Take a 10-question quiz and check your score instantly.",
  },
];

export default function NotFound() {
  return (
    <section className="py-16 sm:py-24">
      <div className="wrap">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-6xl font-extrabold tracking-tight text-blue-600 sm:text-7xl dark:text-blue-400">404</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            We could not find that page
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
            The page may have moved, or the link may be wrong. Try the search bar in the header, or start again from one
            of the links below.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className={btnPrimary}>
              Back to home
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/exams" className={btnSecondary}>
              Explore exams
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-4xl">
          <h2 className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            Popular places to start
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {helpfulLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`${cardClass} group p-5 transition hover:border-blue-300 hover:shadow-md dark:hover:border-blue-800`}
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                    {link.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{link.text}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
