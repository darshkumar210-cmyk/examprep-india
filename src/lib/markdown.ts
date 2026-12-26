import { slugify } from "./utils";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedMarkdown {
  html: string;
  toc: TocItem[];
  wordCount: number;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInline(raw: string): string {
  let text = escapeHtml(raw);
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label: string, href: string) => {
    const external = /^https?:\/\//.test(href);
    const target = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${href}"${target}>${label}</a>`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return text;
}

export function markdownToPlain(markdown: string): string {
  return markdown
    .replace(/\r\n/g, "\n")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/[#>*_`]/g, " ")
    .replace(/^\s*(?:[-*]|\d+\.)\s+/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(markdown: string): number {
  const plain = markdownToPlain(markdown);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

export function getExcerpt(markdown: string, maxLength = 160): string {
  const lines = markdown.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("#") || /^[-*]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) continue;
    const plain = trimmed
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/[*_`]/g, "")
      .trim();
    if (plain.length > 40) {
      if (plain.length <= maxLength) return plain;
      return `${plain.slice(0, maxLength).replace(/\s+\S*$/, "")}…`;
    }
  }
  const plain = markdownToPlain(markdown);
  return plain.length <= maxLength ? plain : `${plain.slice(0, maxLength).replace(/\s+\S*$/, "")}…`;
}

export function renderMarkdown(markdown: string): RenderedMarkdown {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();
  let html = "";
  let paragraph: string[] = [];
  let listType: "ul" | "ol" | null = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    html += `<p>${paragraph.map(renderInline).join(" ")}</p>`;
    paragraph = [];
  };

  const closeList = () => {
    if (!listType) return;
    html += `</${listType}>`;
    listType = null;
  };

  const openList = (type: "ul" | "ol") => {
    if (listType === type) return;
    closeList();
    html += `<${type}>`;
    listType = type;
  };

  const addHeading = (level: 2 | 3, rawText: string) => {
    const text = rawText.replace(/\*\*([^*]+)\*\*/g, "$1").trim();
    const baseId = slugify(text) || `section-${toc.length + 1}`;
    const seen = usedIds.get(baseId) ?? 0;
    const id = seen === 0 ? baseId : `${baseId}-${seen + 1}`;
    usedIds.set(baseId, seen + 1);
    toc.push({ id, text, level });
    html += `<h${level} id="${id}">${renderInline(text)}</h${level}>`;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    const h2 = /^##\s+(.+)$/.exec(trimmed);
    if (h2) {
      flushParagraph();
      closeList();
      addHeading(2, h2[1]);
      continue;
    }

    const h3 = /^###\s+(.+)$/.exec(trimmed);
    if (h3) {
      flushParagraph();
      closeList();
      addHeading(3, h3[1]);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      openList("ul");
      html += `<li>${renderInline(trimmed.replace(/^[-*]\s+/, ""))}</li>`;
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      openList("ol");
      html += `<li>${renderInline(trimmed.replace(/^\d+\.\s+/, ""))}</li>`;
      continue;
    }

    closeList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  closeList();

  return { html, toc, wordCount: countWords(markdown) };
}
