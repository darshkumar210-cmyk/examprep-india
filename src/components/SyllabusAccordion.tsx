"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Layers } from "lucide-react";
import type { SyllabusSection } from "@/lib/types";
import { cardClass } from "@/lib/ui";

export function SyllabusAccordion({
  sections,
  subjects,
}: {
  sections: SyllabusSection[];
  subjects: string[];
}) {
  const all = useMemo(
    () => sections.map((section, index) => ({ ...section, key: `section-${index}` })),
    [sections],
  );
  const [subject, setSubject] = useState("All");
  const [openKeys, setOpenKeys] = useState<Set<string>>(() => new Set(all.length ? [all[0].key] : []));

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const section of sections) map.set(section.subject, (map.get(section.subject) ?? 0) + 1);
    return map;
  }, [sections]);

  const filtered = useMemo(
    () => (subject === "All" ? all : all.filter((section) => section.subject === subject)),
    [all, subject],
  );

  const handleFilter = (nextSubject: string) => {
    setSubject(nextSubject);
    const nextFiltered = nextSubject === "All" ? all : all.filter((section) => section.subject === nextSubject);
    setOpenKeys(new Set(nextFiltered.length ? [nextFiltered[0].key] : []));
  };

  const toggle = (key: string) => {
    setOpenKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const chips = [
    { label: "All", value: "All", count: sections.length },
    ...subjects.map((name) => ({ label: name, value: name, count: counts.get(name) ?? 0 })),
  ];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Filter by subject</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Showing {filtered.length} of {sections.length} syllabus sections.
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter syllabus by subject">
        {chips.map((chip) => {
          const active = subject === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              onClick={() => handleFilter(chip.value)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-700 dark:hover:text-blue-300"
              }`}
            >
              {chip.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <div className={`${cardClass} p-6 text-center text-sm text-slate-500 dark:text-slate-400`}>
            No syllabus sections found for this subject.
          </div>
        ) : (
          filtered.map((section) => {
            const open = openKeys.has(section.key);
            return (
              <div key={section.key} className={`${cardClass} overflow-hidden`}>
                <h3>
                  <button
                    type="button"
                    onClick={() => toggle(section.key)}
                    aria-expanded={open}
                    aria-controls={`panel-${section.key}`}
                    className="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-slate-50 sm:px-5 dark:hover:bg-slate-800/50"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      <Layers className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold text-slate-900 dark:text-white">
                        {section.subject}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{section.paper}</span>
                    </span>
                    <span className="hidden shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
                      {section.topics.length} topics
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {open && (
                  <div
                    id={`panel-${section.key}`}
                    className="border-t border-slate-100 px-4 pb-5 pt-4 sm:px-5 dark:border-slate-800"
                  >
                    <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                      {section.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
