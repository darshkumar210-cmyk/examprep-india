import type { ExamConfig } from "@/lib/types";
import { bookSeeds } from "./books";

function joinNames(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function buildGuideContent(exam: ExamConfig): string {
  const books = bookSeeds.filter((book) => book.examSlugs.includes(exam.slug)).slice(0, 4);
  const syllabusNames = Array.from(new Set(exam.syllabus.map((item) => item.subject)));
  const firstStages = exam.pattern.slice(0, 3);
  const patternLines = firstStages
    .map((stage) => {
      const numbers =
        stage.questions > 0
          ? `${stage.questions} questions and ${stage.marks} marks`
          : stage.marks > 0
            ? `${stage.marks} marks`
            : "qualifying in nature";
      return `- **${stage.paper}:** ${stage.mode}, ${stage.duration}, ${numbers}.`;
    })
    .join("\n");
  const strategyLines = exam.strategy.map((tip, index) => `${index + 1}. ${tip}`).join("\n");
  const mistakeLines = exam.mistakes.map((item) => `- ${item}`).join("\n");
  const eligibilityLines = exam.eligibility.map((item) => `- ${item}`).join("\n");
  const bookLines = books.length
    ? books
        .map(
          (book) =>
            `- **${book.title}** by ${book.author} (${book.subject}, around ₹${book.price}, rated ${book.rating}/5).`,
        )
        .join("\n")
    : "- Start with the official syllabus and one standard book for each subject.";

  const syllabusHighlights = exam.syllabus
    .slice(0, 7)
    .map((section) => `- **${section.subject} (${section.paper}):** ${joinNames(section.topics.slice(0, 5))}.`)
    .join("\n");

  return `## Overview

${exam.name} is conducted by ${exam.conductingBody}. ${exam.description}

The next tentative exam date is **${formatDate(exam.nextExamDate)}**. The difficulty level is **${exam.difficulty}**, and the average number of applicants is about **${(exam.avgApplicants / 100000).toFixed(1)} lakh**. This guide explains the eligibility, syllabus, exam pattern, a practical preparation strategy, useful books and common mistakes. Use it as a starting map, then check the official notification for any change in rules, dates or paper pattern.

## Eligibility

Before you start preparation, confirm that you meet the basic eligibility conditions. The key points for ${exam.name} are:

${eligibilityLines}

Eligibility rules can change from year to year. Always read the official information bulletin published by ${exam.conductingBody} before you apply. Keep your class 10 and class 12 marksheets, degree certificate, photo identity proof and category certificate ready in scanned form.

## Syllabus

The ${exam.name} syllabus is best studied in small blocks. The main subject areas are ${joinNames(syllabusNames)}. Here is a quick overview of what each area includes:

${syllabusHighlights}

Do not try to finish every topic in the first week. Break the syllabus into weekly targets, cover the basics first, and revise each topic at least twice before the exam. For the full section-wise list, open the [${exam.name} syllabus page](/exams/${exam.slug}/syllabus) and filter it by subject.

## Exam Pattern

The exam pattern tells you what the paper looks like and how you should practise. The main stages are:

${patternLines}

Note the marking scheme, sectional timing and negative marking for each stage. Practise with the same time limit at home. If the exam has a descriptive or skill-test stage, include it in your routine from the start instead of waiting for the written result.

## Preparation Strategy

A good plan for ${exam.name} is simple, regular and measurable. Here is a five-step approach:

${strategyLines}

Along with these steps, follow one fixed source for current affairs and one standard book for each subject. Keep an error notebook and revise it every weekend. Take one full-length mock each week and spend at least as much time analysing it as you spend writing it. A [${exam.shortName} study plan](/exams/${exam.slug}/study-plan) with weekly targets can keep you on track.

## Best Books

You do not need many books. Choose one main book per subject, one question bank and one current affairs source. These titles are commonly used by ${exam.name} aspirants:

${bookLines}

Buy books only after checking the latest edition and syllabus. For the complete list with prices and ratings, see the [${exam.name} book list](/exams/${exam.slug}/books).

## Common Mistakes

Most unsuccessful candidates do not fail because of a lack of material. They fail because of a few repeated mistakes. Avoid these:

${mistakeLines}

One more mistake is comparing your speed with other candidates on social media. Your only useful comparison is with your own last mock score. Track accuracy, time per section and repeated errors.

## Final Words

Preparation for ${exam.name} is a marathon, not a sprint. Start with the official syllabus, build a weekly routine, practise with a timer and revise without skipping. A useful weekly rhythm is simple: finish the planned topics by Friday, take a test on the weekend, and spend Sunday repairing your weak areas. If you fall behind one week, do not abandon the plan. Cut the extra practice and protect the core revision. Progress comes from what you repeat, not from what you read once. Set a small target for each study session, such as twenty questions or one chapter, and mark it done before you close the book. Small finished sessions build more confidence than long unfinished ones.

Use the free resources on ExamPrep India: [previous year questions](/exams/${exam.slug}/pyqs), [mock test comparison](/exams/${exam.slug}/mock-tests), [cutoff trends](/exams/${exam.slug}/cutoffs) and [subject quizzes](/exams/${exam.slug}/quizzes). Keep a simple record of your mock scores, accuracy and time per section. Review that record every two weeks and change one thing at a time. Stay consistent for the next few months, ask for help when a topic refuses to make sense, and your chances of success will improve every single week.
`;
}

export const guideAuthors = ["Ananya Sharma", "Rohan Mehta", "Priya Nair", "Arjun Verma", "Sneha Kapoor", "Vikram Desai"];
