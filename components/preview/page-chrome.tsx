"use client";

import { useCallback, useDeferredValue, useLayoutEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Copy, EyeOff, LayoutList, Plus, Shrink, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useWorkspace, type Selection } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { blankItem, newId, sectionDef } from "@/lib/resume/sections";
import { pinnedIssues, reviewResume } from "@/lib/resume/review";
import type { ResumeData, ResumeItem, ResumeSection } from "@/lib/types";
import { cn } from "@/lib/utils";
import { selectedElement } from "./preview-panel";
import { InlineEditor } from "./inline-editor";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Where an element sits inside the (scaled) stage, in screen pixels. */
function boxIn(el: Element, stage: Element): Box {
  const a = el.getBoundingClientRect();
  const b = stage.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
}

function issueElement(sheet: HTMLElement, section: string, target?: string) {
  if (target?.startsWith("item:")) return sheet.querySelector(`[data-item="${CSS.escape(target.slice(5))}"]`);
  if (target?.startsWith("field:")) return sheet.querySelector(`[data-field="${CSS.escape(target.slice(6))}"]`);
  return sheet.querySelector(`[data-sec="${CSS.escape(section)}"]`);
}

const entryName = (it: ResumeItem, i: number) => it.title?.trim() || it.subtitle?.trim() || `Entry ${i + 1}`;

/**
 * Everything drawn over the page that never prints: the toolbar of what is
 * selected, hidden-entry chips, add buttons, page breaks and review markers.
 * It is measured from the rendered page, so the templates know nothing of it.
 */
