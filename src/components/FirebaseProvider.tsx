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
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  sendEmailVerification,
  type User,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  addDoc,
} from "firebase/firestore";
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  db,
  googleProvider,
  testFirestoreConnection,
} from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestore-errors";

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

interface AuthContextValue {
  user: User | null;
  profile: StudentProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  updateStudentProfile: (patch: Partial<Pick<StudentProfile, "displayName" | "selectedExams" | "targetYear" | "preferredLanguage" | "dailyGoalMinutes">>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const FirebaseAuthContext = createContext<AuthContextValue | null>(null);

async function ensureUserProfileDoc(firebaseUser: User): Promise<StudentProfile> {
  const path = `users/${firebaseUser.uid}`;
  const ref = doc(db, "users", firebaseUser.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: firebaseUser.uid,
        displayName: String(data.displayName || firebaseUser.displayName || "Student"),
        email: String(data.email || firebaseUser.email || ""),
        photoURL: typeof data.photoURL === "string" ? data.photoURL : firebaseUser.photoURL ?? undefined,
        role: data.role === "admin" ? "admin" : "student",
        selectedExams: Array.isArray(data.selectedExams) ? data.selectedExams.map(String).slice(0, 10) : [],
        targetYear: typeof data.targetYear === "number" ? data.targetYear : 2027,
        preferredLanguage: data.preferredLanguage === "hi" ? "hi" : "en",
        dailyGoalMinutes: typeof data.dailyGoalMinutes === "number" ? data.dailyGoalMinutes : 120,
      };
    }

    const displayName = (firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Student").slice(0, 80);
    const email = (firebaseUser.email || "").slice(0, 160);
    const payload: Record<string, unknown> = {
      uid: firebaseUser.uid,
      displayName,
      email,
      role: "student",
      selectedExams: ["ssc-cgl"],
      targetYear: 2027,
      preferredLanguage: "en",
      dailyGoalMinutes: 120,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (firebaseUser.photoURL) {
      payload.photoURL = firebaseUser.photoURL.slice(0, 500);
    }
    await setDoc(ref, payload);

    // Seed one welcome notification (bounded single write on account creation)
    try {
      await addDoc(collection(db, "users", firebaseUser.uid, "notifications"), {
        ownerId: firebaseUser.uid,
        title: "Welcome to ExamPrep India",
        message: "Select your target exams in My Exams to personalize your dashboard and study planner.",
        href: "/dashboard/my-exams",
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Non-critical welcome notification
    }

    return {
      uid: firebaseUser.uid,
      displayName,
      email,
      photoURL: firebaseUser.photoURL ?? undefined,
      role: "student",
      selectedExams: ["ssc-cgl"],
      targetYear: 2027,
      preferredLanguage: "en",
      dailyGoalMinutes: 120,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        const loaded = await ensureUserProfileDoc(nextUser);
        setProfile(loaded);
      } catch {
        setProfile({
          uid: nextUser.uid,
          displayName: nextUser.displayName || nextUser.email?.split("@")[0] || "Student",
          email: nextUser.email || "",
          photoURL: nextUser.photoURL ?? undefined,
          role: "student",
          selectedExams: [],
          targetYear: 2027,
          preferredLanguage: "en",
          dailyGoalMinutes: 120,
        });
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    if (profile?.role === "admin") return true;
    return Boolean(user.emailVerified && user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase());
  }, [user, profile]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signupWithEmail = useCallback(async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim().slice(0, 80) });
    }
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email delivery may be throttled; account is still created.
    }
  }, []);

  const logout = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    const loaded = await ensureUserProfileDoc(auth.currentUser);
    setProfile(loaded);
  }, []);

  const updateStudentProfile = useCallback(
    async (
      patch: Partial<Pick<StudentProfile, "displayName" | "selectedExams" | "targetYear" | "preferredLanguage" | "dailyGoalMinutes">>,
    ) => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error("Not signed in.");
      const ref = doc(db, "users", currentUser.uid);
      const safePatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (typeof patch.displayName === "string") {
        safePatch.displayName = patch.displayName.trim().slice(0, 80) || "Student";
      }
      if (Array.isArray(patch.selectedExams)) {
        safePatch.selectedExams = patch.selectedExams.map((s) => String(s).slice(0, 80)).slice(0, 10);
      }
      if (typeof patch.targetYear === "number") {
        safePatch.targetYear = Math.max(2025, Math.min(2035, Math.round(patch.targetYear)));
      }
      if (patch.preferredLanguage === "hi" || patch.preferredLanguage === "en") {
        safePatch.preferredLanguage = patch.preferredLanguage;
      }
      if (typeof patch.dailyGoalMinutes === "number") {
        safePatch.dailyGoalMinutes = Math.max(15, Math.min(720, Math.round(patch.dailyGoalMinutes)));
      }
      try {
        await updateDoc(ref, safePatch);
        setProfile((prev) => (prev ? { ...prev, ...patch } : prev));
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
    },
    [],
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
    [user, profile, authReady, isAdmin, signInWithGoogle, loginWithEmail, signupWithEmail, logout, getIdToken, updateStudentProfile, refreshProfile],
  );

  return <FirebaseAuthContext.Provider value={value}>{children}</FirebaseAuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(FirebaseAuthContext);
  if (!ctx) throw new Error("useAuth must be used inside FirebaseProvider.");
  return ctx;
}
