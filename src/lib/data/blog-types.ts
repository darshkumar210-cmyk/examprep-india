export interface BlogSeed {
  title: string;
  slug: string;
  category: "Strategy" | "Tips" | "News" | "Analysis" | "Book Reviews" | "Weekly";
  author: string;
  publishedDate: string;
  views: number;
  examSlugs: string[];
  content: string;
}

export const BLOG_CATEGORIES = ["Strategy", "Tips", "News", "Analysis", "Book Reviews", "Weekly"] as const;

/** Category used for the automatic weekly article that is published for each exam. */
export const WEEKLY_CATEGORY = "Weekly" as const;
