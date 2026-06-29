"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { ResumeData, UserProfile } from "@/lib/types";
import { MOCK_PROFILE, MOCK_RESUME } from "@/lib/mock-data";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// ── Types ───────────────────────────────────────────────────────────────────

export type SyncStatus = "saving" | "saved" | "error" | null;

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  userProfile: UserProfile;
  resumes: ResumeData[];
  activeResume: ResumeData | null;
  isLoading: boolean;
  syncStatus: SyncStatus;
  mounted: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateActiveResume: (updated: ResumeData) => void;
  createNewResume: () => void;
  deleteResume: (id: string) => void;
  updateUserProfile: (updated: UserProfile) => Promise<void>;
  setActiveResume: (resume: ResumeData) => void;
  syncLocalDataToCloud: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ── Helpers ────────────────────────────────────────────────────────────────

function mapDbToResume(dbRow: any): ResumeData {
  return {
    id: dbRow.id,
    title: dbRow.title,
    updatedAt: dbRow.updated_at
      ? new Date(dbRow.updated_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    template: dbRow.template,
    themeColor: dbRow.theme_color,
    fontFamily: dbRow.font_family,
    fontSize: dbRow.font_size,
    headerAlign: dbRow.header_align,
    personalInfo: dbRow.personal_info,
    sections: dbRow.sections,
  };
}

function mapResumeToDb(resume: ResumeData, userId: string) {
  return {
    id: resume.id,
    user_id: userId,
    title: resume.title,
    template: resume.template,
    theme_color: resume.themeColor,
    font_family: resume.fontFamily,
    font_size: resume.fontSize,
    header_align: resume.headerAlign,
    personal_info: resume.personalInfo,
    sections: resume.sections,
    updated_at: new Date().toISOString(),
  };
}

// ── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>(MOCK_PROFILE);
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [activeResume, setActiveResumeState] = useState<ResumeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(null);
  const [mounted, setMounted] = useState(false);

  // Keep refs to avoid stale closures in debounced saves and the one-time auth listener
  const activeResumeRef = useRef<ResumeData | null>(null);
  const loadLocalDataRef = useRef<() => void>(() => {});
  const loadCloudDataRef = useRef<(userId: string, userEmail: string, userMeta?: Record<string, string>) => Promise<void>>(async () => {});
  const syncLocalDataToCloudRef = useRef<() => Promise<void>>(async () => {});
  // Auto-save rate limiting: track last cloud sync timestamp
  const lastSyncedAtRef = useRef<number>(0);
  // Dirty flag: only sync when user has actually changed something
  const isDirtyRef = useRef<boolean>(false);
  const prevResumeRef = useRef<string | null>(null);

  useEffect(() => {
    activeResumeRef.current = activeResume;
  }, [activeResume]);

  // ── Load Local Data ────────────────────────────────────────────────────────
  const loadLocalData = useCallback(() => {
    // Profile
    const savedProfile = localStorage.getItem("user_profile");
    let localProfile = MOCK_PROFILE;
    if (savedProfile) {
      try {
        localProfile = JSON.parse(savedProfile);
      } catch {
        localStorage.setItem("user_profile", JSON.stringify(MOCK_PROFILE));
      }
    } else {
      localStorage.setItem("user_profile", JSON.stringify(MOCK_PROFILE));
    }
    setUserProfile(localProfile);

    // Resumes
    const savedResumes = localStorage.getItem("saved_resumes");
    let localResumes = [MOCK_RESUME];
    if (savedResumes) {
      try {
        localResumes = JSON.parse(savedResumes);
      } catch {
        localStorage.setItem("saved_resumes", JSON.stringify([MOCK_RESUME]));
      }
    } else {
      localStorage.setItem("saved_resumes", JSON.stringify([MOCK_RESUME]));
    }
    setResumes(localResumes);

    // Active Resume
    const savedActive = localStorage.getItem("active_resume");
    if (savedActive) {
      try {
        setActiveResumeState(JSON.parse(savedActive));
      } catch {
        setActiveResumeState(localResumes[0] || MOCK_RESUME);
      }
    } else {
      setActiveResumeState(localResumes[0] || MOCK_RESUME);
    }
  }, []);

  // ── Load Cloud Data ────────────────────────────────────────────────────────
  const loadCloudData = useCallback(async (userId: string, userEmail: string, userMeta?: Record<string, string>) => {
    if (!supabase) return;
    try {
      setIsLoading(true);

      // 1. Fetch Profile
      const { data: profileData, error: profileErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      let currentProfile = MOCK_PROFILE;
      if (profileErr && profileErr.code === "PGRST116") {
        // Create profile if missing
        const defaultProfile: UserProfile = {
          name: userMeta?.name || userMeta?.full_name || userEmail.split("@")[0],
          email: userEmail,
          phone: "",
          location: "",
          linkedin: "",
          website: "",
          summary: "",
        };
        await supabase.from("profiles").insert({
          id: userId,
          email: userEmail,
          name: defaultProfile.name,
          phone: "",
          location: "",
          linkedin: "",
          website: "",
          summary: "",
        });
        currentProfile = defaultProfile;
      } else if (profileData) {
        currentProfile = {
          name: profileData.name || "",
          email: profileData.email || "",
          phone: profileData.phone || "",
          location: profileData.location || "",
          linkedin: profileData.linkedin || "",
          website: profileData.website || "",
          summary: profileData.summary || "",
        };
      }
      setUserProfile(currentProfile);
      localStorage.setItem("user_profile", JSON.stringify(currentProfile));

      // 2. Fetch Resumes
      const { data: resumeRows, error: resumeErr } = await supabase
        .from("resumes")
        .select("*")
        .eq("user_id", userId);

      if (resumeRows && resumeRows.length > 0) {
        const cloudResumes = resumeRows.map(mapDbToResume);
        setResumes(cloudResumes);
        localStorage.setItem("saved_resumes", JSON.stringify(cloudResumes));

        // Load active resume from localStorage or default to first cloud resume
        const savedActive = localStorage.getItem("active_resume");
        if (savedActive) {
          try {
            const parsed = JSON.parse(savedActive);
            const found = cloudResumes.find((r) => r.id === parsed.id);
            if (found) {
              setActiveResumeState(found);
            } else {
              setActiveResumeState(cloudResumes[0]);
              localStorage.setItem("active_resume", JSON.stringify(cloudResumes[0]));
            }
          } catch {
            setActiveResumeState(cloudResumes[0]);
          }
        } else {
          setActiveResumeState(cloudResumes[0]);
        }
      } else {
        // No cloud resumes, check if local storage has some to sync
        setResumes([]);
      }
    } catch (err) {
      console.error("Error loading cloud data:", err);
      toast.error("Failed to sync with cloud. Running in offline fallback.");
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Sync Local Storage to Cloud ───────────────────────────────────────────
  const syncLocalDataToCloud = useCallback(async () => {
    const currentSession = supabase ? (await supabase.auth.getSession()).data.session : null;
    const currentUser = currentSession?.user;
    if (!supabase || !currentUser) return;

    try {
      setSyncStatus("saving");
      // Sync profile
      const localProfileStr = localStorage.getItem("user_profile");
      if (localProfileStr) {
        const localProfile: UserProfile = JSON.parse(localProfileStr);
        await supabase.from("profiles").upsert({
          id: currentUser.id,
          email: currentUser.email,
          name: localProfile.name,
          phone: localProfile.phone,
          location: localProfile.location,
          linkedin: localProfile.linkedin,
          website: localProfile.website,
          summary: localProfile.summary,
          updated_at: new Date().toISOString(),
        });
      }

      // Sync resumes
      const localResumesStr = localStorage.getItem("saved_resumes");
      if (localResumesStr) {
        const localResumes: ResumeData[] = JSON.parse(localResumesStr);
        for (const res of localResumes) {
          // Check if this resume exists on the server to prevent overwriting newer changes
          const { data: existing } = await supabase
            .from("resumes")
            .select("updated_at")
            .eq("id", res.id)
            .single();

          if (!existing) {
            // Safe to insert offline-created resume
            await supabase.from("resumes").insert(mapResumeToDb(res, currentUser.id));
          }
        }
      }
      setSyncStatus("saved");
    } catch (err) {
      console.error("Error during cloud synchronization:", err);
      setSyncStatus("error");
    }
  }, []);

  // ── Keep callback refs up-to-date so the auth listener (below) never goes stale ──
  useEffect(() => { loadLocalDataRef.current = loadLocalData; }, [loadLocalData]);
  useEffect(() => { loadCloudDataRef.current = loadCloudData; }, [loadCloudData]);
  useEffect(() => { syncLocalDataToCloudRef.current = syncLocalDataToCloud; }, [syncLocalDataToCloud]);

  // ── Auth Listener — runs ONCE on mount ────────────────────────────────────
  useEffect(() => {
    setMounted(true);
    if (!supabase) {
      loadLocalDataRef.current();
      setIsLoggedIn(localStorage.getItem("is_logged_in") === "true");
      setIsLoading(false);
      return;
    }

    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        setIsLoggedIn(true);
        loadCloudDataRef.current(
          session.user.id,
          session.user.email || "",
          session.user.user_metadata as Record<string, string>
        );
      } else {
        setUser(null);
        setIsLoggedIn(false);
        loadLocalDataRef.current();
        setIsLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        setIsLoggedIn(true);
        await loadCloudDataRef.current(
          session.user.id,
          session.user.email || "",
          session.user.user_metadata as Record<string, string>
        );
        // Sync any offline data when the user signs in
        if (event === "SIGNED_IN") {
          await syncLocalDataToCloudRef.current();
          await loadCloudDataRef.current(
            session.user.id,
            session.user.email || "",
            session.user.user_metadata as Record<string, string>
          );
        }
      } else {
        setUser(null);
        setIsLoggedIn(false);
        loadLocalDataRef.current();
        setIsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Debounced Resume Auto-save ─────────────────────────────────────────────
  // Only syncs when content actually changes, 3s after last edit, with 15s rate limit.
  useEffect(() => {
    if (!supabase || !user || !isLoggedIn || !activeResume) return;

    // Detect if resume actually changed (ignore tab switches / re-renders)
    const serialized = JSON.stringify(activeResume);
    if (serialized === prevResumeRef.current) return; // Nothing changed
    prevResumeRef.current = serialized;
    isDirtyRef.current = true;

    // Only update status indicator when something actually changed
    setSyncStatus("saving");

    const timer = setTimeout(async () => {
      if (!isDirtyRef.current) return;

      // Rate limit: skip if last sync was <15s ago
      const now = Date.now();
      if (now - lastSyncedAtRef.current < 15_000) {
        // Still update the indicator but don't hit the server
        setSyncStatus(null);
        return;
      }

      // Tab visibility guard: don't sync when tab is hidden
      if (document.visibilityState === "hidden") return;

      const currentResume = activeResumeRef.current;
      if (!currentResume || !supabase) return;

      try {
        const dbRow = mapResumeToDb(currentResume, user.id);
        const { error } = await supabase.from("resumes").upsert(dbRow);
        if (error) throw error;
        lastSyncedAtRef.current = Date.now();
        isDirtyRef.current = false;
        setSyncStatus("saved");
      } catch (err) {
        console.error("Auto-save cloud failed:", err);
        setSyncStatus("error");
      }
    }, 3_000); // 3 second debounce

    return () => clearTimeout(timer);
  }, [activeResume, user, isLoggedIn]);

  // ── Actions ────────────────────────────────────────────────────────────────

  const login = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      // Mock Fallback Login
      setIsLoggedIn(true);
      localStorage.setItem("is_logged_in", "true");
      toast.success("Welcome back (offline dev mode)!");
      router.push("/dashboard");
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success("Logged in successfully!");
      router.push("/dashboard");
      return { success: true };
    } catch (err: any) {
      toast.error(err.message || "Failed to log in");
      return { success: false, error: err.message };
    }
  }, [router]);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    if (!supabase) {
      // Mock Fallback Signup
      setIsLoggedIn(true);
      localStorage.setItem("is_logged_in", "true");
      const defaultProfile = { ...MOCK_PROFILE, name, email };
      setUserProfile(defaultProfile);
      localStorage.setItem("user_profile", JSON.stringify(defaultProfile));
      toast.success("Account created (offline dev mode)!");
      router.push("/dashboard");
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      });
      if (error) throw error;
      toast.success("Account created! Logging in...");
      router.push("/dashboard");
      return { success: true };
    } catch (err: any) {
      toast.error(err.message || "Failed to sign up");
      return { success: false, error: err.message };
    }
  }, [router]);

  const loginWithGoogle = useCallback(async () => {
    if (!supabase) {
      toast.info("Google Login simulated (offline mode).");
      setIsLoggedIn(true);
      localStorage.setItem("is_logged_in", "true");
      router.push("/dashboard");
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      toast.error(err.message || "Failed to sign in with Google");
    }
  }, [router]);

  const logout = useCallback(async () => {
    if (!supabase) {
      setIsLoggedIn(false);
      localStorage.setItem("is_logged_in", "false");
      toast.info("Logged out successfully");
      router.push("/");
      return;
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Logged out successfully");
      router.push("/");
    } catch (err: any) {
      toast.error(err.message || "Error logging out");
    }
  }, [router]);

  const updateActiveResume = useCallback((updated: ResumeData) => {
    // 1. Update active resume state
    setActiveResumeState(updated);
    localStorage.setItem("active_resume", JSON.stringify(updated));

    // 2. Update resumes array state
    setResumes((prev) => {
      const next = prev.map((r) => (r.id === updated.id ? updated : r));
      localStorage.setItem("saved_resumes", JSON.stringify(next));
      return next;
    });
  }, []);

  const setActiveResume = useCallback((resume: ResumeData) => {
    setActiveResumeState(resume);
    localStorage.setItem("active_resume", JSON.stringify(resume));
  }, []);

  const createNewResume = useCallback(() => {
    const newResume: ResumeData = {
      ...MOCK_RESUME,
      id: `resume-${Date.now()}`,
      title: `Resume ${resumes.length + 1}`,
      updatedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      personalInfo: { ...MOCK_RESUME.personalInfo, ...userProfile },
    };

    const next = [...resumes, newResume];
    setResumes(next);
    localStorage.setItem("saved_resumes", JSON.stringify(next));
    setActiveResumeState(newResume);
    localStorage.setItem("active_resume", JSON.stringify(newResume));

    // If logged in, write to DB immediately
    if (supabase && user && isLoggedIn) {
      supabase.from("resumes").insert(mapResumeToDb(newResume, user.id)).then(({ error }) => {
        if (error) console.error("Cloud insert resume failed:", error);
      });
    }

    toast.success("New resume created!");
  }, [resumes, userProfile, user, isLoggedIn]);

  const deleteResume = useCallback((id: string) => {
    const next = resumes.filter((r) => r.id !== id);
    setResumes(next);
    localStorage.setItem("saved_resumes", JSON.stringify(next));

    // If active resume is deleted, select another one or mock
    if (activeResume?.id === id) {
      const fallback = next[0] || null;
      setActiveResumeState(fallback);
      if (fallback) {
        localStorage.setItem("active_resume", JSON.stringify(fallback));
      } else {
        localStorage.removeItem("active_resume");
      }
    }

    // If logged in, delete from DB immediately
    if (supabase && user && isLoggedIn) {
      supabase.from("resumes").delete().eq("id", id).then(({ error }) => {
        if (error) console.error("Cloud delete resume failed:", error);
      });
    }

    toast.info("Resume removed");
  }, [resumes, activeResume, user, isLoggedIn]);

  const updateUserProfile = useCallback(async (updated: UserProfile) => {
    setUserProfile(updated);
    localStorage.setItem("user_profile", JSON.stringify(updated));

    if (supabase && user && isLoggedIn) {
      try {
        setSyncStatus("saving");
        const { error } = await supabase
          .from("profiles")
          .update({
            name: updated.name,
            phone: updated.phone,
            location: updated.location,
            linkedin: updated.linkedin,
            website: updated.website,
            summary: updated.summary,
            updated_at: new Date().toISOString(),
          })
          .eq("id", user.id);
        if (error) throw error;
        setSyncStatus("saved");
        toast.success("Profile saved and synced to cloud!");
      } catch (err) {
        console.error("Cloud save profile failed:", err);
        setSyncStatus("error");
        toast.error("Saved locally (cloud sync failed)");
      }
    } else {
      toast.success("Profile changes saved locally!");
    }
  }, [user, isLoggedIn]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn,
        userProfile,
        resumes,
        activeResume,
        isLoading,
        syncStatus,
        mounted,
        login,
        signUp,
        loginWithGoogle,
        logout,
        updateActiveResume,
        createNewResume,
        deleteResume,
        updateUserProfile,
        setActiveResume,
        syncLocalDataToCloud,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
