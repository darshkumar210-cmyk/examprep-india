import type { Metadata } from "next";
import { QuizzesView } from "@/components/views/QuizzesView";
import { firstParam, getExamContext, type SearchParamsRecord } from "@/lib/exam-context";
import { quizzesMetadata } from "@/lib/section-metadata";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { exam } = getExamContext(firstParam(params.exam));
  return quizzesMetadata(exam);
}

export default async function QuizzesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const { exam, config } = getExamContext(firstParam(params.exam));
  return <QuizzesView exam={exam} config={config} mode="shared" />;
}
