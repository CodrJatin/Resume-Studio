"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { ResumeData, UserProfile } from "@/lib/types";
import { MOCK_PROFILE, MOCK_RESUME } from "@/lib/mock-data";

// All data lives in the browser's localStorage under these keys.
const STORAGE_KEYS = {
  profile: "user_profile",
  resumes: "saved_resumes",
  activeId: "active_resume_id",
  legacyActive: "active_resume",
} as const;

export const BACKUP_VERSION = 1;

export interface Backup {
  app: "resume-studio";
  version: number;
  exportedAt: string;
  profile: UserProfile;
  resumes: ResumeData[];
}

interface ResumeStoreContextType {
  mounted: boolean;
  userProfile: UserProfile;
  resumes: ResumeData[];
  activeResume: ResumeData | null;
  updateActiveResume: (updated: ResumeData) => void;
  openResume: (id: string) => void;
  createNewResume: () => void;
  duplicateResume: (id: string) => void;
  renameResume: (id: string, title: string) => void;
  resetResume: (id: string) => void;
  deleteResume: (id: string) => void;
  updateUserProfile: (updated: UserProfile) => void;
  exportBackup: () => Backup;
  importBackup: (raw: unknown) => number;
}

const ResumeStoreContext = createContext<ResumeStoreContextType | undefined>(undefined);

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // corrupted value or storage unavailable: fall back
  }
  return fallback;
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    toast.error("Couldn't save to this browser's storage");
  }
}

export const today = () =>
  new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const newId = () => `resume-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function isResume(value: unknown): value is ResumeData {
  if (!value || typeof value !== "object") return false;
  const r = value as Partial<ResumeData>;
  return (
    typeof r.id === "string" &&
    typeof r.title === "string" &&
    typeof r.template === "string" &&
    !!r.personalInfo &&
    Array.isArray(r.sections)
  );
}

export function ResumeStoreProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>(MOCK_PROFILE);
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Load everything from localStorage once on mount
  useEffect(() => {
    const profile = readJSON<UserProfile>(STORAGE_KEYS.profile, MOCK_PROFILE);
    const saved = readJSON<ResumeData[]>(STORAGE_KEYS.resumes, [MOCK_RESUME]).filter(isResume);
    const legacy = readJSON<ResumeData | null>(STORAGE_KEYS.legacyActive, null);
    const storedId = readJSON<string | null>(STORAGE_KEYS.activeId, legacy?.id ?? null);

    try {
      localStorage.removeItem("is_logged_in"); // leftover from the removed login feature
      localStorage.removeItem(STORAGE_KEYS.legacyActive);
    } catch {
      // storage unavailable
    }

    const id = saved.some((r) => r.id === storedId) ? storedId : saved[0]?.id ?? null;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
    setUserProfile(profile);
    setResumes(saved);
    setActiveId(id);
    setMounted(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Persist on change (after hydration)
  useEffect(() => {
    if (mounted) writeJSON(STORAGE_KEYS.resumes, resumes);
  }, [resumes, mounted]);
  useEffect(() => {
    if (mounted) writeJSON(STORAGE_KEYS.activeId, activeId);
  }, [activeId, mounted]);

  const activeResume = useMemo(
    () => resumes.find((r) => r.id === activeId) ?? null,
    [resumes, activeId]
  );

  const patchResume = useCallback((id: string, patch: (r: ResumeData) => ResumeData) => {
    setResumes((prev) => prev.map((r) => (r.id === id ? { ...patch(r), updatedAt: today() } : r)));
  }, []);

  const updateActiveResume = useCallback(
    (updated: ResumeData) => patchResume(updated.id, () => updated),
    [patchResume]
  );

  const openResume = useCallback((id: string) => setActiveId(id), []);

  const createNewResume = useCallback(() => {
    const resume: ResumeData = {
      ...structuredClone(MOCK_RESUME),
      id: newId(),
      title: `Untitled resume ${resumes.length + 1}`,
      updatedAt: today(),
      personalInfo: { ...MOCK_RESUME.personalInfo, ...userProfile },
    };
    setResumes((prev) => [resume, ...prev]);
    setActiveId(resume.id);
    toast.success("New resume created from your default profile");
  }, [userProfile, resumes.length]);

  const duplicateResume = useCallback(
    (id: string) => {
      const src = resumes.find((r) => r.id === id);
      if (!src) return;
      const dup: ResumeData = { ...structuredClone(src), id: newId(), title: `${src.title} (copy)`, updatedAt: today() };
      setResumes((prev) => {
        const idx = prev.findIndex((r) => r.id === id);
        return [...prev.slice(0, idx + 1), dup, ...prev.slice(idx + 1)];
      });
      setActiveId(dup.id);
      toast.success("Resume duplicated");
    },
    [resumes]
  );

  const renameResume = useCallback(
    (id: string, title: string) => patchResume(id, (r) => ({ ...r, title })),
    [patchResume]
  );

  const resetResume = useCallback(
    (id: string) => {
      patchResume(id, (r) => ({
        ...r,
        personalInfo: structuredClone(MOCK_RESUME.personalInfo),
        sections: structuredClone(MOCK_RESUME.sections),
      }));
      toast.success("Resume reset to sample content");
    },
    [patchResume]
  );

  const deleteResume = useCallback(
    (id: string) => {
      const idx = resumes.findIndex((r) => r.id === id);
      const next = resumes.filter((r) => r.id !== id);
      setResumes(next);
      if (id === activeId) setActiveId(next[Math.min(idx, next.length - 1)]?.id ?? null);
      toast.info("Resume deleted");
    },
    [activeId, resumes]
  );

  const updateUserProfile = useCallback((updated: UserProfile) => {
    setUserProfile(updated);
    writeJSON(STORAGE_KEYS.profile, updated);
    toast.success("Profile saved");
  }, []);

  const exportBackup = useCallback(
    (): Backup => ({
      app: "resume-studio",
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      profile: userProfile,
      resumes,
    }),
    [userProfile, resumes]
  );

  /** Replaces all resumes (and the profile, if present). Returns the count imported. Throws on invalid input. */
  const importBackup = useCallback((raw: unknown) => {
    const data = raw as Partial<Backup> | ResumeData | ResumeData[];
    let incoming: ResumeData[];
    let profile: UserProfile | undefined;

    if (Array.isArray(data)) incoming = data;
    else if (isResume(data)) incoming = [data];
    else if (data && Array.isArray((data as Partial<Backup>).resumes)) {
      incoming = (data as Backup).resumes;
      profile = (data as Backup).profile;
    } else throw new Error("This file isn't a Resume Studio backup.");

    const valid = incoming.filter(isResume);
    if (valid.length === 0) throw new Error("No resumes found in this file.");

    setResumes(valid);
    setActiveId(valid[0].id);
    if (profile && typeof profile.name === "string") {
      setUserProfile(profile);
      writeJSON(STORAGE_KEYS.profile, profile);
    }
    return valid.length;
  }, []);

  return (
    <ResumeStoreContext.Provider
      value={{
        mounted,
        userProfile,
        resumes,
        activeResume,
        updateActiveResume,
        openResume,
        createNewResume,
        duplicateResume,
        renameResume,
        resetResume,
        deleteResume,
        updateUserProfile,
        exportBackup,
        importBackup,
      }}
    >
      {children}
    </ResumeStoreContext.Provider>
  );
}

export function useResumeStore() {
  const context = useContext(ResumeStoreContext);
  if (context === undefined) {
    throw new Error("useResumeStore must be used within a ResumeStoreProvider");
  }
  return context;
}
