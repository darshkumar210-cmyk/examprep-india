"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check } from "lucide-react";
import { btnSecondary } from "@/lib/ui";
import { isSaved, SAVED_EVENT, toggleSaved, type SavedKind } from "@/lib/client-storage";

export function BookmarkButton({
  articleId,
  pyqId,
  variant = "full",
  className = "",
}: {
  articleId?: number;
  pyqId?: number;
  variant?: "full" | "compact";
  className?: string;
}) {
  const kind: SavedKind = typeof articleId === "number" ? "article" : "pyq";
  const id = typeof articleId === "number" ? articleId : Number(pyqId);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isSaved(kind, id));
    sync();
    window.addEventListener(SAVED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SAVED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [kind, id]);

  const handleClick = () => {
    setSaved(toggleSaved(kind, id));
  };

  const label = saved ? "Saved" : "Save";
  const accessibleLabel = saved ? "Remove from saved library" : "Save to your library";
  const title = saved ? "Saved in this browser" : "Save for later. Stored in this browser.";

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={accessibleLabel}
        title={title}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
          saved
            ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
            : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-700"
        } ${className}`}
      >
        {saved ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={accessibleLabel}
      title={title}
      className={`${btnSecondary} ${
        saved
          ? "!border-indigo-300 !bg-indigo-50 !text-indigo-700 dark:!border-indigo-800 dark:!bg-indigo-950/50 dark:!text-indigo-300"
          : ""
      } ${className}`}
    >
      {saved ? (
        <Check className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Bookmark className="h-4 w-4" aria-hidden="true" />
      )}
      {label}
    </button>
  );
}
