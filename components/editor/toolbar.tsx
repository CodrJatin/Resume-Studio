"use client";

import { useState } from "react";
import { Plus, ZoomOut, ZoomIn, Download, ChevronDown, ChevronUp } from "lucide-react";
import { ResumeData } from "@/lib/types";
import {
  ACCENT_COLORS,
  FONT_OPTIONS,
  TEMPLATE_OPTIONS,
  FONT_SIZE_LABELS,
} from "@/lib/constants";
import { toast } from "sonner";
import { useConfirm } from "@/lib/hooks/use-confirm";
import { ConfirmModal } from "@/components/confirm-modal";
import { MOCK_RESUME } from "@/lib/mock-data";

import { SyncStatus } from "@/lib/hooks/use-auth";

interface ToolbarProps {
  resume: ResumeData;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onResumeChange: (updated: ResumeData) => void;
  onDownloadPDF: () => void;
  isDownloading?: boolean;
  syncStatus?: SyncStatus;
}

export function EditorToolbar({
  resume,
  zoom,
  onZoomChange,
  onResumeChange,
  onDownloadPDF,
  isDownloading,
  syncStatus,
}: ToolbarProps) {
  const { confirmConfig, triggerConfirm, closeConfirm } = useConfirm();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const renderSyncStatus = () => {
    if (syncStatus === "saving") {
      return (
        <span className="flex items-center gap-1 text-[8px] text-amber-600 dark:text-amber-500 font-extrabold uppercase tracking-wider animate-pulse">
          <span className="h-1 w-1 rounded-full bg-amber-500" />
          Saving...
        </span>
      );
    }
    if (syncStatus === "saved") {
      return (
        <span className="flex items-center gap-1 text-[8px] text-emerald-600 dark:text-emerald-500 font-extrabold uppercase tracking-wider">
          <span className="h-1 w-1 rounded-full bg-emerald-500" />
          Synced
        </span>
      );
    }
    if (syncStatus === "error") {
      return (
        <span className="flex items-center gap-1 text-[8px] text-destructive font-extrabold uppercase tracking-wider">
          <span className="h-1 w-1 rounded-full bg-destructive" />
          Sync Error
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-[8px] text-muted-foreground font-bold uppercase tracking-wider" title="Sign in to save changes in the cloud">
        <span className="h-1 w-1 rounded-full bg-muted-foreground/60" />
        Local
      </span>
    );
  };

  const handleReset = () => {
    triggerConfirm({
      title: "Reset Template Data",
      description:
        "Are you sure you want to reset your resume to default template data? All current unsaved edits will be permanently overwritten.",
      confirmText: "Reset Data",
      variant: "danger",
      onConfirm: () => {
        onResumeChange(MOCK_RESUME);
        toast.success("Reset successful");
      },
    });
  };

  return (
    <>
      <section className="sticky top-16 z-40 w-full border-b border-border bg-background shadow-xs">

        {/* ── Row 1: Document name · Zoom · Reset · Download ── */}
        <div className="w-full border-b border-border/60 px-4 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">

            {/* Document name */}
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-1.5 h-3">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Document</span>
                {renderSyncStatus()}
              </div>
              <input
                type="text"
                value={resume.title}
                onChange={(e) => onResumeChange({ ...resume, title: e.target.value })}
                className="text-sm font-bold bg-transparent border-0 border-b border-transparent hover:border-border focus:border-ring focus:outline-none focus:ring-0 px-0 py-0.5 w-28 sm:w-44 truncate"
                title="Click to rename resume"
              />
            </div>

            {/* Right: Zoom + Reset + Download + Collapse Toggle */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">

              {/* Zoom controls */}
              <div className="flex items-center h-9 bg-muted rounded border border-border">
                <button
                  onClick={() => onZoomChange(Math.max(0.6, zoom - 0.1))}
                  className="px-1.5 sm:px-2 h-full text-muted-foreground hover:text-foreground hover:bg-background rounded-l transition-colors"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="text-[10px] sm:text-xs font-bold px-0.5 w-8 sm:w-10 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
                <button
                  onClick={() => onZoomChange(Math.min(1.4, zoom + 0.1))}
                  className="px-1.5 sm:px-2 h-full text-muted-foreground hover:text-foreground hover:bg-background rounded-r transition-colors"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Reset */}
              <button
                onClick={handleReset}
                className="h-9 flex items-center gap-1 px-2 sm:px-3 text-xs font-bold text-white bg-destructive hover:bg-destructive/85 rounded border border-destructive transition-colors cursor-pointer"
              >
                Reset
              </button>

              {/* Download */}
              <button
                onClick={onDownloadPDF}
                disabled={isDownloading}
                className="btn-primary h-9 flex items-center gap-1.5 px-3 sm:px-4 text-xs shadow-sm hover:-translate-y-px transition-all disabled:opacity-60 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden xs:inline">{isDownloading ? "Generating…" : "Download PDF"}</span>
                <span className="inline xs:hidden">{isDownloading ? "…" : "PDF"}</span>
              </button>

              {/* Collapse Toggle */}
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="h-9 w-9 flex items-center justify-center rounded border border-border bg-muted hover:bg-background text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                title={isCollapsed ? "Expand Styling Options" : "Hide Styling Options"}
              >
                {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Row 2: Resume style preferences ── */}
        {!isCollapsed && (
          <div className="w-full px-6 py-3 transition-all duration-300">
            <div className="flex flex-wrap items-center gap-5">

              {/* Template */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Template</span>
                <select
                  value={resume.template}
                  onChange={(e) =>
                    onResumeChange({ ...resume, template: e.target.value as ResumeData["template"] })
                  }
                  className="text-xs bg-muted border border-border px-2 py-1.5 rounded font-semibold focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {TEMPLATE_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              {/* Accent Color */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Accent</span>
                <div className="flex items-center gap-1.5">
                  {ACCENT_COLORS.map((col) => (
                    <button
                      key={col.value}
                      onClick={() => onResumeChange({ ...resume, themeColor: col.value })}
                      className="h-5 w-5 rounded-full border border-border/80 focus:outline-none transition-all hover:scale-110 flex items-center justify-center relative shrink-0 cursor-pointer"
                      style={{ backgroundColor: col.value }}
                      title={col.name}
                    >
                      {resume.themeColor === col.value && (
                        <span className="h-1.5 w-1.5 bg-white dark:bg-black rounded-full" />
                      )}
                    </button>
                  ))}

                  {/* Custom accent color picker */}
                  <div
                    className="relative h-5 w-5 rounded-full border border-dashed border-border/80 hover:scale-110 transition-transform shrink-0 flex items-center justify-center bg-muted/50"
                    title="Custom Accent Color"
                  >
                    <Plus className="h-3 w-3 text-muted-foreground pointer-events-none absolute z-10" />
                    <input
                      type="color"
                      value={resume.themeColor}
                      onChange={(e) => onResumeChange({ ...resume, themeColor: e.target.value })}
                      className="absolute inset-0 h-full w-full border-0 p-0 cursor-pointer opacity-0"
                      title="Pick a custom colour"
                    />
                  </div>
                </div>
              </div>

              {/* Font */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Font</span>
                <select
                  value={resume.fontFamily}
                  onChange={(e) => onResumeChange({ ...resume, fontFamily: e.target.value })}
                  className="text-xs bg-muted border border-border px-2 py-1.5 rounded font-semibold focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>{f.name}</option>
                  ))}
                </select>
              </div>

              {/* Base Size */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Size</span>
                <div className="flex items-center border border-border rounded bg-muted">
                  <button
                    onClick={() => {
                      if (resume.fontSize === "lg") onResumeChange({ ...resume, fontSize: "md" });
                      else if (resume.fontSize === "md") onResumeChange({ ...resume, fontSize: "sm" });
                    }}
                    disabled={resume.fontSize === "sm"}
                    className="px-2 py-1 text-xs font-bold hover:bg-background rounded-l disabled:opacity-40 transition-colors"
                  >—</button>
                  <span className="px-2 text-xs font-bold w-10 text-center select-none">
                    {FONT_SIZE_LABELS[resume.fontSize]}
                  </span>
                  <button
                    onClick={() => {
                      if (resume.fontSize === "sm") onResumeChange({ ...resume, fontSize: "md" });
                      else if (resume.fontSize === "md") onResumeChange({ ...resume, fontSize: "lg" });
                    }}
                    disabled={resume.fontSize === "lg"}
                    className="px-2 py-1 text-xs font-bold hover:bg-background rounded-r disabled:opacity-40 transition-colors"
                  >+</button>
                </div>
              </div>

            </div>
          </div>
        )}

      </section>

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        description={confirmConfig.description}
        confirmText={confirmConfig.confirmText}
        variant={confirmConfig.variant}
      />
    </>
  );
}
