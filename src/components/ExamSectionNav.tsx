import Link from "next/link";
import {
  BookMarked,
  BookOpen,
  CalendarRange,
  ClipboardList,
  FileQuestion,
  GraduationCap,
  Home,
  LibraryBig,
  ListChecks,
} from "lucide-react";

export type ExamSectionKey =
  | "overview"
  | "syllabus"
  | "study-plan"
  | "pyqs"
  | "books"
  | "mock-tests"
  | "cutoffs"
  | "quizzes";

const sections = [
  { key: "overview", label: "Overview", icon: Home },
  { key: "syllabus", label: "Syllabus", icon: ClipboardList },
  { key: "study-plan", label: "Study Plan", icon: CalendarRange },
  { key: "pyqs", label: "PYQs", icon: FileQuestion },
  { key: "books", label: "Books", icon: LibraryBig },
  { key: "mock-tests", label: "Mock Tests", icon: ListChecks },
  { key: "cutoffs", label: "Cutoffs", icon: GraduationCap },
  { key: "quizzes", label: "Quizzes", icon: BookOpen },
] as const;

export function ExamSectionNav({
  examSlug,
  active,
}: {
  examSlug: string;
  active: ExamSectionKey;
}) {
  return (
    <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="wrap">
        <nav aria-label="Exam sections" className="no-scrollbar -mb-px flex gap-1 overflow-x-auto">
          {sections.map((section) => {
            const href = section.key === "overview" ? `/exams/${examSlug}` : `/exams/${examSlug}/${section.key}`;
            const isActive = section.key === active;
            const Icon = section.icon;
            return (
              <Link
                key={section.key}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300"
                    : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {section.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export function ExamGuideIcon() {
  return <BookMarked className="h-4 w-4" aria-hidden="true" />;
}
