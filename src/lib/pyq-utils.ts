import { getPyqFilterMeta } from "./queries";

export interface ParsedPyqFilter {
  subject: string;
  year: number;
  label: string;
  slug: string;
}

/** Parse a clean subject-year filter slug such as "quant-2024" for one exam. */
export function parsePyqFilter(examId: number, filter: string): ParsedPyqFilter | null {
  const match = /^(.+)-(\d{4})$/.exec(filter);
  if (!match) return null;
  const meta = getPyqFilterMeta(examId);
  const subject = meta.subjects.find((item) => item.slug === match[1]);
  const year = Number(match[2]);
  if (!subject || !meta.years.includes(year)) return null;
  return {
    subject: subject.label,
    year,
    label: `${subject.label} ${year}`,
    slug: `${subject.slug}-${year}`,
  };
}
