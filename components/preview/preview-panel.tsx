"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Eye, Minus, PenLine, Plus, Scan } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ResumeHtml } from "@/components/resume/resume-html";
import { useWorkspace, ZOOM_MAX, ZOOM_MIN, type Selection } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { ResumeData } from "@/lib/types";
import { pagePx } from "@/lib/resume/design";
import { cn } from "@/lib/utils";
import { PageChrome } from "./page-chrome";

const STAGE_PAD = 32;
/** Room above the page for the floating toolbar. */
const TOOLBAR_ROOM = 56;

const HL_SELECTOR = "[data-item], [data-field], [data-sec]";
/** Personal fields that can be typed into on the page. */
export const INLINE_FIELDS = new Set(["name", "headline", "summary"]);
/** The highlight key of a marked page element (matches data-hl in the editor). */
function hlKey(el: HTMLElement) {
  if (el.dataset.item) return `item:${el.dataset.item}`;
  if (el.dataset.field) return `field:${el.dataset.field}`;
  return `sec:${el.dataset.sec}`;
}

/** What a click on the page points at. */
function selectionAt(target: HTMLElement): Selection | null {
  const hit = target.closest<HTMLElement>(HL_SELECTOR);
  if (!hit) return null;
  if (hit.dataset.field) return { section: "personal", field: hit.dataset.field };
  const section = hit.closest<HTMLElement>("[data-sec]")?.dataset.sec;
  if (!section) return null;
  return hit.dataset.item ? { section, item: hit.dataset.item } : { section };
}

/** The page element a selection points at. */
export function selectedElement(sheet: HTMLElement, sel: Selection | null): HTMLElement | null {
  if (!sel) return null;
  const q = sel.item
    ? `[data-item="${CSS.escape(sel.item)}"]`
    : sel.field
      ? `[data-field="${CSS.escape(sel.field)}"]`
      : `[data-sec="${CSS.escape(sel.section)}"]`;
  return sheet.querySelector<HTMLElement>(q);
}

/**
 * The page, as the place you work on it. In Edit mode a click selects an entry,
 * section or field (the editor follows) and the page carries its own controls;
 * Preview shows it exactly as it prints. On small screens a click jumps to the
 * editor instead, as there is no room for both.
 */
