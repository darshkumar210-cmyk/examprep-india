import type { Metadata } from "next";
import { CutoffsView } from "@/components/views/CutoffsView";
import { firstParam, getExamContext, type SearchParamsRecord } from "@/lib/exam-context";
import { cutoffsMetadata } from "@/lib/section-metadata";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { exam } = getExamContext(firstParam(params.exam));
  return cutoffsMetadata(exam);
}

export default async function CutoffsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const { exam, config } = getExamContext(firstParam(params.exam));
  return <CutoffsView exam={exam} config={config} mode="shared" />;
}
