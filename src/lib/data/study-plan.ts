import type { ExamConfig, ExamSubject } from "@/lib/types";

export interface StudyPlanSeed {
  examId: number;
  title: string;
  durationWeeks: number;
  weekNumber: number;
  content: string;
  subject: string;
}

function uniqueTopics(exam: ExamConfig, subject: ExamSubject): string[] {
  const fromSyllabus = exam.syllabus
    .filter((section) => section.subject === subject.name)
    .flatMap((section) => section.topics);
  return Array.from(new Set(fromSyllabus.length ? fromSyllabus : exam.syllabus.flatMap((section) => section.topics)));
}

function phrase(topics: string[], seed: number): string {
  if (!topics.length) return "the core topics of this subject";
  const picked = [0, 1, 2, 3].map((offset) => topics[(seed * 3 + offset) % topics.length]);
  return Array.from(new Set(picked)).join(", ");
}

function phaseFor(durationWeeks: number, week: number): { name: string; index: number } {
  if (durationWeeks === 26) {
    if (week <= 8) return { name: "Foundation", index: 0 };
    if (week <= 14) return { name: "Skill Building", index: 1 };
    if (week <= 20) return { name: "Practice and Mocks", index: 2 };
    if (week <= 24) return { name: "Advanced Practice", index: 3 };
    return { name: "Final Revision", index: 4 };
  }
  if (week <= 4) return { name: "Foundation", index: 0 };
  if (week <= 8) return { name: "Practice and Mocks", index: 2 };
  if (week <= 11) return { name: "Advanced Practice", index: 3 };
  return { name: "Final Revision", index: 4 };
}

function buildContent(
  exam: ExamConfig,
  subject: ExamSubject,
  secondary: ExamSubject,
  phaseIndex: number,
  weekSeed: number,
): string {
  const topics = phrase(uniqueTopics(exam, subject), weekSeed);
  const secondaryTopics = uniqueTopics(exam, secondary);
  const secondaryTopic = secondaryTopics[weekSeed % Math.max(secondaryTopics.length, 1)] ?? secondary.name;

  if (phaseIndex === 0) {
    return `Start with ${subject.name}: study ${topics}. Read the basic concepts from one standard source, make a one-page notes sheet and solve 30 easy to moderate questions. Spend 30 minutes daily on ${secondary.name}, starting with ${secondaryTopic}. End the week with a 25-question sectional test and note every mistake.`;
  }
  if (phaseIndex === 1) {
    return `Move to exam-level questions in ${subject.name}: ${topics}. Solve 40 mixed questions and two previous year sets. Spend 30 minutes daily revising ${secondary.name} (${secondaryTopic}). Take one 50-question sectional test under time and update your error notebook the same day.`;
  }
  if (phaseIndex === 2) {
    return `Focus on ${subject.name}: ${topics}. Attempt two timed sectional tests and one full-length mock this week. Analyse every wrong and skipped question, then redo those questions after two days. Keep 30 minutes daily for ${secondary.name}, especially ${secondaryTopic}.`;
  }
  if (phaseIndex === 3) {
    return `Push accuracy in ${subject.name} with mixed and higher-level questions on ${topics}. Take two full-length mocks and one sectional test. Revise your error notebook twice this week. Use short 20-minute drills for ${secondary.name} and remember key points on ${secondaryTopic}.`;
  }
  return `Revise only, without starting new topics. Go through your formula and notes sheets for ${subject.name}, redo the questions you got wrong in the last three mocks, and take one final full-length mock in exam conditions. Skim ${secondary.name} notes, especially ${secondaryTopic}, and protect your sleep. Keep the last two days light.`;
}

export function buildStudyPlans(exam: ExamConfig): StudyPlanSeed[] {
  const plans: StudyPlanSeed[] = [];
  for (const durationWeeks of [26, 13]) {
    for (let week = 1; week <= durationWeeks; week += 1) {
      const primary = exam.subjects[(week - 1) % exam.subjects.length];
      const secondary = exam.subjects[week % exam.subjects.length];
      const phase = phaseFor(durationWeeks, week);
      plans.push({
        examId: exam.id,
        title: `${phase.name} – ${primary.name}`,
        durationWeeks,
        weekNumber: week,
        content: buildContent(exam, primary, secondary, phase.index, week),
        subject: primary.name,
      });
    }
  }
  return plans;
}
