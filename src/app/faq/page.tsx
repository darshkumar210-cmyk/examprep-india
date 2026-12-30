import type { Metadata } from "next";
import Link from "next/link";
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { SITE_NAME } from "@/lib/metadata";
import { btnPrimary, btnSecondary, cardClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: `Frequently Asked Questions | ${SITE_NAME}`,
  description:
    "Answers to common questions about ExamPrep India, free mock tests, previous year questions, Firebase dashboard sync, and the AI Study Assistant.",
};

const FAQ_ITEMS: FaqItem[] = [
  {
    q: "Is ExamPrep India free to use?",
    a: "Yes. You can browse all exam guides, syllabus breakdowns, study plans, cutoffs, booklists, editorial practice questions, daily practice sets, and timed mock tests without paying.",
  },
  {
    q: "Are the questions and mock tests official exam papers?",
    a: "No. Practice questions, daily challenges, and timed mock tests are editorial practice resources modeled on common exam patterns. ExamPrep India is not affiliated with UPSC, SSC, NTA, IBPS, SBI, RBI, or any government conducting body. Always verify official notifications, dates, and papers on the respective conducting body's website.",
  },
  {
    q: "How does the Student Dashboard save my progress?",
    a: "When you sign in with Google or email/password, your selected exams, bookmarks, mock test history, daily practice attempts, and study planner items sync securely to your personal Firebase account.",
  },
  {
    q: "What happens if I refresh the page during a mock test?",
    a: "The timed mock test engine keeps your current answers, marked-for-review state, and remaining time in your browser session storage so an accidental refresh does not wipe your active attempt. Final scoring runs server-side with duplicate-submission protection.",
  },
  {
    q: "How does the AI Study Assistant work?",
    a: "The AI Study Assistant runs through a secure server-side API to help with doubt solving, revision notes, flashcards, study planning, concept explanations, answer feedback, and practice quiz generation in English or Hindi. All AI responses are labeled as AI-generated study guidance and should be cross-checked against standard textbooks and official syllabi.",
  },
  {
    q: "Why do I see a message that AI needs configuration?",
    a: "AI features depend on a server-side GEMINI_API_KEY configured in the deployment environment. We never ask students to enter API keys in the browser and never show fabricated AI responses when the key is unavailable.",
  },
  {
    q: "Can I report an incorrect answer or typo in a question?",
    a: "Yes. Use the Report Issue button below any question in the Practice Bank. Reports are queued in the Admin Panel for editorial review.",
  },
  {
    q: "Does ExamPrep India support dark mode?",
    a: "Yes. Click the theme toggle in the top navigation bar to switch between light and dark themes. Your preference is saved in your browser.",
  },
];

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <PageHeader
        breadcrumbs={[{ label: "FAQ" }]}
        eyebrow="Help Center"
        title="Frequently Asked Questions"
        description="Everything you need to know about exams, mock tests, saved progress, data accuracy, and AI study guidance."
      />
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap max-w-3xl space-y-8">
          <FaqAccordion items={FAQ_ITEMS} />
          <div className={`${cardClass} flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center`}>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Still have a question?</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Reach out through our contact form or explore the exam library.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/contact" className={btnPrimary}>
                Contact Us
              </Link>
              <Link href="/exams" className={btnSecondary}>
                Explore Exams
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
