export interface BlogSeed {
  title: string;
  slug: string;
  category: string;
  author: string;
  publishedDate: string;
  views: number;
  examSlugs: string[];
  content: string;
}

export const BLOG_CATEGORIES = [
  "Exam Preparation",
  "Study Tips",
  "Education News",
  "Current Affairs",
  "General Knowledge",
  "Mathematics",
  "Reasoning",
  "English",
  "Government Job Updates",
  "Exam Strategies",
  "Strategy",
  "Tips",
  "News",
  "Analysis",
  "Book Reviews",
] as const;
