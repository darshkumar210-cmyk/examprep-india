import type { Metadata } from "next";
import { MockTestRunner } from "@/components/MockTestRunner";

export const metadata: Metadata = {
  title: "Mock Test Attempt",
  robots: { index: false, follow: false },
};

export default async function TestAttemptPage({ params }: { params: Promise<{ testId: string }> }) {
  const { testId } = await params;
  return <MockTestRunner testId={testId} />;
}
