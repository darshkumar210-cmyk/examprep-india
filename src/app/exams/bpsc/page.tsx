import type { Metadata } from "next";
import { VerifiedExamPage } from "@/components/VerifiedExamPage";
import { bpscExam } from "@/lib/data/verified-exams";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "BPSC CCE 2027: 72nd Exam Date, Vacancies, Eligibility & Pattern",
  description:
    "Official-source BPSC CCE guide: 72nd Integrated CCE Preliminary exam on 17 January 2027, 1,189 vacancies, eligibility, selection stages and official BPSC links. Last checked 30 December 2026.",
  path: "/exams/bpsc",
  keywords: [
    "BPSC CCE",
    "BPSC 72nd CCE",
    "BPSC exam date",
    "BPSC eligibility",
    "BPSC exam pattern",
    "Bihar PSC",
  ],
});

export default function BpscExamPage() {
  return <VerifiedExamPage exam={bpscExam} />;
}