export function PreviewPanel({ resume, editable = true }: { resume: ResumeData; editable?: boolean }) {
  const ws = useWorkspace();
  const { mounted } = useResumeStore();
  const matRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const { w: PAGE_W, h: PAGE_H, label: pageLabel, css: pageCss } = pagePx(resume);
  const [contentH, setContentH] = useState(PAGE_H);
  const editing = editable && ws.canvasMode === "edit";

  const pages = Math.max(1, Math.ceil(contentH / PAGE_H - 0.005));
  const { zoom, setZoom, setPageCount, selection, select } = ws;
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

  // Light up the page element matching the editor element under the pointer or focus,
  // and mark the selected one.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const chosen = editing ? selectedElement(sheet, selection) : null;
    sheet.querySelectorAll<HTMLElement>(HL_SELECTOR).forEach((n) => {
      n.dataset.lit = String(hlKey(n) === ws.lit);
      n.dataset.selected = String(n === chosen);
    });
  }, [ws.lit, resume, selection, editing]);

  // A selection whose entry or section was deleted goes away with it.
  useEffect(() => {
    if (!selection || selection.section === "personal") return;
    const s = resume.sections.find((x) => x.id === selection.section);
    if (!s || (selection.item && !s.items.some((it) => it.id === selection.item))) select(null);
  }, [resume, selection, select]);

  // Escape lets go of the selection.
  useEffect(() => {
    if (!editing || !selection) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || (e.target as HTMLElement)?.closest?.("input, textarea, [role=dialog], [role=menu]")) return;
      select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing, selection, select]);

  // Ctrl/Cmd + wheel zooms the page when the pointer is over the canvas.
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

  const onSheetClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const sel = selectionAt(target);
    if (editing) {
      // Click to select; click again on a piece of text in what's selected to type into it.
      const part = target.closest<HTMLElement>("[data-part]")?.dataset.part;
      if (sel && selection && part && sel.item && sel.item === selection.item) {
        ws.setInline({ section: sel.section, item: sel.item, part, caret: "end" });
        return;
      }
      if (sel?.field && INLINE_FIELDS.has(sel.field) && selection?.field === sel.field) {
        ws.setInline({ section: "personal", field: sel.field, caret: "end" });
        return;
      }
      select(sel);
      return;
    }
    if (editable || !sel) return; // Preview: the page is just the page.
    ws.jumpTo(sel.section, sel.item ? `item:${sel.item}` : sel.field ? `field:${sel.field}` : undefined);
  };

  // Double-click goes straight to typing.
  const onSheetDoubleClick = (e: React.MouseEvent) => {
    if (!editing) return;
    const target = e.target as HTMLElement;
    const sel = selectionAt(target);
    const part = target.closest<HTMLElement>("[data-part]")?.dataset.part;
    if (sel?.item && part) {
      select(sel);
      ws.setInline({ section: sel.section, item: sel.item, part, caret: "end" });
    } else if (sel?.field && INLINE_FIELDS.has(sel.field)) {
      select(sel);
      ws.setInline({ section: "personal", field: sel.field, caret: "end" });
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-canvas">
      <div
        ref={matRef}
        className="mat relative min-h-0 flex-1 overflow-auto overscroll-contain"
        onClick={(e) => {
          // A click on the bare canvas lets go of the selection.
          if (editing && e.target === e.currentTarget) select(null);
        }}
      >
        <PageToolbar editable={editable} pages={pages} pageLabel={pageLabel} onFit={requestFit} />
        <div
          className="flex min-w-min justify-center"
          style={{ padding: STAGE_PAD, paddingTop: TOOLBAR_ROOM, paddingBottom: STAGE_PAD + 64 }}
          onClick={(e) => editing && e.target === e.currentTarget && select(null)}
        >
          <div
            ref={stageRef}
            className="relative shrink-0"
            style={{ width: PAGE_W * zoom, height: contentH * zoom, "--paper-accent": resume.themeColor } as React.CSSProperties}
          >
            <div
              ref={sheetRef}
              onClick={onSheetClick}
              onDoubleClick={onSheetDoubleClick}
              data-mode={editing ? "edit" : "preview"}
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
            <PageChrome resume={resume} sheetRef={sheetRef} stageRef={stageRef} editing={editing} pages={pages} pageH={PAGE_H} />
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

/** Floats over the canvas: Edit or Preview, zoom, and how many pages the resume runs to. */
function PageToolbar({ editable, pages, pageLabel, onFit }: { editable: boolean; pages: number; pageLabel: string; onFit: () => void }) {
  const ws = useWorkspace();
  const { zoom, setZoom } = ws;
  return (
    <div className="pointer-events-none sticky top-3 z-30 flex h-0 justify-center">
      <div
        role="toolbar"
        aria-label="Page"
        className="pointer-events-auto flex h-10 items-center gap-1 rounded-xl border bg-background/95 p-1 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_6px_20px_-6px_rgb(0_0_0/0.15)] backdrop-blur dark:border-input"
      >
        {editable && (
          <>
            <div role="radiogroup" aria-label="Mode" className="flex h-full items-stretch gap-0.5 rounded-lg bg-muted p-0.5">
              {(["edit", "preview"] as const).map((m) => {
                const on = ws.canvasMode === m;
                const Icon = m === "edit" ? PenLine : Eye;
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => ws.setCanvasMode(m)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&_svg]:size-3.5",
                      on ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon /> {m === "edit" ? "Edit" : "Preview"}
                  </button>
                );
              })}
            </div>
            <span aria-hidden className="mx-0.5 h-5 w-px shrink-0 bg-border" />
          </>
        )}
        <Button variant="ghost" size="icon-sm" onClick={() => setZoom(zoom - 0.1)} disabled={zoom <= ZOOM_MIN} aria-label="Zoom out">
          <Minus />
        </Button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          title="Reset to 100%"
          className="h-7 min-w-12 rounded-md px-1 font-mono text-xs tabular-nums outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {Math.round(zoom * 100)}%
        </button>
        <Button variant="ghost" size="icon-sm" onClick={() => setZoom(zoom + 0.1)} disabled={zoom >= ZOOM_MAX} aria-label="Zoom in">
          <Plus />
        </Button>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onFit} aria-label="Fit to width">
              <Scan />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Fit to width</TooltipContent>
        </Tooltip>
        <span aria-hidden className="mx-0.5 h-5 w-px shrink-0 bg-border" />
        <span className="flex items-center gap-1.5 px-2 text-xs whitespace-nowrap text-muted-foreground" aria-live="polite">
          <span className={cn("size-1.5 rounded-full", pages > 1 ? "bg-amber-500" : "bg-emerald-500")} />
          {pageLabel} ·{" "}
          <span className={cn(pages > 1 && "font-medium text-amber-700 dark:text-amber-400")}>
            {pages} page{pages === 1 ? "" : "s"}
          </span>
        </span>
      </div>
    </div>
  );
}
