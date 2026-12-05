"use client";

import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { ResumeData, Snapshot, UserProfile } from "@/lib/types";
import { MOCK_PROFILE, MOCK_RESUME } from "@/lib/mock-data";
import { normalizeProfile, normalizeResume } from "@/lib/resume/normalize";
import { templateDef } from "@/lib/resume/design";
import { newSection } from "@/lib/resume/sections";
import type { TemplateId } from "@/lib/types";

// All data lives in the browser's localStorage under these keys.
const STORAGE_KEYS = {
  profile: "user_profile",
  resumes: "saved_resumes",
  activeId: "active_resume_id",
  snapshots: "resume_snapshots",
  legacyActive: "active_resume",
} as const;

export const BACKUP_VERSION = 2;

export interface Backup {
  /** File format id; kept from the old name so existing backups still import. */
  app: "resume-studio";
  version: number;
  exportedAt: string;
  profile: UserProfile;
  resumes: ResumeData[];
  snapshots?: Record<string, Snapshot[]>;
}

/** Edits closer together than this (ms) undo as one step, so typing a word is one undo. */
const COALESCE_MS = 800;
const HISTORY_LIMIT = 150;
const SNAPSHOT_LIMIT = 40;

interface History {
  past: ResumeData[];
  future: ResumeData[];
  last: number;
}

/** What a new resume starts from. */
export type NewResumeStart = "example" | "empty" | { copyOf: string };

export interface NewResumeOptions {
  title?: string;
  start?: NewResumeStart;
  template?: TemplateId;
  themeColor?: string;
}

interface ResumeStoreContextType {
  mounted: boolean;
  userProfile: UserProfile;
  resumes: ResumeData[];
  activeResume: ResumeData | null;
  updateActiveResume: (updated: ResumeData) => void;
  openResume: (id: string) => void;
  createNewResume: (options?: NewResumeOptions) => void;
  /** Adds a copy of the resume and makes it active; returns the copy's id. */
  addResume: (resume: ResumeData, message?: string) => string;
  duplicateResume: (id: string, title?: string, patch?: Partial<ResumeData>) => void;
  renameResume: (id: string, title: string) => void;
  resetResume: (id: string) => void;
  deleteResume: (id: string) => void;
  updateUserProfile: (updated: UserProfile) => void;
  exportBackup: () => Backup;
  importBackup: (raw: unknown) => number;

  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;

  snapshots: Snapshot[];
  saveSnapshot: (name?: string) => void;
  restoreSnapshot: (snapshotId: string) => void;
  renameSnapshot: (snapshotId: string, name: string) => void;
  deleteSnapshot: (snapshotId: string) => void;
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
    toast.error("Couldn't save to this browser's storage", { id: "storage-full", description: "It may be full. Export a backup and remove old versions." });
  }
}

export const today = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const newResumeId = () => `resume-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const newSnapId = () => `snap-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function histFor(map: Map<string, History>, id: string) {
  let h = map.get(id);
  if (!h) map.set(id, (h = { past: [], future: [], last: 0 }));
  return h;
}

const normalizeAll = (list: unknown): ResumeData[] =>
  Array.isArray(list) ? list.map(normalizeResume).filter((r): r is ResumeData => !!r) : [];

