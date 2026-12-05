"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { useResumeStore } from "@/lib/hooks/use-resume-store";

export type EditorTab = "content" | "templates" | "design" | "review";
export type MobileView = "edit" | "preview";
export type ReviewView = "checks" | "job";
export type CanvasMode = "edit" | "preview";

/** What is selected on the page: a section, one entry in it, or a personal field. */
export interface Selection {
  section: string;
  item?: string;
  field?: string;
}

/** A piece of text being typed into on the page: an entry part ("title", "line:2") or a personal field. */
export interface InlineTarget {
  section: string;
  item?: string;
  part?: string;
  field?: string;
  /** Where to put the caret: "end" or a character offset. */
  caret?: "end" | number;
  /** For a bullet: its line in the raw description, needed while it's still blank and so not on the page. */
  raw?: number;
}

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmText?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export interface JumpRequest {
  section: string;
  /** Optional "item:<id>" or "field:<name>" inside the section. */
  target?: string;
  nonce: number;
}

interface WorkspaceContextType {
  /** The studio's home: every resume at a glance. Otherwise the open resume's editor. */
  home: boolean;
  /** Open a resume in the editor (and put it in the URL, so Back returns home). */
  openResume: (id: string) => void;
  goHome: () => void;
  tab: EditorTab;
  setTab: (tab: EditorTab) => void;
  /** Which half of the Review tab is showing; kept while you hop over to fix things. */
  reviewView: ReviewView;
  setReviewView: (view: ReviewView) => void;
  mobileView: MobileView;
  setMobileView: (view: MobileView) => void;
  /** Edit shows the page's editing controls; Preview shows the page as it prints. */
  canvasMode: CanvasMode;
  setCanvasMode: (mode: CanvasMode) => void;
  selection: Selection | null;
  /** Select something on the page; the Content tab follows it. */
  select: (sel: Selection | null) => void;
  inline: InlineTarget | null;
  setInline: (target: InlineTarget | null) => void;

  zoom: number;
  /** User-driven zoom: stops auto-fitting the page to the panel. */
  setZoom: (zoom: number) => void;
  /** Zoom applied by fitting; keeps auto-fit on. */
  applyFitZoom: (zoom: number) => void;
  autoFit: boolean;
  fitNonce: number;
  requestFit: () => void;

  /**
   * The editor element under the pointer or focus, lit on the page.
   * Keys: "sec:<sectionId>", "item:<itemId>", "field:<personalField>".
   */
  lit: string | null;
  setLit: (key: string | null) => void;
  /** Ask the editor to open and scroll to a section, entry or field (clicked on the page). */
  jump: JumpRequest | null;
  jumpTo: (section: string, target?: string) => void;

  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  profileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  addSectionOpen: boolean;
  setAddSectionOpen: (open: boolean) => void;
  historyOpen: boolean;
  setHistoryOpen: (open: boolean) => void;
  shareOpen: boolean;
  setShareOpen: (open: boolean) => void;
  newResumeOpen: boolean;
  setNewResumeOpen: (open: boolean) => void;

  confirm: ConfirmOptions | null;
  askConfirm: (options: ConfirmOptions) => void;
  closeConfirm: () => void;

  /** Pages the preview currently runs to (measured there, read by the review). */
  pageCount: number;
  setPageCount: (n: number) => void;

  isDownloading: boolean;
  downloadPdf: () => Promise<void>;
  /** Tighten spacing (then line height, margins, text size) just enough to fit one page. */
  fitToPage: () => Promise<void>;
  isFitting: boolean;
  printResume: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const ZOOM_MIN = 0.4;
export const ZOOM_MAX = 2;

const STUDIO = "/studio";
const resumeUrl = (id: string) => `${STUDIO}?r=${encodeURIComponent(id)}`;

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const store = useResumeStore();
  const { activeResume, updateActiveResume } = store;

  /* ─── Home or a resume, mirrored in the URL (/studio or /studio?r=<id>) ─── */
  const [home, setHome] = useState(true);
  const storeOpen = store.openResume;
  const openResume = useCallback(
    (id: string) => {
      storeOpen(id);
      setHome(false);
      if (window.location.pathname + window.location.search !== resumeUrl(id)) window.history.pushState(null, "", resumeUrl(id));
    },
    [storeOpen]
  );
  const goHome = useCallback(() => {
    setHome(true);
    if (window.location.search.includes("r=")) window.history.pushState(null, "", STUDIO);
  }, []);

