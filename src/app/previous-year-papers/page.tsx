import type { Metadata } from "next";
import { PyqsView } from "@/components/views/PyqsView";
import { firstParam, getExamContext, type SearchParamsRecord } from "@/lib/exam-context";
import { getPyqFilterMeta, getPyqs } from "@/lib/queries";
import { pyqsMetadata } from "@/lib/section-metadata";

function resolveFilters(params: SearchParamsRecord, examId: number) {
  const meta = getPyqFilterMeta(examId);
  const rawSubject = firstParam(params.subject);
  const subject = meta.subjects.find((item) => item.label === rawSubject)?.label;
  const rawYear = Number(firstParam(params.year));
  const year = meta.years.includes(rawYear) ? rawYear : undefined;
  const rawDifficulty = firstParam(params.difficulty);
  const difficulty = meta.difficulties.includes(rawDifficulty ?? "") ? rawDifficulty : undefined;
  return { meta, filters: { subject, year, difficulty } };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { exam } = getExamContext(firstParam(params.exam));
  return pyqsMetadata(exam);
}

export default async function PreviousYearPapersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const { exam, config } = getExamContext(firstParam(params.exam));
  const { meta, filters } = resolveFilters(params, exam.id);
  const pyqs = getPyqs({ examId: exam.id, ...filters });

  return (
    <PyqsView
      exam={exam}
      config={config}
      meta={meta}
      pyqs={pyqs}
      current={filters}
      mode="shared"
    />
  );
}
