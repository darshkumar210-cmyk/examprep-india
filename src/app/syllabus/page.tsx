import type { Metadata } from "next";
import { SyllabusView } from "@/components/views/SyllabusView";
import { firstParam, getExamContext, type SearchParamsRecord } from "@/lib/exam-context";
import { syllabusMetadata } from "@/lib/section-metadata";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { exam } = getExamContext(firstParam(params.exam));
  return syllabusMetadata(exam);
}

export default async function SyllabusPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const { exam, config } = getExamContext(firstParam(params.exam));
  return <SyllabusView exam={exam} config={config} mode="shared" />;
}
