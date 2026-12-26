import type { Metadata } from "next";
import { MockTestsView } from "@/components/views/MockTestsView";
import { firstParam, getExamContext, type SearchParamsRecord } from "@/lib/exam-context";
import { mockTestsMetadata } from "@/lib/section-metadata";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { exam } = getExamContext(firstParam(params.exam));
  return mockTestsMetadata(exam);
}

export default async function MockTestsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const { exam, config } = getExamContext(firstParam(params.exam));
  return <MockTestsView exam={exam} config={config} mode="shared" />;
}