  // Follow the URL on arrival and on Back/Forward.
  const resumesRef = useRef(store.resumes);
  useEffect(() => {
    resumesRef.current = store.resumes;
  }, [store.resumes]);
  useEffect(() => {
    if (!store.mounted) return;
    const sync = () => {
      const id = new URLSearchParams(window.location.search).get("r");
      if (id && resumesRef.current.some((r) => r.id === id)) {
        storeOpen(id);
        setHome(false);
      } else {
        setHome(true);
        if (id) window.history.replaceState(null, "", STUDIO);
      }
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [store.mounted, storeOpen]);

  // A resume that's just been made (new, copy, import) opens; deleting the open one goes home.
  const seen = useRef<{ count: number; id: string | null } | null>(null);
  const count = store.resumes.length;
  const activeId = activeResume?.id ?? null;
  useEffect(() => {
    if (!store.mounted) return;
    const prev = seen.current;
    seen.current = { count, id: activeId };
    if (!prev || prev.id === activeId) return;
    if (count > prev.count && activeId) openResume(activeId);
    else if (count < prev.count) goHome();
  }, [store.mounted, count, activeId, openResume, goHome]);

  const [tab, setTab] = useState<EditorTab>("content");
  const [reviewView, setReviewView] = useState<ReviewView>("checks");
  const [mobileView, setMobileView] = useState<MobileView>("edit");
  const [canvasMode, setCanvasModeState] = useState<CanvasMode>("edit");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [inline, setInline] = useState<InlineTarget | null>(null);
  const [zoom, setZoomState] = useState(1);
  const [fitNonce, setFitNonce] = useState(1);
  const [autoFit, setAutoFit] = useState(true);
  const [lit, setLit] = useState<string | null>(null);
  const [jump, setJump] = useState<JumpRequest | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [newResumeOpen, setNewResumeOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFitting, setIsFitting] = useState(false);
  const [pageCount, setPageCount] = useState(1);

  const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(z * 100) / 100));
  const setZoom = useCallback((z: number) => {
    setAutoFit(false);
    setZoomState(clampZoom(z));
  }, []);
  const applyFitZoom = useCallback((z: number) => setZoomState(clampZoom(z)), []);
  const requestFit = useCallback(() => {
    setAutoFit(true);
    setFitNonce((n) => n + 1);
  }, []);

  const select = useCallback((sel: Selection | null) => {
    setSelection(sel);
    if (sel) setTab("content");
  }, []);
  const setCanvasMode = useCallback((mode: CanvasMode) => {
    setCanvasModeState(mode);
    if (mode === "preview") {
      setSelection(null);
      setInline(null);
    }
  }, []);

  const jumpTo = useCallback((section: string, target?: string) => {
    setTab("content");
    setMobileView("edit");
    setJump({ section, target, nonce: Date.now() });
  }, []);

  const downloadPdf = useCallback(async () => {
    if (!activeResume || isDownloading) return;
    try {
      setIsDownloading(true);
      toast.loading("Generating PDF…", { id: "pdf-gen" });
      // The PDF engine is large: load it only when someone downloads.
      const { renderPdf } = await import("@/components/resume/pdf-document");
      const blob = await renderPdf(activeResume);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeResume.title.replace(/[^a-z0-9]+/gi, "_") || "resume"}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("PDF downloaded", { id: "pdf-gen" });
    } catch (e) {
      console.error(e);
      toast.error("PDF generation failed. Try again.", { id: "pdf-gen" });
    } finally {
      setIsDownloading(false);
    }
  }, [activeResume, isDownloading]);

  const fitToPage = useCallback(async () => {
    if (!activeResume || isFitting) return;
    setIsFitting(true);
    try {
      const { fitToOnePage } = await import("@/components/preview/fit-to-page");
      const fitted = await fitToOnePage(activeResume);
      if (!fitted) {
        toast.error("Too much content for one page", { description: "Hide a few entries or shorten some bullets, then try again." });
      } else if (fitted === activeResume) {
        toast.success("Already fits on one page");
      } else {
        updateActiveResume(fitted);
        const changed = [
          fitted.spacing !== activeResume.spacing && "spacing",
          fitted.lineHeight !== activeResume.lineHeight && "line height",
          fitted.margin !== activeResume.margin && "margins",
          fitted.fontSize !== activeResume.fontSize && "text size",
        ].filter(Boolean);
        toast.success("Fitted to one page", { description: `Adjusted ${changed.join(", ")}. Ctrl Z to undo.` });
      }
    } finally {
      setIsFitting(false);
    }
  }, [activeResume, isFitting, updateActiveResume]);

  const printResume = useCallback(() => {
    setLit(null);
    // Let the highlight clear before the print snapshot.
    requestAnimationFrame(() => window.print());
  }, []);

  const value = useMemo(
    () => ({
      home,
      openResume,
      goHome,
      tab,
      setTab,
      reviewView,
      setReviewView,
      mobileView,
      setMobileView,
      canvasMode,
      setCanvasMode,
      selection,
      select,
      inline,
      setInline,
      zoom,
      setZoom,
      applyFitZoom,
      autoFit,
      fitNonce,
      requestFit,
      lit,
      setLit,
      jump,
      jumpTo,
      commandOpen,
      setCommandOpen,
      profileOpen,
      setProfileOpen,
      addSectionOpen,
      setAddSectionOpen,
      historyOpen,
      setHistoryOpen,
      shareOpen,
      setShareOpen,
      newResumeOpen,
      setNewResumeOpen,
      confirm,
      askConfirm: setConfirm,
      closeConfirm: () => setConfirm(null),
      pageCount,
      setPageCount,
      isDownloading,
      downloadPdf,
      fitToPage,
      isFitting,
      printResume,
    }),
    [home, openResume, goHome, tab, reviewView, mobileView, canvasMode, setCanvasMode, selection, select, inline, zoom, setZoom, applyFitZoom, autoFit, fitNonce, requestFit, lit, jump, jumpTo, commandOpen, profileOpen, addSectionOpen, historyOpen, shareOpen, newResumeOpen, confirm, pageCount, isDownloading, downloadPdf, fitToPage, isFitting, printResume]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used within a WorkspaceProvider");
  return ctx;
}
