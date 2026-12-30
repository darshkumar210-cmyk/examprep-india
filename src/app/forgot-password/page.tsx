import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/PasswordResetForms";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Forgot Password",
  description: "Reset your Exam Prep India account password with a secure email link.",
  path: "/forgot-password",
  noIndex: true,
});

export default function ForgotPasswordPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Sign In", href: "/login" }, { label: "Forgot Password" }]}
        eyebrow="Student Account"
        title="Reset your password"
        description="Enter the email linked to your account. We will send a secure link to set a new password."
      />
      <section className="py-10">
        <div className="wrap">
          <div className={`${cardClass} mx-auto max-w-md p-6 sm:p-8`}>
            <ForgotPasswordForm />
          </div>
        </div>
      </section>
    </>
  );
}
