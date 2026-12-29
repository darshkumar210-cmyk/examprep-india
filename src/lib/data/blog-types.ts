export interface BlogSeed {
  title: string;
  slug: string;
  category: "Strategy" | "Tips" | "News" | "Analysis" | "Book Reviews";
  author: string;
  publishedDate: string;
  views: number;
  examSlugs: string[];
  content: string;
}

export const BLOG_CATEGORIES = ["Strategy", "Tips", "News", "Analysis", "Book Reviews"] as const;
