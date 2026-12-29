import { examData } from "./exams";
import { buildGuideContent } from "./guide";
import { blogStrategyArticles } from "./blog-extra-1";
import { blogNewsAnalysisArticles } from "./blog-extra-2";
import { blogBookReviewArticles } from "./blog-extra-3";
import type { BlogSeed } from "./blog-types";

export interface ArticleSeed {
  title: string;
  slug: string;
  content: string;
  category: string;
  author: string;
  publishedDate: string;
  views: number;
  examSlugs: string[];
}

export const FEATURED_ARTICLE_SLUGS = [
  "exam-calendar-2027-key-dates",
  "six-month-study-routine",
  "ssc-cgl-vs-ibps-po",
  "neet-ug-2027-preparation-guide",
  "five-books-under-500",
  "seven-revision-habits-of-toppers",
];

export function buildArticleSeeds(): ArticleSeed[] {
  const extras: BlogSeed[] = [
    ...blogStrategyArticles,
    ...blogNewsAnalysisArticles,
    ...blogBookReviewArticles,
  ];
  const extraSeeds: ArticleSeed[] = extras.map((article) => ({
    title: article.title,
    slug: article.slug,
    content: article.content,
    category: article.category,
    author: "Admin",
    publishedDate: article.publishedDate,
    views: 0,
    examSlugs: article.examSlugs,
  }));

  const guideSeeds: ArticleSeed[] = examData.map((exam, index) => {
    const published = new Date(Date.UTC(2026, 10, 2 + index * 2)).toISOString().slice(0, 10);
    return {
      title: `${exam.name} 2027: Complete Preparation Guide`,
      slug: `${exam.slug}-2027-preparation-guide`,
      content: buildGuideContent(exam),
      category: "Strategy",
      author: "Admin",
      publishedDate: published,
      views: 0,
      examSlugs: [exam.slug],
    };
  });

  return [...extraSeeds, ...guideSeeds];
}