export function PageChrome({
  resume,
  sheetRef,
  stageRef,
  editing,
  pages,
  pageH,
}: {
  resume: ResumeData;
  sheetRef: React.RefObject<HTMLDivElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  editing: boolean;
  pages: number;
  pageH: number;
}) {
  const ws = useWorkspace();
  const { undo, updateActiveResume } = useResumeStore();
  const { selection, select, zoom, tab } = ws;
  const reviewing = tab === "review" && ws.canvasMode === "edit";

  const deferred = useDeferredValue(resume);
  const pins = useMemo(() => (reviewing ? pinnedIssues(reviewResume(deferred, ws.pageCount)) : []), [reviewing, deferred, ws.pageCount]);

  const [boxes, setBoxes] = useState<{ sel: Box | null; secs: Record<string, Box>; pins: { n: number; id: string; box: Box }[]; stageW: number }>({
    sel: null,
    secs: {},
    pins: [],
    stageW: 0,
  });

  const measure = useCallback(() => {
    const sheet = sheetRef.current;
    const stage = stageRef.current;
    if (!sheet || !stage) return;
    const sel = selectedElement(sheet, selection);
    const secs: Record<string, Box> = {};
    sheet.querySelectorAll<HTMLElement>("[data-sec]").forEach((el) => {
      const id = el.dataset.sec!;
      if (id !== "personal") secs[id] = boxIn(el, stage);
    });
    const placed = pins.flatMap(({ issue, n }) => {
      const el = issueElement(sheet, issue.section!, issue.target);
      return el ? [{ n, id: issue.id, box: boxIn(el, stage) }] : [];
    });
    setBoxes({ sel: sel ? boxIn(sel, stage) : null, secs, pins: placed, stageW: stage.offsetWidth });
  }, [sheetRef, stageRef, selection, pins]);

  // Re-measure whenever the page could have moved: content, zoom, selection, size.
  useLayoutEffect(() => {
    measure();
  }, [measure, resume, zoom, editing]);
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const ro = new ResizeObserver(measure);
    ro.observe(sheet);
    return () => ro.disconnect();
  }, [sheetRef, measure]);

  /* ── Edits ─────────────────────────────────────────────── */
  const setSections = (sections: ResumeSection[]) => updateActiveResume({ ...resume, sections });
  const patchSection = (id: string, fn: (s: ResumeSection) => ResumeSection) => setSections(resume.sections.map((s) => (s.id === id ? fn(s) : s)));
  const sectionOf = (id: string) => resume.sections.find((s) => s.id === id);

  const moveItem = (sel: Selection, dir: -1 | 1) =>
    patchSection(sel.section, (s) => {
      const i = s.items.findIndex((it) => it.id === sel.item);
      // Step over hidden entries so the move shows on the page.
      let j = i + dir;
      while (j >= 0 && j < s.items.length && s.items[j].hidden) j += dir;
      if (i < 0 || j < 0 || j >= s.items.length) return s;
      const items = [...s.items];
      [items[i], items[j]] = [items[j], items[i]];
      return { ...s, items };
    });
  const hideItem = (sel: Selection) => {
    patchSection(sel.section, (s) => ({ ...s, items: s.items.map((it) => (it.id === sel.item ? { ...it, hidden: true } : it)) }));
    select({ section: sel.section });
    toast("Hidden from the page", { description: "It stays in the editor.", action: { label: "Undo", onClick: undo } });
  };
  const duplicateItem = (sel: Selection) => {
    const copy = { ...sectionOf(sel.section)!.items.find((it) => it.id === sel.item)!, id: newId("item") };
    patchSection(sel.section, (s) => {
      const i = s.items.findIndex((it) => it.id === sel.item);
      return { ...s, items: [...s.items.slice(0, i + 1), copy, ...s.items.slice(i + 1)] };
    });
    select({ section: sel.section, item: copy.id });
  };
  const deleteItem = (sel: Selection) => {
    patchSection(sel.section, (s) => ({ ...s, items: s.items.filter((it) => it.id !== sel.item) }));
    select({ section: sel.section });
    toast("Entry removed", { action: { label: "Undo", onClick: undo } });
  };
  const addItem = (sectionId: string) => {
    const s = sectionOf(sectionId);
    if (!s) return;
    const item = blankItem(s.type);
    patchSection(sectionId, (x) => ({ ...x, items: [...x.items, item] }));
    select({ section: sectionId, item: item.id });
  };
  const showItem = (sectionId: string, itemId: string) => {
    patchSection(sectionId, (s) => ({ ...s, items: s.items.map((it) => (it.id === itemId ? { ...it, hidden: undefined } : it)) }));
    select({ section: sectionId, item: itemId });
  };

  const moveSection = (id: string, dir: -1 | 1) => {
    const list = resume.sections;
    const i = list.findIndex((s) => s.id === id);
    let j = i + dir;
    while (j >= 0 && j < list.length && !list[j].enabled) j += dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setSections(next);
  };
  const hideSection = (id: string) => {
    patchSection(id, (s) => ({ ...s, enabled: false }));
    select(null);
    toast("Section hidden", { description: "Switch it back on in Content.", action: { label: "Undo", onClick: undo } });
  };
  const deleteSection = (id: string) => {
    const s = sectionOf(id);
    if (!s) return;
    ws.askConfirm({
      title: `Delete “${s.title}”?`,
      description: "This section and all of its entries will be removed from this resume.",
      confirmText: "Delete section",
      destructive: true,
      onConfirm: () => {
        setSections(resume.sections.filter((x) => x.id !== id));
        select(null);
      },
    });
  };

  const sel = editing ? selection : null;
  // Whether a move in each direction would change what's on the page.
  const canMove = (() => {
    if (!sel || sel.section === "personal") return { up: false, down: false };
    if (sel.item) {
      const items = sectionOf(sel.section)?.items ?? [];
      const i = items.findIndex((it) => it.id === sel.item);
      return { up: items.slice(0, Math.max(i, 0)).some((it) => !it.hidden), down: i >= 0 && items.slice(i + 1).some((it) => !it.hidden) };
    }
    const i = resume.sections.findIndex((s) => s.id === sel.section);
    return { up: resume.sections.slice(0, Math.max(i, 0)).some((s) => s.enabled), down: i >= 0 && resume.sections.slice(i + 1).some((s) => s.enabled) };
  })();
  const activeSection = sel && sel.section !== "personal" ? sectionOf(sel.section) : undefined;
  const addLabel = activeSection
    ? (() => {
        const def = sectionDef(activeSection.type);
        return def.kind === "tags" ? "Add group" : def.kind === "pairs" ? `Add ${def.fields.title.toLowerCase()}` : "Add entry";
      })()
    : "";

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* Page breaks */}
      {Array.from({ length: pages - 1 }).map((_, i) => (
        <div key={i} className="absolute -inset-x-3 flex items-center justify-center" style={{ top: pageH * (i + 1) * zoom }}>
          <div aria-hidden className="absolute inset-x-0 top-0 border-t border-dashed border-amber-500/80" />
          <span aria-hidden className="absolute -top-2.5 right-3 rounded bg-amber-500 px-1.5 text-[10px] leading-5 font-medium text-white">
            Page {i + 2}
          </span>
          {i === 0 && pages === 2 && ws.canvasMode === "edit" && (
            <button
              type="button"
              onClick={ws.fitToPage}
              disabled={ws.isFitting}
              className="pointer-events-auto absolute -top-3.5 flex h-7 items-center gap-1.5 rounded-full bg-foreground px-3 text-xs font-medium text-background shadow-md outline-none hover:bg-foreground/85 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-70"
            >
              <Shrink className="size-3.5" /> {ws.isFitting ? "Fitting…" : "Fit to 1 page"}
            </button>
          )}
        </div>
      ))}

      {editing && (
        <>
          {/* Sections with hidden entries say so, and can bring them back */}
          {resume.sections.map((s) => {
            const box = boxes.secs[s.id];
            const hidden = s.items.filter((it) => it.hidden);
            if (!box || !s.enabled || hidden.length === 0) return null;
            return (
              <div key={s.id} className="absolute" style={{ left: box.x + box.w, top: box.y, transform: "translate(-100%, -50%)" }}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="pointer-events-auto flex h-5 items-center gap-1 rounded-full border bg-background px-2 text-[11px] font-medium text-muted-foreground shadow-xs outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                    >
                      <EyeOff className="size-3" /> {hidden.length} hidden
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Hidden from the page</DropdownMenuLabel>
                    {hidden.map((it) => (
                      <DropdownMenuItem key={it.id} onSelect={() => showItem(s.id, it.id)}>
                        <span className="min-w-0 flex-1 truncate">{entryName(it, s.items.indexOf(it))}</span>
                        <span className="text-xs text-muted-foreground">Show</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })}

          {/* Add an entry to the section you're working in */}
          {activeSection && boxes.secs[activeSection.id] && (
            <button
              type="button"
              onClick={() => addItem(activeSection.id)}
              className="pointer-events-auto absolute flex h-6 items-center gap-1 rounded-md border border-dashed border-foreground/25 bg-background px-2 text-xs font-medium text-muted-foreground shadow-xs outline-none hover:border-foreground/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
              style={{ left: boxes.secs[activeSection.id].x, top: boxes.secs[activeSection.id].y + boxes.secs[activeSection.id].h + 6 }}
            >
              <Plus className="size-3.5" /> {addLabel}
            </button>
          )}

          {/* The toolbar of what is selected */}
          {sel && boxes.sel && sel.section !== "personal" && !ws.inline && (
            <SelectionToolbar
              box={boxes.sel}
              stageW={boxes.stageW}
              label={sel.item ? undefined : sectionOf(sel.section)?.title}
              actions={
                sel.item
                  ? [
                      { label: "Move up", icon: ChevronUp, run: () => moveItem(sel, -1), disabled: !canMove.up && "Already first in its section" },
                      { label: "Move down", icon: ChevronDown, run: () => moveItem(sel, 1), disabled: !canMove.down && "Already last in its section" },
                      { label: "Hide from the page", icon: EyeOff, run: () => hideItem(sel) },
                      { label: "Duplicate", icon: Copy, run: () => duplicateItem(sel) },
                      { label: "Delete", icon: Trash2, run: () => deleteItem(sel), danger: true },
                    ]
                  : [
                      { label: "Move section up", icon: ChevronUp, run: () => moveSection(sel.section, -1), disabled: !canMove.up && "Already the first section" },
                      { label: "Move section down", icon: ChevronDown, run: () => moveSection(sel.section, 1), disabled: !canMove.down && "Already the last section" },
                      { label: "Hide section", icon: EyeOff, run: () => hideSection(sel.section) },
                      { label: "Delete section", icon: Trash2, run: () => deleteSection(sel.section), danger: true },
                    ]
              }
            />
          )}

          <InlineEditor resume={resume} sheetRef={sheetRef} stageRef={stageRef} />
        </>
      )}

      {/* Review markers, numbered as in the Review tab */}
      {reviewing &&
        boxes.pins.map((p, i) => {
          // Several issues on one line fan out to the left.
          const stack = boxes.pins.slice(0, i).filter((q) => Math.abs(q.box.y - p.box.y) < 6).length;
          return (
            <button
              key={p.id}
              type="button"
              aria-label={`Issue ${p.n}`}
              onClick={() => {
                const row = document.querySelector<HTMLElement>(`[data-issue="${CSS.escape(p.id)}"]`);
                row?.scrollIntoView({ behavior: "smooth", block: "center" });
                if (row) {
                  row.dataset.flash = "true";
                  setTimeout(() => delete row.dataset.flash, 1100);
                }
              }}
              className="pointer-events-auto absolute grid size-5 place-items-center rounded-full bg-amber-600 text-[11px] font-semibold text-white shadow-sm outline-none ring-2 ring-background hover:bg-amber-700 focus-visible:ring-ring"
              style={{ left: -28 - stack * 24, top: p.box.y }}
            >
              {p.n}
            </button>
          );
        })}

      {/* A new section goes at the end */}
      {editing && (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: "100%", marginTop: 16 }}>
          <button
            type="button"
            onClick={() => ws.setAddSectionOpen(true)}
            className="pointer-events-auto flex h-8 items-center gap-1.5 rounded-full border border-dashed border-foreground/25 bg-background/80 px-3.5 text-[13px] font-medium text-muted-foreground outline-none hover:border-foreground/40 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <LayoutList className="size-3.5" /> Add section
          </button>
        </div>
      )}
    </div>
  );
}

