"use client";

import { useEffect, useState } from "react";
import { examDateTime } from "@/lib/utils";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

function getTimeLeft(targetDate: string): TimeLeft {
  const diff = examDateTime(targetDate).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    done: false,
  };
}

export function CountdownTimer({ targetDate, examName }: { targetDate: string; examName: string }) {
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTime(getTimeLeft(targetDate));
    const id = window.setInterval(() => setTime(getTimeLeft(targetDate)), 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);

  const cells = [
    { label: "Days", value: time?.days },
    { label: "Hours", value: time?.hours },
    { label: "Minutes", value: time?.minutes },
    { label: "Seconds", value: time?.seconds },
  ];

  return (
    <div>
      <div
        className="grid grid-cols-4 gap-2 sm:gap-3"
        role="timer"
        aria-label={`Time left for ${examName}${time ? `: ${time.days} days` : ""}`}
      >
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-2 py-3 text-center dark:border-slate-700 dark:bg-slate-950/60"
          >
            <span className="block text-2xl font-bold tabular-nums tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {cell.value === undefined ? "--" : String(cell.value).padStart(2, "0")}
            </span>
            <span className="mt-1 block text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {cell.label}
            </span>
          </div>
        ))}
      </div>
      {time?.done && (
        <p className="mt-3 text-sm font-semibold text-blue-700 dark:text-blue-300">
          The exam day is here. Stay calm and give your best.
        </p>
      )}
    </div>
  );
}
