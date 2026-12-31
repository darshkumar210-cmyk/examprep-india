import type { Metadata } from "next";
import { VerifiedExamPage } from "@/components/VerifiedExamPage";
import { biharPoliceExam } from "@/lib/data/verified-exams";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Bihar Police Constable (CSBC): Eligibility, Exam Pattern, PET & Notices",
  description:
    "Official-source Bihar Police constable guide: latest CSBC advertisement status, eligibility, written exam pattern, PET standards and official CSBC links. Last checked 30 December 2026.",
  path: "/exams/bihar-police",
  keywords: [
    "Bihar Police Constable",
    "CSBC Bihar Police",
    "Bihar Police eligibility",
    "Bihar Police exam pattern",
    "Bihar Police PET",
    "Bihar Police vacancy",
  ],
});

export default function BiharPoliceExamPage() {
  return <VerifiedExamPage exam={biharPoliceExam} />;
}
