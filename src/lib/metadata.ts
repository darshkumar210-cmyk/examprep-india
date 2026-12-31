import type { Metadata } from "next";

export const SITE_NAME = "Exam Prep India";
export const SITE_TAGLINE = "Your Complete Journey to Exam Success Starts Here";
export const SITE_DESCRIPTION =
  "Prepare for JEE, NEET, UPSC, SSC, Banking, Railway, CUET and other examinations with free mock tests, previous year papers, chapter-wise practice and detailed solutions.";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  section?: string;
  tags?: string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageMetadata({
  title,
  description,
  path,
  keywords,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  section,
  tags,
  noIndex,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const image = `${SITE_URL}/og`;
  const isArticle = type === "article";

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      type: isArticle ? "article" : "website",
      images: [{ url: image, width: 1200, height: 630, alt: `${SITE_NAME} – ${SITE_TAGLINE}` }],
      ...(isArticle
        ? {
            publishedTime,
            modifiedTime: modifiedTime ?? publishedTime,
            authors,
            section,
            tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
