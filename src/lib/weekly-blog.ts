import { BLOG_CATEGORIES } from "./data/blog-types";
import { verifiedExamData } from "./data/verified-exams";
import { groqChatCompletion } from "./groq";
import { countWords, getExcerpt } from "./markdown";
import { slugify } from "./utils";

export const WEEKLY_BLOG_AUTHOR = "Exam Prep India Editorial";

export interface WeeklyBlogTopic {
  key: string;
  title: string;
  category: (typeof BLOG_CATEGORIES)[number];
  angle: string;
  links: string[];
  tags: string[];
}

export const WEEKLY_BLOG_TOPICS: WeeklyBlogTopic[] = [
  {
    key: "bpsc-prelims-study-plan",
    title: "BPSC 72nd CCE Prelims 2027: 8-Week Study Plan",
    category: "Exam Strategies",
    angle:
      "Give a practical 8-week study plan for BPSC Prelims covering polity, history, geography, economy, science, environment and Bihar-specific general studies, with weekly targets, revision, mock tests and daily practice. Do not claim an official syllabus.",
    links: ["/exams/bpsc", "/study-plan", "/daily-practice", "/practice"],
    tags: ["BPSC CCE", "BPSC 72nd CCE", "Bihar PSC", "Prelims", "Study Plan"],
  },
  {
    key: "bihar-police-written-exam-pattern",
    title: "Bihar Police Constable Written Exam: Pattern & Preparation",
    category: "Government Job Updates",
    angle:
      "Explain the written exam preparation for Bihar Police Constable: subject areas, objective practice, qualifying rule, time management and mock analysis. Use only official facts from the verified context. Remind readers to verify the latest CSBC advertisement.",
    links: ["/exams/bihar-police", "/quizzes", "/daily-practice", "/exams"],
    tags: ["Bihar Police Constable", "CSBC", "Bihar Police", "Written Exam", "Preparation"],
  },
  {
    key: "bihar-police-pet-guide",
    title: "Bihar Police PET Preparation: Run, Shot Put & High Jump",
    category: "Exam Strategies",
    angle:
      "Explain how to train safely for the Bihar Police Physical Efficiency Test: running endurance, shot put technique, high jump practice, weekly schedule, recovery and common mistakes. Mention only PET details from the verified context and tell readers to check the official CSBC notice.",
    links: ["/exams/bihar-police", "/study-plan", "/blog"],
    tags: ["Bihar Police PET", "Bihar Police Constable", "Physical Test", "CSBC", "Fitness"],
  },
  {
    key: "bpsc-mains-answer-writing",
    title: "BPSC Mains Answer Writing: Structure, Time & Practice",
    category: "Exam Strategies",
    angle:
      "Teach BPSC Mains descriptive answer writing: understanding the question, introduction-body-conclusion, use of facts, word limits, time management and a weekly practice routine. Do not invent paper patterns beyond the verified context.",
    links: ["/exams/bpsc", "/daily-practice", "/blog"],
    tags: ["BPSC Mains", "BPSC CCE", "Answer Writing", "Bihar PSC", "Descriptive Exam"],
  },
  {
    key: "bpsc-prelims-negative-marking",
    title: "BPSC Prelims Negative Marking: Smart Attempt Strategy",
    category: "Exam Strategies",
    angle:
      "Explain how negative marking changes attempt strategy in BPSC Prelims, how to decide when to skip, how to use mock tests to calibrate risk, and how to handle difficult questions. Use only verified context and advise checking the official BPSC notice.",
    links: ["/exams/bpsc", "/quizzes", "/daily-practice"],
    tags: ["BPSC Prelims", "Negative Marking", "BPSC CCE", "Exam Strategy", "Bihar PSC"],
  },
  {
    key: "bihar-current-affairs-weekly-revision",
    title: "Bihar Current Affairs for BPSC & Bihar Police: Weekly Method",
    category: "Current Affairs",
    angle:
      "Give a weekly method to collect, revise and test Bihar and national current affairs for BPSC and Bihar Police exams: note-making, monthly revision, linking static topics and avoiding unreliable sources. Do not invent news, dates or events.",
    links: ["/exams/bpsc", "/exams/bihar-police", "/daily-practice", "/blog"],
    tags: ["Bihar Current Affairs", "BPSC", "Bihar Police", "Current Affairs", "Revision"],
  },
  {
    key: "bpsc-with-graduation",
    title: "How to Prepare for BPSC While Completing Graduation",
    category: "Study Tips",
    angle:
      "Offer a realistic routine for college students preparing for BPSC CCE: semester priorities, daily study blocks, weekend mocks, note-making and revision. Keep the advice general and practical.",
    links: ["/exams/bpsc", "/study-plan", "/daily-practice"],
    tags: ["BPSC Preparation", "BPSC CCE", "College Students", "Study Plan", "Bihar PSC"],
  },
  {
    key: "bpsc-mock-test-analysis",
    title: "BPSC Prelims Mock Test Analysis: Fix Weak Areas",
    category: "Exam Strategies",
    angle:
      "Explain how to analyse BPSC Prelims mock tests step by step: accuracy, silly mistakes, time per question, topic gaps, negative-marking decisions and a follow-up practice plan.",
    links: ["/exams/bpsc", "/quizzes", "/practice", "/daily-practice"],
    tags: ["BPSC Prelims", "Mock Test", "BPSC CCE", "Exam Strategy", "Practice"],
  },
  {
    key: "bihar-exam-daily-timetable",
    title: "Daily Study Timetable for BPSC and Bihar Police Aspirants",
    category: "Study Tips",
    angle:
      "Provide a flexible daily and weekly timetable for students preparing for BPSC or Bihar Police, with morning, afternoon and evening blocks, revision, current affairs, a physical training slot and rest. Explain how to adapt it to school, college or work.",
    links: ["/exams/bpsc", "/exams/bihar-police", "/study-plan", "/daily-practice"],
    tags: ["Study Timetable", "BPSC", "Bihar Police", "Study Tips", "Bihar Exams"],
  },
  {
    key: "bpsc-prelims-books-sources",
    title: "BPSC Prelims Books and Sources: What to Read First",
    category: "Exam Preparation",
    angle:
      "Help students choose a small, reliable set of BPSC Prelims sources: NCERT basics, standard subject books, Bihar-specific general studies, the official syllabus and current affairs. Do not invent book prices or claim official recommendations; tell readers to verify the latest BPSC syllabus.",
    links: ["/exams/bpsc", "/exams", "/syllabus", "/books"],
    tags: ["BPSC Books", "BPSC Prelims", "BPSC CCE", "Bihar PSC", "Preparation"],
  },
  {
    key: "bihar-police-common-mistakes",
    title: "Bihar Police Constable Preparation: 7 Common Mistakes",
    category: "Exam Preparation",
    angle:
      "Give seven practical mistakes Bihar Police Constable aspirants make in written exam and PET preparation, with simple fixes. Keep it general and avoid unverified claims.",
    links: ["/exams/bihar-police", "/daily-practice", "/quizzes"],
    tags: ["Bihar Police Constable", "CSBC", "Exam Preparation", "Mistakes", "Bihar Police"],
  },
  {
    key: "bpsc-revision-strategy",
    title: "BPSC Prelims Revision Strategy: Revise Without Burnout",
    category: "Study Tips",
    angle:
      "Explain spaced revision, active recall, error notebooks and weekly revision plans for BPSC Prelims. Give a 4-week revision template and ways to stay calm.",
    links: ["/exams/bpsc", "/study-plan", "/daily-practice"],
    tags: ["BPSC Revision", "BPSC Prelims", "BPSC CCE", "Memory", "Study Tips"],
  },
  {
    key: "bihar-police-physical-standards",
    title: "Bihar Police Physical Standards: What Candidates Should Check",
    category: "Government Job Updates",
    angle:
      "Explain how to read the Bihar Police physical standards and PET rules in the official CSBC advertisement, what to verify for height, chest, running, shot put and high jump, and how to prepare documents and fitness. Use only the verified context and do not invent numbers.",
    links: ["/exams/bihar-police", "/study-plan", "/blog"],
    tags: ["Bihar Police", "Physical Standards", "PET", "CSBC", "Bihar Police Constable"],
  },
  {
    key: "bpsc-and-bihar-police-practice-routine",
    title: "BPSC and Bihar Police Practice Routine: Questions First",
    category: "Exam Preparation",
    angle:
      "Show how to build a daily practice routine mixing subject quizzes, previous-year style questions, mock tests and error review for BPSC and Bihar Police. Remind readers that practice questions are not official papers.",
    links: ["/exams/bpsc", "/exams/bihar-police", "/practice", "/daily-practice", "/quizzes"],
    tags: ["Practice Routine", "BPSC", "Bihar Police", "Mock Tests", "Bihar Exams"],
  },
];

