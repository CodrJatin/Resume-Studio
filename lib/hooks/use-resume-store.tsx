"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ResumeData, UserProfile } from "@/lib/types";
import { MOCK_PROFILE, MOCK_RESUME } from "@/lib/mock-data";
import { toast } from "sonner";

// All data lives in the browser's localStorage under these keys.
const STORAGE_KEYS = {
  profile: "user_profile",
  resumes: "saved_resumes",
  active: "active_resume",
} as const;

interface ResumeStoreContextType {
  userProfile: UserProfile;
  resumes: ResumeData[];
  activeResume: ResumeData | null;
  isLoading: boolean;
  mounted: boolean;
  updateActiveResume: (updated: ResumeData) => void;
  createNewResume: () => void;
  deleteResume: (id: string) => void;
  updateUserProfile: (updated: UserProfile) => void;
  setActiveResume: (resume: ResumeData) => void;
}

const ResumeStoreContext = createContext<ResumeStoreContextType | undefined>(undefined);

function readJSON<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      return JSON.parse(raw) as T;
    } catch {
      // fall through and reset corrupted value
    }
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}

const writeJSON = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

const today = () =>
  new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function ResumeStoreProvider({ children }: { children: React.ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile>(MOCK_PROFILE);
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [activeResume, setActiveResumeState] = useState<ResumeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Load everything from localStorage once on mount
  useEffect(() => {
    const profile = readJSON<UserProfile>(STORAGE_KEYS.profile, MOCK_PROFILE);
    const savedResumes = readJSON<ResumeData[]>(STORAGE_KEYS.resumes, [MOCK_RESUME]);
    const savedActive = readJSON<ResumeData | null>(STORAGE_KEYS.active, savedResumes[0] ?? MOCK_RESUME);

    // Drop leftover key from the removed login feature
    localStorage.removeItem("is_logged_in");

    setUserProfile(profile);
    setResumes(savedResumes);
    setActiveResumeState(savedActive ?? savedResumes[0] ?? MOCK_RESUME);
    setMounted(true);
    setIsLoading(false);
  }, []);

  const updateActiveResume = useCallback((updated: ResumeData) => {
    setActiveResumeState(updated);
    writeJSON(STORAGE_KEYS.active, updated);
    setResumes((prev) => {
      const next = prev.map((r) => (r.id === updated.id ? updated : r));
      writeJSON(STORAGE_KEYS.resumes, next);
      return next;
    });
  }, []);

  const setActiveResume = useCallback((resume: ResumeData) => {
    setActiveResumeState(resume);
    writeJSON(STORAGE_KEYS.active, resume);
  }, []);

  const createNewResume = useCallback(() => {
    const newResume: ResumeData = {
      ...MOCK_RESUME,
      id: `resume-${Date.now()}`,
      title: `Resume ${resumes.length + 1}`,
      updatedAt: today(),
      personalInfo: { ...MOCK_RESUME.personalInfo, ...userProfile },
    };

    const next = [...resumes, newResume];
    setResumes(next);
    writeJSON(STORAGE_KEYS.resumes, next);
    setActiveResumeState(newResume);
    writeJSON(STORAGE_KEYS.active, newResume);
    toast.success("New resume created!");
  }, [resumes, userProfile]);

  const deleteResume = useCallback((id: string) => {
    const next = resumes.filter((r) => r.id !== id);
    setResumes(next);
    writeJSON(STORAGE_KEYS.resumes, next);

    if (activeResume?.id === id) {
      const fallback = next[0] || null;
      setActiveResumeState(fallback);
      if (fallback) writeJSON(STORAGE_KEYS.active, fallback);
      else localStorage.removeItem(STORAGE_KEYS.active);
    }
    toast.info("Resume removed");
  }, [resumes, activeResume]);

  const updateUserProfile = useCallback((updated: UserProfile) => {
    setUserProfile(updated);
    writeJSON(STORAGE_KEYS.profile, updated);
    toast.success("Profile changes saved!");
  }, []);

  return (
    <ResumeStoreContext.Provider
      value={{
        userProfile,
        resumes,
        activeResume,
        isLoading,
        mounted,
        updateActiveResume,
        createNewResume,
        deleteResume,
        updateUserProfile,
        setActiveResume,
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
