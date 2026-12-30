import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/PasswordResetForms";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Set New Password",
  description: "Choose a new password for your Exam Prep India account.",
  path: "/reset-password",
  noIndex: true,
});

export default function ResetPasswordPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Sign In", href: "/login" }, { label: "Set New Password" }]}
        eyebrow="Student Account"
        title="Set a new password"
        description="Choose a strong password with at least 8 characters."
      />
      <section className="py-10">
        <div className="wrap">
          <div className={`${cardClass} mx-auto max-w-md p-6 sm:p-8`}>
            <ResetPasswordForm />
          </div>
        </div>
      </section>
    </>
  );
}
