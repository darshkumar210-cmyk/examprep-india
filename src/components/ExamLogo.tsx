import type { ExamRow } from "@/lib/types";

const sizeClasses: Record<string, string> = {
  sm: "h-9 w-9 rounded-lg",
  md: "h-11 w-11 rounded-xl",
  lg: "h-14 w-14 rounded-2xl",
  xl: "h-16 w-16 rounded-2xl",
};

export function ExamLogo({
  exam,
  size = "md",
}: {
  exam: Pick<ExamRow, "name" | "logo_url">;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  return (
    // The logos are small local SVG files generated at seed time.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={exam.logo_url}
      alt={`${exam.name} logo`}
      width={64}
      height={64}
      className={`${sizeClasses[size]} shrink-0 object-cover shadow-sm`}
      loading="lazy"
    />
  );
}
