import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service – Exam Prep India",
  description:
    "Read the Terms of Service for Exam Prep India. These rules explain acceptable use, educational disclaimers, third-party links, intellectual property and limitation of liability.",
  path: "/terms-of-service",
  keywords: ["Exam Prep India terms of service", "terms of use", "website terms"],
});

export default function TermsOfServicePage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Terms of Service" }]}
        eyebrow="Legal"
        title="Terms of Service"
        description="These terms apply to your use of ExamPrep India. By using the site, you agree to them. Please read them along with our Privacy Policy."
      />

      <section className="py-8 sm:py-10">
        <div className="wrap">
          <div className={`${cardClass} mx-auto max-w-4xl p-5 sm:p-8 lg:p-10`}>
            <div className="article-body">
              <p>
                <strong>Last updated:</strong> 29 December 2026
              </p>

              <h2>1. Acceptance of these terms</h2>
              <p>
                ExamPrep India (“we”, “us”, “our”) provides free educational content and tools through this website.
                By accessing or using the site, submitting a form or downloading a file, you agree
                to these Terms of Service and our <Link href="/privacy-policy">Privacy Policy</Link>. If you do not
                agree, please do not use the site.
              </p>

              <h2>2. Educational purpose only</h2>
              <p>
                All content on ExamPrep India is for general study and information. It does not create a tutor-student,
                agent, legal or professional relationship. We are not a coaching institute and we do not guarantee
                admission, selection, a minimum score or any particular result in any examination. Your preparation and
                performance depend on your own effort.
              </p>

              <h2>3. Accuracy and official sources</h2>
              <p>
                We work to keep dates, eligibility rules, exam patterns, syllabus topics, cutoffs, book prices and mock
                test details accurate. However, exams and official notifications change often. Where details are
                tentative, illustrative or placeholder, we label them or describe them as indicative. You must check the
                official notification and official website of the conducting body before you apply, pay a fee or make
                any decision. Do not rely only on this site for deadlines or legal eligibility.
              </p>

              <h2>4. Your account</h2>
              <p>
                You can create a free account with only your name. No email address and no password are needed. The
                account, your session, saved articles, saved questions and quiz scores are stored only in your own
                browser using local storage. We do not store your account on our servers, so the account works only on
                the browser and device where you created it. You can sign out or clear the data at any time from your
                browser settings or from the saved library page. Anyone who uses this browser and enters the same name
                can open the same account, so do not create an account on a shared or public device if you do not want
                another person to see your details or saved items.
              </p>

              <h2>5. Acceptable use</h2>
              <p>You agree not to:</p>
              <ul>
                <li>Copy, scrape, republish or resell a substantial part of the site or its question bank.</li>
                <li>Use automated tools to overload, attack or probe the site.</li>
                <li>Upload viruses, spam or unlawful content through any form.</li>
                <li>Impersonate another person or submit false contact details.</li>
                <li>Use the site in a way that breaks any applicable law or the rights of others.</li>
              </ul>
              <p>We may limit or block access to protect the site, its users or third parties.</p>

              <h2>6. User submissions</h2>
              <p>
                When you submit a contact message, you allow us to store and read it so that we can reply and improve
                the site. For newsletter sign-ups, we store your email address to send you updates you requested. Do
                not send confidential, abusive or unlawful content. You can unsubscribe from the newsletter at any time.
              </p>

              <h2>7. Intellectual property</h2>
              <p>
                The original articles, explanations, layout and design of ExamPrep India are owned by us or used with
                permission. You may read, print and use them for personal, non-commercial study. You may share short
                extracts with a link to the page. You may not republish full articles or large parts of the question
                bank without written permission.
              </p>
              <p>
                Exam names, abbreviations and logos belong to their respective authorities, boards, institutes or
                organisations. We use them only to identify the exams we write about. We are not affiliated with,
                endorsed by or connected to any of those bodies.
              </p>

              <h2>8. Third-party links and purchases</h2>
              <p>
                Book buy links, mock test links, social media links and other external links lead to websites we do not
                control. We are not responsible for their content, availability, prices, delivery or privacy practices.
                Any purchase you make is solely between you and that seller. We may receive a small commission from some
                links at no extra cost to you; this never affects our ratings or advice.
              </p>

              <h2>9. Downloads</h2>
              <p>
                Study plan PDFs and other downloads are provided for personal use. Keep a copy of anything you need. We
                may change or stop offering a download at any time.
              </p>

              <h2>10. Limitation of liability</h2>
              <p>
                The site is provided on an “as is” and “as available” basis without warranties of any kind, to the
                fullest extent permitted by law. We are not liable for any direct, indirect, incidental or consequential
                loss arising from your use of the site, reliance on its content, missed deadlines, examination outcomes
                or third-party links. Where liability cannot be excluded, it is limited to the amount you paid us for
                the specific service, which for free content is zero.
              </p>

              <h2>11. Changes and availability</h2>
              <p>
                We may add, change, suspend or remove features and content at any time without notice. We try to keep
                the site available, but we do not guarantee uninterrupted access. If we make major changes to these
                terms, we will update the “Last updated” date and may show a notice on the site. Continued use after a
                change means you accept the new terms.
              </p>

              <h2>12. Governing law</h2>
              <p>
                These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of
                the competent courts in India.
              </p>

              <h2>13. Contact</h2>
              <p>
                If you have a question about these terms, please <Link href="/contact">contact us</Link> through the
                contact form.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
