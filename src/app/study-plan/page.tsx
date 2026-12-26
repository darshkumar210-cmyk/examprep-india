import type { Metadata } from "next";
import { StudyPlanView } from "@/components/views/StudyPlanView";
import { firstParam, getExamContext, type SearchParamsRecord } from "@/lib/exam-context";
import { studyPlanMetadata } from "@/lib/section-metadata";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { exam } = getExamContext(firstParam(params.exam));
  return studyPlanMetadata(exam);
}

export default async function StudyPlanPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const { exam, config } = getExamContext(firstParam(params.exam));
  return <StudyPlanView exam={exam} config={config} mode="shared" />;
}
