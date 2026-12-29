import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/metadata";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} – ${SITE_TAGLINE}`,
    short_name: "Exam Prep India",
    description:
      "Free preparation for 18 Indian competitive exams: syllabus, study plans, previous year questions, books, mock tests, cutoffs, quizzes and guides.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f9fd",
    theme_color: "#4f46e5",
    lang: "en-IN",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
