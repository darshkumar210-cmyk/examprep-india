import type { Metadata } from "next";
import { BooksView } from "@/components/views/BooksView";
import { firstParam, getExamContext, type SearchParamsRecord } from "@/lib/exam-context";
import { booksMetadata } from "@/lib/section-metadata";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { exam } = getExamContext(firstParam(params.exam));
  return booksMetadata(exam);
}

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const { exam, config } = getExamContext(firstParam(params.exam));
  return <BooksView exam={exam} config={config} mode="shared" />;
}