export function ResumeStoreProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>(MOCK_PROFILE);
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [allSnapshots, setAllSnapshots] = useState<Record<string, Snapshot[]>>({});

  // Latest resumes for event handlers (undo bookkeeping reads the state an edit replaces).
  const resumesRef = useRef(resumes);
  useLayoutEffect(() => {
    resumesRef.current = resumes;
  }, [resumes]);
  const history = useRef(new Map<string, History>());
  /** Undo/redo depth per resume, mirrored into state so buttons re-render. */
  const [depth, setDepth] = useState<Record<string, [number, number]>>({});
  const syncDepth = useCallback((id: string) => {
    const h = history.current.get(id);
    setDepth((p) => ({ ...p, [id]: [h?.past.length ?? 0, h?.future.length ?? 0] }));
  }, []);

  // Load everything from localStorage once on mount
  useEffect(() => {
    const profile = normalizeProfile(readJSON<unknown>(STORAGE_KEYS.profile, MOCK_PROFILE));
    const saved = normalizeAll(readJSON<unknown>(STORAGE_KEYS.resumes, [MOCK_RESUME]));
    const legacy = readJSON<ResumeData | null>(STORAGE_KEYS.legacyActive, null);
    const storedId = readJSON<string | null>(STORAGE_KEYS.activeId, legacy?.id ?? null);
    const snaps = readJSON<Record<string, Snapshot[]>>(STORAGE_KEYS.snapshots, {});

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
    setAllSnapshots(snaps && typeof snaps === "object" ? snaps : {});
    setMounted(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Persist on change (after hydration). Debounced: typing shouldn't serialise everything per keystroke.
  useEffect(() => {
    if (!mounted) return;
    const t = setTimeout(() => writeJSON(STORAGE_KEYS.resumes, resumes), 250);
    return () => clearTimeout(t);
  }, [resumes, mounted]);
  useEffect(() => {
    if (mounted) writeJSON(STORAGE_KEYS.activeId, activeId);
  }, [activeId, mounted]);
  useEffect(() => {
    if (mounted) writeJSON(STORAGE_KEYS.snapshots, allSnapshots);
  }, [allSnapshots, mounted]);
  // Flush pending writes when the tab is closed mid-debounce.
  useEffect(() => {
    if (!mounted) return;
    const flush = () => writeJSON(STORAGE_KEYS.resumes, resumesRef.current);
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [mounted]);

  const activeResume = useMemo(() => resumes.find((r) => r.id === activeId) ?? null, [resumes, activeId]);

  /** Record the current state of a resume as an undo step (unless it continues the previous edit). */
  const remember = useCallback((id: string, force = false) => {
    const current = resumesRef.current.find((r) => r.id === id);
    if (!current) return;
    const h = histFor(history.current, id);
    const now = Date.now();
    if (force || now - h.last > COALESCE_MS || h.past.length === 0) {
      h.past.push(current);
      if (h.past.length > HISTORY_LIMIT) h.past.shift();
    }
    h.last = force ? 0 : now;
    h.future = [];
    syncDepth(id);
  }, [syncDepth]);

  const patchResume = useCallback(
    (id: string, patch: (r: ResumeData) => ResumeData, force = false) => {
      remember(id, force);
      resumesRef.current = resumesRef.current.map((r) => (r.id === id ? { ...patch(r), updatedAt: today() } : r));
      setResumes(resumesRef.current);
    },
    [remember]
  );

  const updateActiveResume = useCallback((updated: ResumeData) => patchResume(updated.id, () => updated), [patchResume]);

  const travel = useCallback(
    (dir: "undo" | "redo") => {
      if (!activeId) return;
      const h = histFor(history.current, activeId);
      const from = dir === "undo" ? h.past : h.future;
      const to = dir === "undo" ? h.future : h.past;
      const target = from.pop();
      const current = resumesRef.current.find((r) => r.id === activeId);
      if (!target || !current) return;
      to.push(current);
      h.last = 0;
      resumesRef.current = resumesRef.current.map((r) => (r.id === activeId ? target : r));
      setResumes(resumesRef.current);
      syncDepth(activeId);
    },
    [activeId, syncDepth]
  );
  const undo = useCallback(() => travel("undo"), [travel]);
  const redo = useCallback(() => travel("redo"), [travel]);

  const [undoDepth, redoDepth] = (activeId && depth[activeId]) || [0, 0];
  const canUndo = undoDepth > 0;
  const canRedo = redoDepth > 0;

  const openResume = useCallback((id: string) => setActiveId(id), []);

  const addResume = useCallback((resume: ResumeData, message = "Resume added") => {
    const r: ResumeData = { ...resume, id: newResumeId(), updatedAt: today() };
    setResumes((prev) => [r, ...prev]);
    setActiveId(r.id);
    toast.success(message);
    return r.id;
  }, []);

  const createNewResume = useCallback(
    (options: NewResumeOptions = {}) => {
      const start = options.start ?? "example";
      const title = options.title?.trim() || `Untitled resume ${resumesRef.current.length + 1}`;
      const source = typeof start === "object" ? resumesRef.current.find((r) => r.id === start.copyOf) : undefined;

      let base: ResumeData;
      if (source) {
        base = structuredClone(source);
      } else {
        base = structuredClone(MOCK_RESUME);
        base.personalInfo = { ...MOCK_RESUME.personalInfo, ...userProfile };
        if (start === "empty") {
          base.personalInfo.summary = "";
          base.sections = (["experience", "education", "projects", "skills"] as const).map((t) => newSection(t));
        }
      }
      const template = options.template ?? base.template;
      const resume: ResumeData = {
        ...base,
        id: newResumeId(),
        title,
        updatedAt: today(),
        template,
        // A new layout brings its own typeface; a copy keeps the one it had.
        fontFamily: source && template === source.template ? source.fontFamily : templateDef(template).font,
        themeColor: options.themeColor ?? base.themeColor,
        targetJob: source?.targetJob,
      };
      setResumes((prev) => [resume, ...prev]);
      setActiveId(resume.id);
      toast.success(`Created “${title}”`);
    },
    [userProfile]
  );

  const duplicateResume = useCallback((id: string, title?: string, patch?: Partial<ResumeData>) => {
    const src = resumesRef.current.find((r) => r.id === id);
    if (!src) return;
    const dup: ResumeData = { ...structuredClone(src), ...patch, id: newResumeId(), title: title ?? `${src.title} (copy)`, updatedAt: today() };
    setResumes((prev) => {
      const idx = prev.findIndex((r) => r.id === id);
      return [...prev.slice(0, idx + 1), dup, ...prev.slice(idx + 1)];
    });
    setActiveId(dup.id);
    toast.success(title ? `Created “${title}”` : "Resume duplicated");
  }, []);

  const renameResume = useCallback((id: string, title: string) => patchResume(id, (r) => ({ ...r, title })), [patchResume]);

  /* ─── Saved versions ─────────────────────────────────────────────────── */
  const snapshots = useMemo(() => (activeId ? allSnapshots[activeId] ?? [] : []), [allSnapshots, activeId]);

  const addSnapshot = useCallback((resume: ResumeData, name: string) => {
    const snap: Snapshot = { id: newSnapId(), name, createdAt: new Date().toISOString(), data: structuredClone(resume) };
    setAllSnapshots((prev) => ({ ...prev, [resume.id]: [snap, ...(prev[resume.id] ?? [])].slice(0, SNAPSHOT_LIMIT) }));
  }, []);

  const saveSnapshot = useCallback(
    (name?: string) => {
      const r = resumesRef.current.find((x) => x.id === activeId);
      if (!r) return;
      const n = (allSnapshots[r.id]?.length ?? 0) + 1;
      addSnapshot(r, name?.trim() || `Version ${n}`);
      toast.success("Version saved", { description: "Find it under History." });
    },
    [activeId, allSnapshots, addSnapshot]
  );

  const restoreSnapshot = useCallback(
    (snapshotId: string) => {
      if (!activeId) return;
      const snap = allSnapshots[activeId]?.find((s) => s.id === snapshotId);
      const restored = snap && normalizeResume(snap.data);
      if (!restored) return;
      patchResume(activeId, (r) => ({ ...restored, id: r.id }), true);
      toast.success(`Restored “${snap.name}”`, { description: "Undo (Ctrl Z) brings back what you had.", action: { label: "Undo", onClick: () => travel("undo") } });
    },
    [activeId, allSnapshots, patchResume, travel]
  );

  const renameSnapshot = useCallback(
    (snapshotId: string, name: string) => {
      if (!activeId) return;
      setAllSnapshots((prev) => ({ ...prev, [activeId]: (prev[activeId] ?? []).map((s) => (s.id === snapshotId ? { ...s, name } : s)) }));
    },
    [activeId]
  );

  const deleteSnapshot = useCallback(
    (snapshotId: string) => {
      if (!activeId) return;
      setAllSnapshots((prev) => ({ ...prev, [activeId]: (prev[activeId] ?? []).filter((s) => s.id !== snapshotId) }));
    },
    [activeId]
  );

  const resetResume = useCallback(
    (id: string) => {
      const r = resumesRef.current.find((x) => x.id === id);
      if (r) addSnapshot(r, "Before reset");
      patchResume(
        id,
        (x) => ({ ...x, personalInfo: structuredClone(MOCK_RESUME.personalInfo), sections: structuredClone(MOCK_RESUME.sections) }),
        true
      );
      toast.success("Resume reset to sample content", { description: "Your previous content is saved under History." });
    },
    [patchResume, addSnapshot]
  );

  const deleteResume = useCallback(
    (id: string) => {
      const list = resumesRef.current;
      const idx = list.findIndex((r) => r.id === id);
      const next = list.filter((r) => r.id !== id);
      setResumes(next);
      history.current.delete(id);
      syncDepth(id);
      setAllSnapshots((prev) => {
        const rest = { ...prev };
        delete rest[id];
        return rest;
      });
      if (id === activeId) setActiveId(next[Math.min(idx, next.length - 1)]?.id ?? null);
      toast.info("Resume deleted");
    },
    [activeId, syncDepth]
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
      snapshots: allSnapshots,
    }),
    [userProfile, resumes, allSnapshots]
  );

  /** Replaces all resumes (and the profile, if present). Returns the count imported. Throws on invalid input. */
  const importBackup = useCallback((raw: unknown) => {
    const data = raw as Partial<Backup> | ResumeData | ResumeData[];
    let incoming: unknown[];
    let profile: unknown;
    let snaps: Record<string, Snapshot[]> | undefined;

    if (Array.isArray(data)) incoming = data;
    else if (data && Array.isArray((data as Partial<Backup>).resumes)) {
      incoming = (data as Backup).resumes;
      profile = (data as Backup).profile;
      snaps = (data as Backup).snapshots;
    } else if (normalizeResume(data)) incoming = [data];
    else throw new Error("This file isn't a Resume Lib backup.");

    const valid = normalizeAll(incoming);
    if (valid.length === 0) throw new Error("No resumes found in this file.");

    history.current.clear();
    setDepth({});
    setResumes(valid);
    setActiveId(valid[0].id);
    setAllSnapshots(snaps && typeof snaps === "object" ? snaps : {});
    if (profile && typeof (profile as UserProfile).name === "string") {
      const p = normalizeProfile(profile);
      setUserProfile(p);
      writeJSON(STORAGE_KEYS.profile, p);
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
        addResume,
        duplicateResume,
        renameResume,
        resetResume,
        deleteResume,
        updateUserProfile,
        exportBackup,
        importBackup,
        canUndo,
        canRedo,
        undo,
        redo,
        snapshots,
        saveSnapshot,
        restoreSnapshot,
        renameSnapshot,
        deleteSnapshot,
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
