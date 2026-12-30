"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/FirebaseProvider";
import { useToast } from "@/components/ui/Primitives";
import { btnPrimary, cardClass, inputClass, labelClass } from "@/lib/ui";

export default function DashboardProfilePage() {
  const { user, profile, updateStudentProfile } = useAuth();
  const { pushToast } = useToast();

  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || "");
  const [targetYear, setTargetYear] = useState(profile?.targetYear ?? 2027);
  const [preferredLanguage, setPreferredLanguage] = useState<"en" | "hi">(profile?.preferredLanguage ?? "en");
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(profile?.dailyGoalMinutes ?? 120);
  const [saving, setSaving] = useState(false);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateStudentProfile({
        displayName,
        targetYear,
        preferredLanguage,
        dailyGoalMinutes,
      });
      pushToast("Profile preferences saved.", "success");
    } catch {
      pushToast("Could not update profile.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile & Preferences</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your display name, exam target year, language preference, and daily study target.
        </p>
      </div>

      <form onSubmit={(e) => void handleSave(e)} className={`${cardClass} max-w-xl space-y-4 p-6`}>
        <div>
          <label htmlFor="prof-email" className={labelClass}>
            Email (managed by Firebase Auth)
          </label>
          <input id="prof-email" type="email" disabled value={user?.email || ""} className={`${inputClass} opacity-70`} />
        </div>
        <div>
          <label htmlFor="prof-name" className={labelClass}>
            Display name
          </label>
          <input
            id="prof-name"
            type="text"
            required
            maxLength={80}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-year" className={labelClass}>
              Target exam year
            </label>
            <input
              id="prof-year"
              type="number"
              min={2025}
              max={2035}
              value={targetYear}
              onChange={(e) => setTargetYear(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="prof-goal" className={labelClass}>
              Daily study goal (minutes)
            </label>
            <input
              id="prof-goal"
              type="number"
              min={15}
              max={720}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="prof-lang" className={labelClass}>
            Preferred study language
          </label>
          <select
            id="prof-lang"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value === "hi" ? "hi" : "en")}
            className={inputClass}
          >
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
          </select>
        </div>
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Save Preferences
        </button>
      </form>
    </div>
  );
}
