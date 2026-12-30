import type { Metadata } from "next";
import { FirebaseAuthCard } from "@/components/FirebaseAuthCard";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Create Free Account",
    description: "Sign up for ExamPrep India to save bookmarks, track mock test history, and organize your study plan.",
    path: "/signup",
    noIndex: true,
  }),
};

export default function SignupPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Sign Up" }]}
        eyebrow="Free Registration"
        title="Create your student account"
        description="Start tracking your mock tests, bookmarked questions, accuracy trends, and weekly study goals."
      />
      <section className="py-10">
        <div className="wrap">
          <div className={`${cardClass} mx-auto max-w-lg p-6 sm:p-8`}>
            <FirebaseAuthCard mode="signup" />
          </div>
        </div>
      </section>
    </>
  );
}
