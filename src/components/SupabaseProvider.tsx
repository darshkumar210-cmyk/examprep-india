"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { ADMIN_EMAILS, isSupabaseConfigured, supabase } from "@/lib/supabase";

export interface StudentProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: "student" | "admin";
  selectedExams: string[];
  targetYear: number;
  preferredLanguage: "en" | "hi";
  dailyGoalMinutes: number;
}

export interface AppUser {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  emailVerified: boolean;
}

interface AuthContextValue {
  user: AppUser | null;
  profile: StudentProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  updateStudentProfile: (
    patch: Partial<
      Pick<StudentProfile, "displayName" | "selectedExams" | "targetYear" | "preferredLanguage" | "dailyGoalMinutes">
    >,
  ) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const SupabaseAuthContext = createContext<AuthContextValue | null>(null);

const DEFAULT_PROFILE_FIELDS = {
  selectedExams: ["ssc-cgl"],
  targetYear: 2027,
  preferredLanguage: "en" as const,
  dailyGoalMinutes: 120,
};

function toAppUser(sessionUser: NonNullable<Session["user"]>): AppUser {
  const meta = sessionUser.user_metadata || {};
  return {
    uid: sessionUser.id,
    email: sessionUser.email || "",
    displayName: (meta.display_name || meta.full_name || sessionUser.email?.split("@")[0] || "Student") as string,
    photoURL: (meta.avatar_url || meta.picture) as string | undefined,
    emailVerified: Boolean(sessionUser.email_confirmed_at || sessionUser.confirmed_at),
  };
}

async function loadProfile(sessionUser: NonNullable<Session["user"]>): Promise<StudentProfile> {
  const appUser = toAppUser(sessionUser);
  const fallback: StudentProfile = {
    uid: appUser.uid,
    displayName: appUser.displayName || "Student",
    email: appUser.email,
    photoURL: appUser.photoURL,
    role: ADMIN_EMAILS.includes(appUser.email.toLowerCase()) ? "admin" : "student",
    ...DEFAULT_PROFILE_FIELDS,
  };
  if (!isSupabaseConfigured) return fallback;

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("display_name, email, photo_url, role, selected_exams, target_year, preferred_language, daily_goal_minutes")
      .eq("id", appUser.uid)
      .maybeSingle();

    if (error) return fallback;

    if (!data) {
      const insertPayload = {
        id: appUser.uid,
        display_name: (appUser.displayName || "Student").slice(0, 80),
        email: appUser.email.slice(0, 160),
        photo_url: appUser.photoURL ? appUser.photoURL.slice(0, 500) : null,
        role: "student",
        selected_exams: DEFAULT_PROFILE_FIELDS.selectedExams,
        target_year: DEFAULT_PROFILE_FIELDS.targetYear,
        preferred_language: DEFAULT_PROFILE_FIELDS.preferredLanguage,
        daily_goal_minutes: DEFAULT_PROFILE_FIELDS.dailyGoalMinutes,
      };
      await supabase.from("profiles").upsert(insertPayload, { onConflict: "id" });
      return fallback;
    }

    const role = data.role === "admin" || ADMIN_EMAILS.includes(appUser.email.toLowerCase()) ? "admin" : "student";
    return {
      uid: appUser.uid,
      displayName: String(data.display_name || appUser.displayName || "Student"),
      email: String(data.email || appUser.email),
      photoURL: data.photo_url || appUser.photoURL,
      role,
      selectedExams: Array.isArray(data.selected_exams)
        ? data.selected_exams.map(String).slice(0, 10)
        : DEFAULT_PROFILE_FIELDS.selectedExams,
      targetYear: typeof data.target_year === "number" ? data.target_year : 2027,
      preferredLanguage: data.preferred_language === "hi" ? "hi" : "en",
      dailyGoalMinutes: typeof data.daily_goal_minutes === "number" ? data.daily_goal_minutes : 120,
    };
  } catch {
    return fallback;
  }
}

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const syncSession = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    if (!nextSession?.user) {
      setProfile(null);
      setAuthReady(true);
      return;
    }
    try {
      const loaded = await loadProfile(nextSession.user);
      setProfile(loaded);
    } catch {
      setProfile(null);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthReady(true);
      return;
    }
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) void syncSession(data.session ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      // Defer Supabase calls out of the auth callback to avoid deadlocks.
      window.setTimeout(() => {
        if (active) void syncSession(nextSession ?? null);
      }, 0);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [syncSession]);

  const user = useMemo<AppUser | null>(() => (session?.user ? toAppUser(session.user) : null), [session]);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    if (profile?.role === "admin") return true;
    return ADMIN_EMAILS.includes(user.email.toLowerCase());
  }, [user, profile]);

  const signInWithGoogle = useCallback(async () => {
    if (!isSupabaseConfigured) throw new Error("Supabase is not configured.");
    const origin = window.location.origin;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${origin}/auth/callback`, queryParams: { prompt: "select_account" } },
    });
    if (error) throw error;
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) throw new Error("Supabase is not configured.");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);

  const signupWithEmail = useCallback(async (name: string, email: string, password: string) => {
    if (!isSupabaseConfigured) throw new Error("Supabase is not configured.");
    const origin = window.location.origin;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { display_name: name.trim().slice(0, 80), full_name: name.trim().slice(0, 80) },
        emailRedirectTo: `${origin}/auth/callback`,
      },
    });
    if (error) throw error;
    return { needsConfirmation: !data.session };
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!isSupabaseConfigured) return null;
    try {
      const { data } = await supabase.auth.getSession();
      return data.session?.access_token ?? null;
    } catch {
      return null;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session?.user) return;
    setProfile(await loadProfile(data.session.user));
  }, []);

  const updateStudentProfile = useCallback(
    async (
      patch: Partial<
        Pick<StudentProfile, "displayName" | "selectedExams" | "targetYear" | "preferredLanguage" | "dailyGoalMinutes">
      >,
    ) => {
      if (!session?.user) throw new Error("Not signed in.");
      const safePatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (typeof patch.displayName === "string") {
        safePatch.display_name = patch.displayName.trim().slice(0, 80) || "Student";
      }
      if (Array.isArray(patch.selectedExams)) {
        safePatch.selected_exams = patch.selectedExams.map((s) => String(s).slice(0, 80)).slice(0, 10);
      }
      if (typeof patch.targetYear === "number") {
        safePatch.target_year = Math.max(2025, Math.min(2035, Math.round(patch.targetYear)));
      }
      if (patch.preferredLanguage === "hi" || patch.preferredLanguage === "en") {
        safePatch.preferred_language = patch.preferredLanguage;
      }
      if (typeof patch.dailyGoalMinutes === "number") {
        safePatch.daily_goal_minutes = Math.max(15, Math.min(720, Math.round(patch.dailyGoalMinutes)));
      }
      const { error } = await supabase.from("profiles").update(safePatch).eq("id", session.user.id);
      if (error) throw error;
      if (typeof safePatch.display_name === "string") {
        await supabase.auth.updateUser({ data: { display_name: safePatch.display_name } }).catch(() => {});
      }
      await refreshProfile();
    },
    [session, refreshProfile],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      isAdmin,
      signInWithGoogle,
      loginWithEmail,
      signupWithEmail,
      logout,
      getIdToken,
      updateStudentProfile,
      refreshProfile,
    }),
    [
      user,
      profile,
      authReady,
      isAdmin,
      signInWithGoogle,
      loginWithEmail,
      signupWithEmail,
      logout,
      getIdToken,
      updateStudentProfile,
      refreshProfile,
    ],
  );

  return <SupabaseAuthContext.Provider value={value}>{children}</SupabaseAuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(SupabaseAuthContext);
  if (!ctx) throw new Error("useAuth must be used inside SupabaseProvider.");
  return ctx;
}
