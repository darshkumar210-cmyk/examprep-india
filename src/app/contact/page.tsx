import type { Metadata } from "next";
import Link from "next/link";
import { Clock, MessageSquareText, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Contact Exam Prep India – Feedback, Corrections & Questions",
  description:
    "Contact the Exam Prep India team. Send feedback, report a correction or broken link, or suggest a topic. Your message is stored securely and answered within two working days.",
  path: "/contact",
  keywords: ["contact Exam Prep India", "exam preparation feedback", "report broken link"],
});

export default function ContactPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Contact" }]}
        eyebrow="Contact"
        title="Get in touch"
        description="Found a mistake, a broken link or a topic we should add? Send us a message. We read every submission and use it to improve the site for other aspirants."
      />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className={`${cardClass} p-5 sm:p-8`}>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Send us a message
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Fill in the form below. We need your name and email only so that we can reply.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>

            <aside className="space-y-4">
              <div className={`${cardClass} p-5`}>
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  What to expect
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  We usually reply within two working days. For corrections, we may update the page first and write back
                  once it is fixed. We do not provide personal counselling or coaching over the contact form.
                </p>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <MessageSquareText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  Before you write
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  <li>• Include the page URL if you are reporting a correction.</li>
                  <li>• Mention the exam name and, if possible, the official source.</li>
                  <li>• Check the latest official notification for urgent date or eligibility questions.</li>
                  <li>• Do not share passwords, OTPs, card numbers or other sensitive details.</li>
                </ul>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  How we store your message
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Submissions are stored in our contact records with your name, email, message and the time you sent
                  it. We use them only to reply and improve the site. Read our{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
                  >
                    Privacy Policy
                  </Link>{" "}
                  to learn more.
                </p>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Other ways to explore</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>
                    <Link href="/about" className="font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-300">
                      Learn about our team and mission
                    </Link>
                  </li>
                  <li>
                    <Link href="/exams" className="font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-300">
                      Browse all 18 exam hubs
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-300">
                      Read the latest preparation articles
                    </Link>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
