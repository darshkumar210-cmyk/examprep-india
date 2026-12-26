import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { ExamConfig, StudyPlanRow } from "./types";

function pdfSafe(text: string): string {
  return text
    .replace(/[–—]/g, "-")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/₹/g, "Rs. ")
    .replace(/[^\x20-\x7E\n]/g, "");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = pdfSafe(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(trial, size) <= maxWidth) {
      current = trial;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function buildStudyPlanPdf(
  exam: ExamConfig,
  plans: StudyPlanRow[],
  durationWeeks: number,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const blue = rgb(0.145, 0.388, 0.922);
  const dark = rgb(0.06, 0.09, 0.16);
  const grey = rgb(0.35, 0.41, 0.5);
  const light = rgb(0.91, 0.94, 0.99);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 50;
  const maxWidth = pageWidth - margin * 2;
  const pages: PDFPage[] = [];

  const addPage = (): PDFPage => {
    const page = doc.addPage([pageWidth, pageHeight]);
    pages.push(page);
    page.drawRectangle({ x: 0, y: pageHeight - 10, width: pageWidth, height: 10, color: blue });
    return page;
  };

  let page = addPage();
  let y = pageHeight - 64;
  page.drawText(pdfSafe("ExamPrep India"), { x: margin, y, size: 10, font: bold, color: blue });
  y -= 26;
  const headingLines = wrapText(`${exam.name} Study Plan`, bold, 22, maxWidth);
  for (const line of headingLines) {
    page.drawText(line, { x: margin, y, size: 22, font: bold, color: dark });
    y -= 28;
  }
  const label = durationWeeks === 26 ? "6-Month Plan (26 weeks)" : "3-Month Plan (13 weeks)";
  page.drawText(pdfSafe(label), { x: margin, y, size: 12, font: bold, color: blue });
  y -= 20;
  const intro =
    "A week-by-week schedule with one main subject, one secondary subject and a clear weekly outcome. Adjust the days to your real timetable, keep one day for rest, and never skip the weekly review.";
  for (const line of wrapText(intro, font, 10, maxWidth)) {
    page.drawText(line, { x: margin, y, size: 10, font, color: grey });
    y -= 14;
  }
  y -= 12;
  page.drawLine({ start: { x: margin, y }, end: { x: pageWidth - margin, y }, thickness: 1, color: light });
  y -= 24;

  for (const plan of plans) {
    const heading = `Week ${plan.week_number}  |  ${plan.title}`;
    const bodyLines = wrapText(plan.content, font, 10, maxWidth);
    const blockHeight = 22 + bodyLines.length * 14 + 12;
    if (y - blockHeight < 52) {
      page = addPage();
      y = pageHeight - 56;
    }
    page.drawText(pdfSafe(heading), { x: margin, y, size: 11.5, font: bold, color: dark });
    y -= 17;
    for (const line of bodyLines) {
      page.drawText(line, { x: margin, y, size: 10, font, color: grey });
      y -= 14;
    }
    y -= 10;
  }

  pages.forEach((p, index) => {
    p.drawText(`ExamPrep India  |  ${exam.name}  |  ${durationWeeks === 26 ? "6-Month" : "3-Month"} Plan`, {
      x: margin,
      y: 28,
      size: 8,
      font,
      color: grey,
    });
    p.drawText(`Page ${index + 1} of ${pages.length}`, {
      x: pageWidth - margin - 50,
      y: 28,
      size: 8,
      font,
      color: grey,
    });
  });

  doc.setTitle(`${exam.name} Study Plan - ${durationWeeks === 26 ? "6 Month" : "3 Month"}`);
  doc.setAuthor("ExamPrep India");
  doc.setSubject("Week-by-week competitive exam preparation plan");
  return doc.save();
}
