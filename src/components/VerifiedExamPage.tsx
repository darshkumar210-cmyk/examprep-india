import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Landmark,
  ListChecks,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { ShareButtons } from "@/components/ShareButtons";
import type { VerifiedExam } from "@/lib/data/verified-exams";
import { SITE_URL } from "@/lib/metadata";
import { badgeClass, btnPrimary, btnSecondary, cardClass } from "@/lib/ui";
import { formatDate } from "@/lib/utils";

const sectionHeading =
  "text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white";

export function VerifiedExamPage({ exam }: { exam: VerifiedExam }) {
  const pageUrl = `${SITE_URL}/exams/${exam.slug}`;
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: exam.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${exam.name}: Exam Guide`,
    description: exam.description,
    url: pageUrl,
    inLanguage: "en-IN",
    about: { "@type": "Thing", name: exam.name },
    isPartOf: { "@type": "WebSite", name: "Exam Prep India", url: SITE_URL },
    dateModified: exam.lastChecked,
  };

  return (
    <>
      <JsonLd data={[pageJsonLd, faqJsonLd]} />

      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="wrap pb-8 pt-5 sm:pb-10 sm:pt-6">
          <Breadcrumbs items={[{ label: "Exams", href: "/exams" }, { label: exam.shortName }]} />

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`${badgeClass} bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300`}>
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Official-source verified
                </span>
                <span className={`${badgeClass} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                  {exam.category}
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                {exam.name}
              </h1>
              <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                Conducted by {exam.conductingBody}
              </p>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {exam.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={exam.officialSite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btnPrimary}
                >
                  Visit official website
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a href="#official-sources" className={btnSecondary}>
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Official sources
                </a>
              </div>
            </div>

            <aside className={`${cardClass} p-5`}>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                How we verify this page
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Dates, vacancies, eligibility and exam rules on this page come only from the official
                sources listed below. We do not use coaching websites or news reports.
              </p>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Last checked
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {formatDate(exam.lastChecked)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Current status
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{exam.status}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Exam Prep India is an independent study platform. Always confirm final dates, rules and
                  results on the official website before you apply.
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-10">
        <div className="wrap space-y-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {exam.quickFacts.map((fact) => (
              <div key={fact.label} className={`${cardClass} p-4`}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {fact.label}
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                  {fact.value}
                </p>
              </div>
            ))}
          </div>

          <AdSlot placement="exam-banner" className="my-2" />

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-8">
              <section className={`${cardClass} p-5 sm:p-6`}>
                <h2 className={`${sectionHeading} flex items-center gap-2`}>
                  <CalendarDays className="h-5 w-5 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                  Latest official updates
                </h2>
                <div className="mt-4 space-y-4">
                  {exam.latestUpdates.map((update) => (
                    <article
                      key={`${update.date}-${update.sourceLabel}`}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        {formatDate(update.date)}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {update.text}
                      </p>
                      <a
                        href={update.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
                      >
                        {update.sourceLabel}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </article>
                  ))}
                </div>
              </section>

              <section className={`${cardClass} p-5 sm:p-6`}>
                <h2 className={`${sectionHeading} flex items-center gap-2`}>
                  <GraduationCap className="h-5 w-5 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                  Eligibility
                </h2>
                <dl className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                  {exam.eligibility.map((item) => (
                    <div key={item.label} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[180px_1fr] sm:gap-4">
                      <dt className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</dt>
                      <dd className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className={`${cardClass} p-5 sm:p-6`}>
                <h2 className={`${sectionHeading} flex items-center gap-2`}>
                  <ListChecks className="h-5 w-5 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                  Exam pattern and selection
                </h2>
                <div className="mt-4 space-y-4">
                  {exam.pattern.map((stage) => (
                    <article
                      key={stage.stage}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{stage.stage}</h3>
                        <span className={`${badgeClass} bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300`}>
                          {stage.mode}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {stage.details.map((detail) => (
                          <li key={detail} className="flex items-start gap-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
                {exam.patternNote && (
                  <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-950/50 dark:text-slate-300">
                    {exam.patternNote}
                  </p>
                )}
              </section>

              <section className={`${cardClass} p-5 sm:p-6`}>
                <h2 className={`${sectionHeading} flex items-center gap-2`}>
                  <ClipboardList className="h-5 w-5 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                  Syllabus and resources
                </h2>
                <dl className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                  {exam.syllabus.map((item) => (
                    <div key={item.label} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[180px_1fr] sm:gap-4">
                      <dt className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</dt>
                      <dd className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className={`${cardClass} p-5 sm:p-6`}>
                <h2 className={sectionHeading}>Frequently asked questions</h2>
                <div className="mt-4">
                  <FaqAccordion items={exam.faqs} />
                </div>
              </section>
            </div>

            <aside className="space-y-6">
              <section className={`${cardClass} p-5`}>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Free practice on Exam Prep India</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Practice sets are editorial. They are not official question papers.
                </p>
                <div className="mt-4 space-y-3">
                  {exam.preparationLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="group block rounded-xl border border-slate-200 p-3.5 transition hover:border-indigo-400 dark:border-slate-800 dark:hover:border-indigo-600"
                    >
                      <span className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        {link.label}
                        <ArrowRight className="h-4 w-4 shrink-0 text-indigo-700 transition group-hover:translate-x-0.5 dark:text-indigo-300" aria-hidden="true" />
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {link.note}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>

              <section id="official-sources" className={`${cardClass} scroll-mt-24 p-5`}>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <Landmark className="h-4 w-4 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                  Official sources
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Every fact on this page is based on these official documents and pages. Last checked{" "}
                  {formatDate(exam.lastChecked)}.
                </p>
                <ul className="mt-3 space-y-2.5">
                  {exam.sources.map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-start gap-1.5 text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300"
                      >
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{source.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={`${cardClass} p-5`}>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <Users className="h-4 w-4 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                  Share this guide
                </h2>
                <div className="mt-3">
                  <ShareButtons url={pageUrl} title={`${exam.name} – verified exam guide`} />
                </div>
              </section>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