export interface WeeklyBlogWindow {
  weekKey: string;
  start: Date;
  end: Date;
  topic: WeeklyBlogTopic;
}

function utcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Monday 00:00 UTC to next Monday 00:00 UTC, aligned with the weekly Monday cron. */
export function getWeeklyBlogWindow(now: Date = new Date()): WeeklyBlogWindow {
  const day = utcDay(now);
  const isoDay = day.getUTCDay() || 7;
  const start = new Date(day);
  start.setUTCDate(start.getUTCDate() - (isoDay - 1));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);

  const thursday = new Date(day);
  thursday.setUTCDate(thursday.getUTCDate() + (4 - isoDay));
  const isoYear = thursday.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const week = Math.ceil(((thursday.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const topic = WEEKLY_BLOG_TOPICS[(week + isoYear) % WEEKLY_BLOG_TOPICS.length];

  return { weekKey: `${isoYear}-W${String(week).padStart(2, "0")}`, start, end, topic };
}

function verifiedFactsContext(): string {
  return verifiedExamData
    .map((exam) => {
      const facts = [
        ...exam.quickFacts,
        ...exam.eligibility,
        ...exam.pattern.map((stage) => ({
          label: stage.stage,
          value: `${stage.mode}. ${stage.details.join(" ")}`,
        })),
      ]
        .map((fact) => `${fact.label}: ${fact.value}`)
        .join("; ");
      return `- ${exam.name} (official site: ${exam.officialSite}; last checked ${exam.lastChecked}): ${facts}`;
    })
    .join("\n");
}

export function buildWeeklyBlogPrompt(topic: WeeklyBlogTopic): { system: string; user: string } {
  return {
    system:
      "You are the senior editorial writer for Exam Prep India, an Indian exam preparation website. Write original, accurate, helpful study articles in clear Indian English for students preparing for Bihar exams only: BPSC CCE and Bihar Police Constable. Do not write about other states, UPSC, SSC, RRB or any other exam. Never invent exam dates, vacancy counts, fees, age limits, official notices, cut-off marks or statistics. If you mention a specific official detail, use only the VERIFIED OFFICIAL FACTS provided in the user message. Otherwise give general preparation advice and tell readers to check the official website. Reply with valid JSON only, with no markdown code fences.",
    user: `Write this week's article for Exam Prep India.

Topic: ${topic.title}
Category: ${topic.category}
Angle: ${topic.angle}
Suggested tags: ${topic.tags.join(", ")}

VERIFIED OFFICIAL FACTS (use only if relevant; do not add any other official dates, numbers or claims):
${verifiedFactsContext()}

Requirements:
- Write 1,100 to 1,500 words of markdown content. Start with a short intro paragraph. Do not repeat the title as a # heading because the page shows the title separately.
- Use 6 to 8 clear ## H2 sections with short paragraphs, bullet lists and practical examples.
- Include an FAQ section with 3 or 4 questions as ## or ### headings, and a final "Bottom line" or "Next steps" section.
- Include at least 3 internal links using markdown links like [label](/path). Use only these paths: ${topic.links.join(", ")}. Do not add external links, tables, raw HTML or code fences.
- The whole article must stay on Bihar exams only (BPSC CCE and Bihar Police Constable). Do not cover other states or other exams such as UPSC, SSC or RRB.
- Advice must be practical for self-study students in Bihar. Mention BPSC CCE and Bihar Police Constable where relevant to the topic.
- Do not claim that practice questions are official previous year papers.
- Write an SEO title of 45 to 58 characters. Put the primary keyword first. Keep it factual and compelling, with no clickbait or fake promises.
- Write an SEO meta description of 135 to 155 characters with the primary keyword and a clear benefit.
- Write a slug of 4 to 8 lowercase words separated by hyphens. Do not include dates unless needed.
- Pick the category from this list: ${BLOG_CATEGORIES.join(", ")}. Prefer "${topic.category}".

Return one JSON object in this exact shape:
{"title":"Article title for the page","slug":"article-slug","category":"${topic.category}","content":"Markdown article content","seoTitle":"Short SEO title","seoDescription":"Short SEO meta description","tags":["tag one","tag two","tag three","tag four"]}`,
  };
}

export interface GeneratedWeeklyArticle {
  title: string;
  slug: string;
  category: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  tags: string[];
}

function cleanupRawText(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json|markdown)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function extractJsonObject(text: string): Record<string, unknown> | null {
  const cleaned = cleanupRawText(text);
  const candidates: unknown[] = [];
  try {
    candidates.push(JSON.parse(cleaned));
  } catch {
    // Fall through to brace extraction.
  }
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      candidates.push(JSON.parse(cleaned.slice(start, end + 1)));
    } catch {
      // Ignore malformed JSON fragments.
    }
  }
  for (const candidate of candidates) {
    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      return candidate as Record<string, unknown>;
    }
  }
  return null;
}

