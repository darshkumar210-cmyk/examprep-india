import { examData } from "./data/exams";
import { guideAuthors } from "./data/guide";
import type { ArticleRow, ExamConfig } from "./types";
import { daysUntil, formatDate } from "./utils";

export const WEEKLY_CATEGORY = "Weekly";

const WEEK_MS = 7 * 86400000;
/** The weekly series starts on Monday, 21 December 2026 (UTC). */
const ANCHOR_WEEK = Date.UTC(2026, 11, 21);
/** Show the current week and the seven weeks before it. */
const WEEKS_TO_SHOW = 8;
const WEEKLY_ID_BASE = 9_000_000;

interface WeeklyTheme {
  key: string;
  title: string;
  summary: string;
  actions: string[];
}

const THEMES: WeeklyTheme[] = [
  {
    key: "rhythm",
    title: "Build a steady study rhythm",
    summary:
      "This week is about fixing a daily routine that you can repeat for the next month. A steady timetable beats a burst of long study days followed by a tired week.",
    actions: [
      "Block two fixed study slots each day, one in the morning and one in the evening.",
      "Start every slot with a 10-minute revision of the previous day's notes.",
      "Keep one light day with only revision, so you do not burn out.",
    ],
  },
  {
    key: "pyq",
    title: "Practise with previous year questions",
    summary:
      "This week is about learning from real questions. Previous year questions show you how the exam asks a topic, which is often different from how a textbook explains it.",
    actions: [
      "Solve one question set for your main subject and time yourself.",
      "Mark every question you guessed correctly as a weak area, not as a correct answer.",
      "Write down the reason for each mistake in one line.",
    ],
  },
  {
    key: "revision",
    title: "Revise weak topics deeply",
    summary:
      "This week is about going back to the topics you keep getting wrong. Deep revision of a few weak topics gives you more marks than a quick read of everything.",
    actions: [
      "List the three topics where you lose the most marks.",
      "Re-read the basic concept and write a one-page summary for each topic.",
      "Try 10 questions from each weak topic after every revision session.",
    ],
  },
  {
    key: "mock",
    title: "Take a mock test and analyse it",
    summary:
      "This week is about testing yourself under exam conditions. A mock test is useful only when you spend at least as long analysing it as you spent writing it.",
    actions: [
      "Take one timed mock test without a break or a phone nearby.",
      "Sort every mistake into three groups: concept, calculation and silly error.",
      "Rewrite the solution for each wrong question in your own words.",
    ],
  },
  {
    key: "speed",
    title: "Improve speed and accuracy",
    summary:
      "This week is about answering correctly in less time. Speed without accuracy loses marks, so always track both together.",
    actions: [
      "Do three short timed drills of 15 minutes each.",
      "Use the elimination method on questions you are unsure about.",
      "Learn the best order to attempt sections, starting with your strongest subject.",
    ],
  },
  {
    key: "syllabus",
    title: "Close the gaps in your syllabus",
    summary:
      "This week is about checking what you have not covered yet. A simple checklist stops a small topic from becoming a surprise on exam day.",
    actions: [
      "Tick every topic you have studied at least twice.",
      "Pick two unchecked topics and finish them before Sunday.",
      "Read the exam pattern again and match each section with your study plan.",
    ],
  },
  {
    key: "notifications",
    title: "Track dates, notifications and applications",
    summary:
      "This week is about the practical side of the exam. Many students prepare well and still miss a form or a document check, so give it a fixed day.",
    actions: [
      "Check the official website of the conducting body for a new notification.",
      "Prepare your documents, photo and signature in the required size early.",
      "Write every important date in one place and set a reminder before the last date.",
    ],
  },
  {
    key: "calm",
    title: "Stay calm and trust your preparation",
    summary:
      "This week is about a healthy routine, clear revision and a confident mind. Sleep, food and short breaks are part of your preparation, not a break from it.",
    actions: [
      "Revise your own notes instead of new books.",
      "Take a 15-minute walk or light exercise every day.",
      "Sleep at a fixed time and avoid screens for 30 minutes before bed.",
    ],
  },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function startOfUtcWeek(time: number): number {
  const date = new Date(time);
  const dayStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const weekday = date.getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;
  return dayStart - daysSinceMonday * 86400000;
}

function isoDate(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

function weekLabel(time: number): string {
  return formatDate(isoDate(time), { month: "long" });
}

function buildWeeklyContent(
  exam: ExamConfig,
  weekStart: number,
  seriesNumber: number,
  theme: WeeklyTheme,
): string {
  const subjects = exam.subjects.length > 0 ? exam.subjects : [{ name: "General Studies", slug: "general", bank: "gk" }];
  const rotation = seriesNumber % subjects.length;
  const ordered = [...subjects.slice(rotation), ...subjects.slice(0, rotation)];
  const primary = ordered[0];
  const secondary = ordered[1] ?? ordered[0];
  const others = ordered.slice(2);
  const dateText = weekLabel(weekStart);
  const daysLeft = daysUntil(exam.nextExamDate, new Date(weekStart));
  const countdown = daysLeft > 0 ? `${daysLeft} days before the exam` : "close to the exam date";
  const stage = exam.pattern[0];
  const strategy = exam.strategy[0] ?? "Study one topic at a time and review it before you move on.";
  const strategySecond = exam.strategy[1] ?? "Write short notes for each topic so revision is quick.";
  const mistakes = exam.mistakes.slice(0, 3);
  const themeActionA = theme.actions[0];
  const themeActionB = theme.actions[1];
  const themeActionC = theme.actions[2] ?? theme.actions[0];

  const dayPlan = [
    `${DAYS[0]}: ${themeActionA} Start with ${primary.name.toLowerCase()} and write a short note of what you cover.`,
    `${DAYS[1]}: ${themeActionB} Keep the session focused on ${primary.name.toLowerCase()}.`,
    `${DAYS[2]}: Study ${secondary.name.toLowerCase()} for 60 minutes. Read the syllabus topics first, then solve practice questions.`,
    `${DAYS[3]}: ${themeActionC} Use this day to revise Monday and Tuesday notes.`,
    `${DAYS[4]}: Solve a mixed set of questions from ${primary.name.toLowerCase()} and ${secondary.name.toLowerCase()}.`,
    `${DAYS[5]}: Take a timed practice test or a subject quiz and check every answer.`,
    `${DAYS[6]}: Rest, light revision and a weekly review. Plan the next week in 15 minutes.`,
  ];

  const othersLine =
    others.length > 0
      ? `Cover ${others.map((subject) => subject.name).join(", ")} in short 30-minute sessions so they stay fresh.`
      : `Use the extra time to revise ${primary.name.toLowerCase()} and ${secondary.name.toLowerCase()} once more.`;

  const lines = [
    `This weekly planner is for the ${exam.name} exam and covers the week starting ${dateText}. The plan gives you one clear focus, a simple day-by-day routine and free practice links for ${exam.shortName}. It arrives at a useful time: the next ${exam.shortName} exam is planned for ${exam.nextExamDate ? formatDate(exam.nextExamDate, { month: "long" }) : "a date to be notified"}, which leaves ${countdown}.`,
    ``,
    `## This week's focus: ${theme.title}`,
    ``,
    `${theme.summary} ${strategy} ${strategySecond}`,
    ``,
    `## Subjects to cover`,
    ``,
    `- **Primary subject: ${primary.name}.** Give this subject your first study slot each day and finish the week with a short self-test.`,
    `- **Second subject: ${secondary.name}.** Study it on three days this week and connect it to the questions you missed last week.`,
    others.length > 0 ? `- **Also in rotation:** ${others.map((subject) => subject.name).join(", ")}.` : `- **Revision:** revise your notes for both subjects on Sunday.`,
    ``,
    `## Your seven-day plan`,
    ``,
    ...dayPlan.map((item, index) => `${index + 1}. ${item}`),
    ``,
    `## Practice targets for ${exam.shortName}`,
    ``,
    `- Practise ${exam.shortName} [previous year questions](/exams/${exam.slug}/pyqs) and read the explanation for every wrong answer.`,
    `- Take the [${primary.name} quiz](/quizzes/${exam.slug}/${primary.slug}) and try to score at least 7 out of 10.`,
    `- Check the [${exam.shortName} syllabus](/exams/${exam.slug}/syllabus) and tick the topics you revised this week.`,
    `- If you have not read it yet, open the [${exam.name} 2027 preparation guide](/blog/${exam.slug}-2027-preparation-guide).`,
    `- Note down your [${exam.shortName} study plan](/exams/${exam.slug}/study-plan) progress and your target for next week.`,
    ``,
    `## Exam pattern reminder`,
    ``,
    stage
      ? `The first stage of ${exam.name} is ${stage.paper}. It is held in ${stage.mode.toLowerCase()} mode and lasts ${stage.duration}. ${stage.questions > 0 ? `Expect about ${stage.questions} questions` : "Check the official notification for the number of questions"}${stage.marks > 0 ? ` and ${stage.marks} marks` : ""}.${stage.sections.length > 0 ? ` The main sections are ${stage.sections.slice(0, 4).join(", ")}.` : ""}`
      : `${exam.name} is conducted by ${exam.conductingBody}. Check the official notification for the latest pattern.`,
    ``,
    `The exam is rated ${exam.difficulty} in our 2027 calendar. Around ${exam.avgApplicants.toLocaleString("en-IN")} candidates apply on average, so regular practice matters more than last-minute reading.`,
    ``,
    `## Common mistakes to avoid`,
    ``,
    ...mistakes.map((mistake) => `- ${mistake}`),
    ``,
    `## Weekly checklist`,
    ``,
    `- Study at least five days this week, even if some days are short.`,
    `- Finish the practice targets above and record your score.`,
    `- Revise your one-page notes on Sunday.`,
    `- Plan the next week before Monday morning.`,
    ``,
    `## Final words`,
    ``,
    `You do not need a perfect week. You need a week that moves you forward. Follow the plan as closely as you can, note what worked and adjust the next week. For more free ${exam.shortName} material, open the [${exam.name} hub](/exams/${exam.slug}) and choose your next step. Check the official ${exam.conductingBody} notification for final dates and rules before you apply.`,
  ];

  return lines.join("\n");
}

export function currentWeekStart(now: Date = new Date()): number {
  return Math.max(ANCHOR_WEEK, startOfUtcWeek(now.getTime()));
}

let cachedWeekIndex = -1;
let cachedArticles: ArticleRow[] = [];

export function getWeeklyArticles(now: Date = new Date()): ArticleRow[] {
  const weekStart = currentWeekStart(now);
  const currentIndex = Math.floor((weekStart - ANCHOR_WEEK) / WEEK_MS);
  if (cachedWeekIndex === currentIndex) return cachedArticles;
  const firstIndex = Math.max(0, currentIndex - (WEEKS_TO_SHOW - 1));
  const articles: ArticleRow[] = [];

  for (let index = firstIndex; index <= currentIndex; index += 1) {
    const start = ANCHOR_WEEK + index * WEEK_MS;
    const theme = THEMES[index % THEMES.length];
    const date = isoDate(start);
    const seriesNumber = index + 1;

    examData.forEach((exam, examIndex) => {
      articles.push({
        id: WEEKLY_ID_BASE + index * 100 + examIndex,
        title: `${exam.name} Weekly Planner: ${theme.title} (Week of ${weekLabel(start)})`,
        slug: `${exam.slug}-weekly-${date}`,
        content: buildWeeklyContent(exam, start, seriesNumber, theme),
        category: WEEKLY_CATEGORY,
        author: guideAuthors[(index + examIndex) % guideAuthors.length],
        published_date: date,
        views: 260 + ((index * 17 + examIndex * 29) % 48) * 9,
        exam_ids: [exam.id],
      });
    });
  }

  cachedWeekIndex = currentIndex;
  cachedArticles = articles.sort((a, b) => b.published_date.localeCompare(a.published_date) || b.id - a.id);
  return cachedArticles;
}

export function getWeeklyArticleBySlug(slug: string, now: Date = new Date()): ArticleRow | null {
  return getWeeklyArticles(now).find((article) => article.slug === slug) ?? null;
}

export function getWeeklyArticleById(id: number, now: Date = new Date()): ArticleRow | null {
  return getWeeklyArticles(now).find((article) => article.id === id) ?? null;
}
