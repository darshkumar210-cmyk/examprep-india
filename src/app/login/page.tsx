import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Create Account or Sign In",
    description: "Create your free ExamPrep India account or sign in to continue your exam preparation.",
    path: "/login",
  }),
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Account" }]}
        eyebrow="Your account"
        title="Create your free account or sign in"
        description="Use your name, email and password. Your account is saved in this browser only, so you can pick up your saved library and quiz scores from where you left them."
      />

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="wrap">
          <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className={`${cardClass} p-5 sm:p-8`}>
              <AuthForm defaultMode="signup" redirectTo="/" />
            </div>

            <aside className="space-y-4">
              <div className={`${cardClass} p-5`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">What your account gives you</h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  <li>• Saved articles and previous year questions in one library.</li>
                  <li>• Quiz score history for every subject you practise.</li>
                  <li>• A personal welcome on the home page and header.</li>
                </ul>
              </div>

              <div className={`${cardClass} p-5`}>
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  Your privacy
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Your name, email and password hash are stored in this browser only. They are not sent to our servers.
                  Read the{" "}
                  <Link href="/privacy-policy" className="font-semibold text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300">
                    Privacy Policy
                  </Link>{" "}
                  for details.
                </p>
              </div>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
              >
                Continue to the home page
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
