/** Browser-only helpers for saved articles, saved questions and quiz scores. Create a free account to keep your progress. */

export const SAVED_KEY = "ep-saved-v1";
export const QUIZ_HISTORY_KEY = "ep-quiz-history-v1";
export const SAVED_EVENT = "ep-saved-changed";
export const QUIZ_EVENT = "ep-quiz-history-changed";

export type SavedKind = "article" | "pyq";

export interface SavedItem {
  kind: SavedKind;
  id: number;
  savedAt: string;
}

export interface QuizHistoryItem {
  id: string;
  quizId: number;
  quizTitle: string;
  subject: string;
  examName: string;
  examSlug: string;
  score: number;
  total: number;
  completedAt: string;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked. The page still works for this visit.
  }
}

export function getSavedItems(): SavedItem[] {
  const items = readJson<unknown>(SAVED_KEY, []);
  if (!Array.isArray(items)) return [];
  return items.filter(
    (item): item is SavedItem =>
      Boolean(item) &&
      typeof item === "object" &&
      ((item as SavedItem).kind === "article" || (item as SavedItem).kind === "pyq") &&
      typeof (item as SavedItem).id === "number",
  );
}

export function isSaved(kind: SavedKind, id: number): boolean {
  return getSavedItems().some((item) => item.kind === kind && item.id === id);
}

export function toggleSaved(kind: SavedKind, id: number): boolean {
  const items = getSavedItems();
  const exists = items.some((item) => item.kind === kind && item.id === id);
  let next: SavedItem[];
  if (exists) {
    next = items.filter((item) => !(item.kind === kind && item.id === id));
  } else {
    next = [{ kind, id, savedAt: new Date().toISOString() }, ...items];
  }
  writeJson(SAVED_KEY, next);
  window.dispatchEvent(new Event(SAVED_EVENT));
  return !exists;
}

export function getQuizHistory(): QuizHistoryItem[] {
  const items = readJson<unknown>(QUIZ_HISTORY_KEY, []);
  if (!Array.isArray(items)) return [];
  return items.filter(
    (item): item is QuizHistoryItem =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as QuizHistoryItem).quizTitle === "string" &&
      typeof (item as QuizHistoryItem).score === "number" &&
      typeof (item as QuizHistoryItem).total === "number",
  );
}

export function addQuizHistory(entry: Omit<QuizHistoryItem, "id">): void {
  const history = getQuizHistory();
  const item: QuizHistoryItem = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  };
  writeJson(QUIZ_HISTORY_KEY, [item, ...history].slice(0, 50));
  window.dispatchEvent(new Event(QUIZ_EVENT));
}

export function clearQuizHistory(): void {
  writeJson(QUIZ_HISTORY_KEY, []);
  window.dispatchEvent(new Event(QUIZ_EVENT));
}
