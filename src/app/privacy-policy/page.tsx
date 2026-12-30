import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "Read the Exam Prep India Privacy Policy. Learn what information we collect, how Supabase sign-in, database storage, Groq AI and local storage work, how we protect your data, and the choices you have.",
  path: "/privacy-policy",
  keywords: ["Exam Prep India privacy policy", "privacy", "cookies", "personal data"],
});

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Privacy Policy" }]}
        eyebrow="Legal"
        title="Privacy Policy"
        description="This policy explains what information ExamPrep India collects, why we collect it, how we use it and the choices you have. We keep data collection to the minimum needed to run a free study site."
      />

      <section className="py-8 sm:py-10">
        <div className="wrap">
          <div className={`${cardClass} mx-auto max-w-4xl p-5 sm:p-8 lg:p-10`}>
            <div className="article-body">
              <p>
                <strong>Last updated:</strong> 30 December 2026
              </p>

              <h2>1. Who we are</h2>
              <p>
                ExamPrep India (“we”, “us”, “our”) is an independent educational website that provides free study
                resources for Indian competitive exams. This policy applies to the website, its pages, forms and tools.
                It does not apply to third-party websites that we link to.
              </p>

              <h2>2. Information we collect</h2>
              <p>
                You can read ExamPrep India without creating an account. We collect only the information you give us or
                that is needed to run the site:
              </p>
              <ul>
                <li>
                  <strong>Account details:</strong> sign-in is handled by Supabase Authentication. If you sign in
                  with Google, we receive your name, email address, profile photo URL and a Supabase user ID. If
                  email/password sign-in is used, Supabase stores your email address and a protected password
                  credential; we never see or store your password in plain text.
                </li>
                <li>
                  <strong>Dashboard data:</strong> your selected exams, bookmarks, mock test attempts, daily practice
                  scores, study planner tasks, preferences and notifications are stored in our Supabase Postgres database
                  under your account ID, protected by row level security, so they can sync across devices.
                </li>
                <li>
                  <strong>AI Study Assistant inputs:</strong> when you use an AI tool, your prompt, target exam, subject
                  and language choice are sent to Groq to generate the response. Do not include personal or sensitive
                  information in AI prompts. Your recent AI history is kept only in your browser’s local storage.
                </li>
                <li>
                  <strong>Mock tests and reports:</strong> mock test attempts, question reports and contact messages are
                  stored on our server so scores can be calculated and issues reviewed.
                </li>
                <li>
                  <strong>Messages you send:</strong> your name, email address and message when you use the contact
                  form.
                </li>
                <li>
                  <strong>Newsletter subscriptions:</strong> your email address if you choose to subscribe, and the date
                  of subscription.
                </li>
                <li>
                  <strong>Basic technical data:</strong> standard server logs such as IP address, browser type and pages
                  visited, used for security and to keep the site working. Our hosting provider may keep similar logs.
                </li>
              </ul>
              <p>
                We do not ask for your date of birth, address, ID numbers, payment details or exam roll numbers. Please
                do not send sensitive personal information through the contact form or AI tools.
              </p>

              <h2>3. How we use your information</h2>
              <ul>
                <li>To create and manage your account and sync your dashboard data.</li>
                <li>To generate AI study guidance when you request it.</li>
                <li>To send newsletter emails if you subscribed.</li>
                <li>To reply to your contact messages and fix errors you report.</li>
                <li>To protect the site against abuse, spam and technical faults.</li>
                <li>To understand which pages are useful, using aggregate information only.</li>
              </ul>
              <p>We do not sell your personal information. We do not show third-party advertising based on your data.</p>

              <h2>4. Cookies and local storage</h2>
              <ul>
                <li>
                  <strong>Sign-in session:</strong> Supabase Authentication keeps a session token in your browser so you
                  stay signed in.
                </li>
                <li>
                  <strong>Browser storage:</strong> your theme choice, recent AI history and in-progress mock test draft
                  (session storage) are kept in your browser.
                </li>
                <li>
                  <strong>No advertising cookies:</strong> we do not use advertising or cross-site tracking cookies.
                </li>
              </ul>
              <p>
                You can sign out or clear browser storage at any time. This removes local data such as your theme
                choice, AI history and mock test draft from your device.
              </p>

              <h2>5. Service providers</h2>
              <p>Some features depend on outside providers:</p>
              <ul>
                <li>
                  <strong>Hosting:</strong> our hosting provider (Vercel) runs the site and keeps standard server logs on
                  our behalf.
                </li>
                <li>
                  <strong>Supabase:</strong> Supabase Authentication handles sign-in, and Supabase Postgres stores your
                  dashboard data.
                </li>
                <li>
                  <strong>Groq:</strong> AI Study Assistant prompts are processed by Groq to produce a response.
                </li>
                <li>
                  <strong>External links:</strong> book “Buy” links and mock test “Visit” links open third-party sites.
                  Their privacy practices are governed by their own policies.
                </li>
              </ul>

              <h2>6. Data security and retention</h2>
              <p>
                We use reasonable technical and organisational measures to protect data, including encrypted
                connections in production. No method of storage or transfer is fully secure, so we cannot guarantee
                absolute security. Account and dashboard data stays in Supabase until you ask us to delete it. Contact
                messages are kept for up to 24 months. Newsletter records are kept until you ask us to remove them.
                Local browser data stays on your device until you clear it.
              </p>

              <h2>7. Your choices and rights</h2>
              <ul>
                <li>Sign out of your account at any time.</li>
                <li>Clear your AI history, mock test draft and theme choice from your browser at any time.</li>
                <li>Unsubscribe from the newsletter by contacting us.</li>
                <li>Ask us to delete your account data, a contact message or a newsletter subscription.</li>
                <li>Withdraw consent for optional features without affecting your use of the free study content.</li>
              </ul>
              <p>
                To make a request, use the{" "}
                <Link href="/contact">contact form</Link> and write from the email address you used. We may take up to
                30 days to respond.
              </p>

              <h2>8. Children’s privacy</h2>
              <p>
                The site is intended for students who are preparing for exams after Class 10 or higher. It is not
                directed at children under 13. If you are under 18, please use the site with the permission of a parent
                or guardian.
              </p>

              <h2>9. Changes to this policy</h2>
              <p>
                We may update this policy as the site changes. We will change the “Last updated” date above and, for
                major changes, show a notice on the site. Continued use after an update means you accept the revised
                policy.
              </p>

              <h2>10. Contact</h2>
              <p>
                Questions about this policy? <Link href="/contact">Send us a message</Link>. You can also read our{" "}
                <Link href="/terms-of-service">Terms of Service</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