function limitAtWord(value: string, max: number): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,:;.\-\s]+$/, "").trim();
}

function normalizeTags(value: unknown, fallback: string[]): string[] {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  const tags = raw
    .map((tag) => (typeof tag === "string" ? tag.replace(/^#/, "").trim() : ""))
    .filter(Boolean)
    .slice(0, 8);
  return Array.from(new Set(tags.length ? tags : fallback));
}

function sanitizeInternalLinks(content: string, allowedLinks: string[]): string {
  const allowed = new Set(allowedLinks);
  return content.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label: string, href: string) => {
    if (href.startsWith("/") && allowed.has(href)) return match;
    return label;
  });
}

export function parseWeeklyBlogResponse(rawText: string, topic: WeeklyBlogTopic): GeneratedWeeklyArticle {
  const record = extractJsonObject(rawText);
  if (!record) throw new Error("The model did not return a valid JSON article.");

  const title = typeof record.title === "string" ? record.title.replace(/\s+/g, " ").trim() : "";
  if (title.length < 10 || title.length > 170) {
    throw new Error("The generated article title is not valid.");
  }

  let slug = slugify(typeof record.slug === "string" && record.slug.trim() ? record.slug : title).slice(0, 80);
  slug = slug.replace(/-+$/g, "");
  if (slug.length < 3) throw new Error("The generated article slug is not valid.");

  let content = typeof record.content === "string" ? cleanupRawText(record.content) : "";
  content = content.replace(/^#\s+[^\n]+\n+/, "").trim();
  content = sanitizeInternalLinks(content, topic.links);
  if (content.length > 78000) content = content.slice(0, 78000).trim();
  if (content.length < 1200 || countWords(content) < 550) {
    throw new Error("The generated article content is too short.");
  }

  const allowedCategories = BLOG_CATEGORIES as readonly string[];
  const rawCategory = typeof record.category === "string" ? record.category.trim() : "";
  const category = allowedCategories.includes(rawCategory) ? rawCategory : topic.category;

  const rawSeoTitle =
    typeof record.seoTitle === "string"
      ? record.seoTitle
      : typeof record.seo_title === "string"
        ? record.seo_title
        : "";
  let seoTitle = limitAtWord(rawSeoTitle || title, 60);
  if (seoTitle.length < 10) seoTitle = limitAtWord(title, 60);

  const rawSeoDescription =
    typeof record.seoDescription === "string"
      ? record.seoDescription
      : typeof record.seo_description === "string"
        ? record.seo_description
        : "";
  let seoDescription = limitAtWord(rawSeoDescription || getExcerpt(content, 155), 155);
  if (seoDescription.length < 50) seoDescription = limitAtWord(getExcerpt(content, 155), 155);

  return {
    title,
    slug,
    category,
    content,
    seoTitle,
    seoDescription,
    tags: normalizeTags(record.tags, topic.tags),
  };
}

export async function generateWeeklyBlogArticle(topic: WeeklyBlogTopic): Promise<GeneratedWeeklyArticle> {
  const prompt = buildWeeklyBlogPrompt(topic);
  const rawText = await groqChatCompletion({
    system: prompt.system,
    user: prompt.user,
    json: true,
    temperature: 0.65,
    maxTokens: 4000,
  });
  return parseWeeklyBlogResponse(rawText, topic);
}