interface ToolAction {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
  danger?: boolean;
  /** Why it can't run right now; false or absent when it can. */
  disabled?: string | false;
}

function SelectionToolbar({ box, stageW, label, actions }: { box: Box; stageW: number; label?: string; actions: ToolAction[] }) {
  const H = 36;
  const above = box.y - H - 8 >= -40;
  const right = Math.min(stageW + 12, box.x + box.w + 6);
  return (
    <div
      role="toolbar"
      aria-label={label ? `${label} section` : "Selected entry"}
      className="pointer-events-auto absolute flex items-center gap-0.5 rounded-lg bg-zinc-900 p-1 text-zinc-100 shadow-[0_8px_24px_-6px_rgb(0_0_0/0.35)] dark:bg-zinc-800 dark:ring-1 dark:ring-white/10"
      style={{ left: right, top: above ? box.y - H - 8 : box.y + box.h + 8, height: H, transform: "translateX(-100%)" }}
      onClick={(e) => e.stopPropagation()}
    >
      {label && <span className="max-w-40 truncate px-2 text-xs font-medium">{label}</span>}
      {actions.map((a) => (
        <Tooltip key={a.label}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={a.label}
              aria-disabled={a.disabled ? true : undefined}
              onClick={a.disabled ? undefined : a.run}
              className={cn(
                "grid size-7 place-items-center rounded-md outline-none hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-white/50 [&_svg]:size-4",
                a.danger && "hover:bg-red-500/25 hover:text-red-200",
                a.disabled && "cursor-default text-zinc-500 hover:bg-transparent"
              )}
            >
              <a.icon />
            </button>
          </TooltipTrigger>
          <TooltipContent>{a.disabled || a.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
