import type { ExamRow } from "./types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

export function formatDate(iso: string, options?: { month?: "short" | "long" }): string {
  if (!iso) return "";
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: options?.month ?? "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-IN");
}

export function formatCutoffScore(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, "");
}

export function formatPrice(price: number): string {
  return price === 0 ? "Free" : `₹${price.toLocaleString("en-IN")}`;
}

export function examDateTime(iso: string): Date {
  // All exam dates are planned for 09:00 IST. Dates without a time are treated as 09:00 IST.
  return new Date(`${iso}T09:00:00+05:30`);
}

export function daysUntil(iso: string, now: Date = new Date()): number {
  const target = examDateTime(iso).getTime();
  return Math.ceil((target - now.getTime()) / 86400000);
}

export function isNewNotification(
  exam: Pick<ExamRow, "notification_published_at" | "notification_title">,
  now: Date = new Date(),
): boolean {
  if (!exam.notification_published_at || !exam.notification_title) return false;
  const published = new Date(`${exam.notification_published_at}T00:00:00Z`).getTime();
  if (Number.isNaN(published)) return false;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const diffDays = Math.floor((today - published) / 86400000);
  return diffDays >= 0 && diffDays <= 30;
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length).replace(/\s+\S*$/, "")}…`;
}

export function isSafeNextPath(value: string | null | undefined): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  return value;
}

export function requestOrigin(request: Request): string {
  const firstValue = (name: string) => (request.headers.get(name) ?? "").split(",")[0]?.trim() ?? "";
  const forwardedHost = firstValue("x-forwarded-host");
  const forwardedProto = firstValue("x-forwarded-proto");
  const host = firstValue("host");
  const origin = firstValue("origin");
  const isLoopback = (value: string) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(value);
  const isWildcard = (value: string) => /^(0\.0\.0\.0|\[::\])(:\d+)?$/i.test(value);
  const protoFor = (value: string) =>
    forwardedProto === "http" || forwardedProto === "https" ? forwardedProto : isLoopback(value) ? "http" : "https";

  if (forwardedHost && !isWildcard(forwardedHost)) return `${protoFor(forwardedHost)}://${forwardedHost}`;
  if (host && !isWildcard(host)) return `${protoFor(host)}://${host}`;
  if (origin && /^https?:\/\//i.test(origin) && !/^https?:\/\/(0\.0\.0\.0|\[::\])(:|\/|$)/i.test(origin)) {
    return origin.replace(/\/+$/, "");
  }
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}
