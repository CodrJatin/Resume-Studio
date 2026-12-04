"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, LoaderCircle, Minus, Plus, Printer, RotateCcw, Scan, Shrink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ResumeHtml } from "@/components/resume/resume-html";
import { useWorkspace, ZOOM_MAX, ZOOM_MIN } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { ResumeData } from "@/lib/types";
import { PAGE_SIZES, PX_PER_PT } from "@/lib/resume/design";
import { cn } from "@/lib/utils";

const STAGE_PAD = 32;

/** Page size in CSS pixels. */
export function pagePx(r: ResumeData) {
  const p = PAGE_SIZES[r.pageSize] ?? PAGE_SIZES.a4;
  return { w: p.w * PX_PER_PT, h: p.h * PX_PER_PT, label: p.label, css: p.css };
}

const HL_SELECTOR = "[data-item], [data-field], [data-sec]";
/** The highlight key of a marked page element (matches data-hl in the editor). */
function hlKey(el: HTMLElement) {
  if (el.dataset.item) return `item:${el.dataset.item}`;
  if (el.dataset.field) return `field:${el.dataset.field}`;
  return `sec:${el.dataset.sec}`;
}

function IconAction({ label, onClick, children, disabled }: { label: string; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="icon" onClick={onClick} aria-label={label} disabled={disabled}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function PreviewPanel({ resume }: { resume: ResumeData }) {
  const ws = useWorkspace();
  const { resetResume, mounted } = useResumeStore();
  const matRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const { w: PAGE_W, h: PAGE_H, label: pageLabel, css: pageCss } = pagePx(resume);
  const [contentH, setContentH] = useState(PAGE_H);

  const pages = Math.max(1, Math.ceil(contentH / PAGE_H - 0.005));
  const { zoom, setZoom, setPageCount } = ws;
  useEffect(() => setPageCount(pages), [pages, setPageCount]);

  // Track the real height of the rendered resume to report page overflow.
  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setContentH(Math.max(PAGE_H, el.scrollHeight)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [PAGE_H]);

  const { applyFitZoom, autoFit, requestFit } = ws;
  const fitNow = useCallback(() => {
    const mat = matRef.current;
    if (!mat || mat.clientWidth === 0) return;
    applyFitZoom(Math.min(1.25, (mat.clientWidth - STAGE_PAD * 2) / PAGE_W));
  }, [applyFitZoom, PAGE_W]);

  // Fit on request, and keep fitting as the panel resizes until the user zooms by hand.
  useEffect(() => {
    fitNow();
  }, [ws.fitNonce, ws.mobileView, fitNow]);
  useEffect(() => {
    const mat = matRef.current;
    if (!mat || !autoFit) return;
    const ro = new ResizeObserver(() => fitNow());
    ro.observe(mat);
    return () => ro.disconnect();
  }, [autoFit, fitNow]);

  // Light up the page element matching the editor element under the pointer or focus.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    sheet.querySelectorAll<HTMLElement>(HL_SELECTOR).forEach((n) => {
      n.dataset.lit = String(hlKey(n) === ws.lit);
    });
  }, [ws.lit, resume]);

  // Ctrl/Cmd + and - zoom the page when the pointer is over the canvas.
  useEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
    };
    mat.addEventListener("wheel", onWheel, { passive: false });
    return () => mat.removeEventListener("wheel", onWheel);
  }, [zoom, setZoom]);

  // Click anything on the page to jump to the exact entry or field that produced it.
  const onSheetClick = (e: React.MouseEvent) => {
    const hit = (e.target as HTMLElement).closest<HTMLElement>(HL_SELECTOR);
    if (!hit) return;
    const key = hlKey(hit);
    const section = key.startsWith("field:") ? "personal" : hit.closest<HTMLElement>("[data-sec]")?.dataset.sec;
    if (section) ws.jumpTo(section, key.startsWith("sec:") ? undefined : key);
  };

  const confirmReset = () =>
    ws.askConfirm({
      title: "Reset this resume?",
      description: `Every section in “${resume.title}” goes back to the sample content. Its name and design stay as they are.`,
      confirmText: "Reset content",
      destructive: true,
      onConfirm: () => resetResume(resume.id),
    });

  return (
    <div className="flex h-full min-h-0 flex-col bg-canvas">
      <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-2 border-b bg-background px-3 py-2 sm:px-4">
        <div className="mr-auto flex min-w-0 flex-col">
          <span className="text-[15px] leading-tight font-semibold tracking-tight">Preview</span>
          <span className="flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground" aria-live="polite">
            <span className={cn("size-1.5 rounded-full", pages > 1 ? "bg-amber-500" : "bg-emerald-500")} />
            {pages > 1 ? `${pageLabel} · runs onto ${pages} pages` : `${pageLabel} · fits on 1 page`}
            {pages === 2 && (
              <button
                type="button"
                onClick={ws.fitToPage}
                disabled={ws.isFitting}
                className="ml-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-foreground underline-offset-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60"
              >
                <Shrink className="size-3" /> {ws.isFitting ? "Fitting…" : "Fit to 1 page"}
              </button>
            )}
          </span>
        </div>

        <div className="flex h-8 items-center overflow-hidden rounded-lg border bg-background dark:border-input dark:bg-input/30">
          <Button variant="ghost" size="icon" className="rounded-none" onClick={() => setZoom(zoom - 0.1)} disabled={zoom <= ZOOM_MIN} aria-label="Zoom out">
            <Minus />
          </Button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            title="Reset to 100%"
            className="h-full min-w-14 border-x px-2 font-mono text-xs tabular-nums hover:bg-muted"
          >
            {Math.round(zoom * 100)}%
          </button>
          <Button variant="ghost" size="icon" className="rounded-none" onClick={() => setZoom(zoom + 0.1)} disabled={zoom >= ZOOM_MAX} aria-label="Zoom in">
            <Plus />
          </Button>
        </div>
        <IconAction label="Fit to width" onClick={requestFit}>
          <Scan />
        </IconAction>

        <Separator orientation="vertical" className="mx-0.5 h-5! self-center" />

        <IconAction label="Reset content" onClick={confirmReset}>
          <RotateCcw />
        </IconAction>
        <IconAction label="Print" onClick={ws.printResume}>
          <Printer />
        </IconAction>
        <Button onClick={ws.downloadPdf} disabled={ws.isDownloading} className="gap-1.5">
          {ws.isDownloading ? <LoaderCircle className="animate-spin" /> : <Download />}
          <span className="hidden sm:inline">{ws.isDownloading ? "Generating…" : "Download PDF"}</span>
          <span className="sm:hidden">PDF</span>
        </Button>
      </header>

      <div ref={matRef} className="mat relative min-h-0 flex-1 overflow-auto overscroll-contain">
        <div className="flex min-w-min justify-center" style={{ padding: STAGE_PAD, paddingBottom: STAGE_PAD + 64 }}>
          <div className="relative shrink-0" style={{ width: PAGE_W * zoom, height: contentH * zoom }}>
            <div
              ref={sheetRef}
              onClick={onSheetClick}
              className="paper absolute top-0 left-0 origin-top-left overflow-hidden rounded-[2px] bg-white text-slate-800 shadow-[0_1px_2px_rgb(0_0_0/0.08),0_14px_36px_-10px_rgb(0_0_0/0.28)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.05),0_18px_50px_-10px_rgb(0_0_0/0.8)]"
              style={
                {
                  width: PAGE_W,
                  minHeight: PAGE_H,
                  transform: `scale(${zoom})`,
                  "--paper-accent": resume.themeColor,
                } as React.CSSProperties
              }
            >
              <ResumeHtml data={resume} />
            </div>
            {Array.from({ length: pages - 1 }).map((_, i) => (
              <div
                key={i}
                aria-hidden
                className="pointer-events-none absolute -inset-x-3 border-t border-dashed border-amber-500/80"
                style={{ top: PAGE_H * (i + 1) * zoom }}
              >
                <span className="absolute -top-2.5 right-3 rounded bg-amber-500 px-1.5 text-[10px] leading-5 font-medium text-white">
                  Page {i + 2}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Print-only copy at true size, outside the scaled, scrolling canvas */}
      {mounted &&
        createPortal(
          <div id="resume-print" className="paper" style={{ "--paper-accent": resume.themeColor } as React.CSSProperties}>
            <style>{`@media print { @page { size: ${pageCss}; margin: 0; } }`}</style>
            <ResumeHtml data={resume} />
          </div>,
          document.body
        )}
    </div>
  );
}
