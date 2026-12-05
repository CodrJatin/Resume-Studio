"use client";

import { createElement, useEffect } from "react";
import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import { ArrowLeft, Copy, Eye, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useWorkspace, type Selection } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { newId, sectionDef } from "@/lib/resume/sections";
import type { ResumeData, ResumeItem, ResumeSection } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EntryFields, SectionCard, sectionIcon } from "./section-card";
import { PersonalFields } from "./personal-fields";

const entryName = (section: ResumeSection, it: ResumeItem, i: number) => {
  const def = sectionDef(section.type);
  if (it.title?.trim()) return it.title.trim();
  if (def.kind === "tags") return (it.description ?? "").split(",")[0]?.trim() || `Group ${i + 1}`;
  return it.subtitle?.trim() || `Entry ${i + 1}`;
};

/**
 * The Content tab while something on the page is selected: just that entry,
 * section or personal field, with a way back to everything.
 */
export function FocusedView({
  resume,
  selection,
  onChange,
  photoNote,
  photoMuted,
}: {
  resume: ResumeData;
  selection: Selection;
  onChange: (r: ResumeData) => void;
  photoNote: string;
  photoMuted: boolean;
}) {
  const ws = useWorkspace();
  const { undo } = useResumeStore();
  const back = () => ws.select(null);

  // A personal field selected on the page: put the cursor in it.
  useEffect(() => {
    if (!selection.field) return;
    const t = setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-focused-view] [data-hl="field:${CSS.escape(selection.field!)}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
    }, 30);
    return () => clearTimeout(t);
  }, [selection.field]);

  if (selection.section === "personal") {
    const info = resume.personalInfo;
    return (
      <div data-focused-view className="flex flex-col gap-4">
        <Crumbs onBack={back} trail={["Personal details"]} />
        <PersonalFields value={info} onChange={(patch) => onChange({ ...resume, personalInfo: { ...info, ...patch } })} photoNote={photoNote} photoMuted={photoMuted} />
      </div>
    );
  }

  const section = resume.sections.find((s) => s.id === selection.section);
  if (!section) return null;
  const setSection = (next: ResumeSection) => onChange({ ...resume, sections: resume.sections.map((s) => (s.id === next.id ? next : s)) });

  if (!selection.item) {
    return (
      <div data-focused-view className="flex flex-col gap-4">
        <Crumbs onBack={back} trail={[section.title || "Untitled section"]} />
        <DndContext>
          <SortableContext items={[section.id]}>
            <SectionCard
              section={section}
              open
              onOpenChange={() => {}}
              onChange={setSection}
              onDeleteItem={(_, itemId) => {
                setSection({ ...section, items: section.items.filter((it) => it.id !== itemId) });
                toast("Entry removed", { action: { label: "Undo", onClick: undo } });
              }}
              onDeleteSection={(id, title) =>
                ws.askConfirm({
                  title: `Delete “${title}”?`,
                  description: "This section and all of its entries will be removed from this resume.",
                  confirmText: "Delete section",
                  destructive: true,
                  onConfirm: () => {
                    onChange({ ...resume, sections: resume.sections.filter((s) => s.id !== id) });
                    back();
                  },
                })
              }
            />
          </SortableContext>
        </DndContext>
      </div>
    );
  }

  const index = section.items.findIndex((it) => it.id === selection.item);
  const item = section.items[index];
  if (!item) return null;
  const name = entryName(section, item, index);
  const patch = (p: Partial<ResumeItem>) => setSection({ ...section, items: section.items.map((it) => (it.id === item.id ? { ...it, ...p } : it)) });
  const others = section.items.filter((it) => it.id !== item.id);

  return (
    <div data-focused-view className="flex flex-col gap-4">
      <Crumbs onBack={back} trail={[section.title || "Untitled section", name]} onSection={() => ws.select({ section: section.id })} />

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          onClick={() => patch({ hidden: !item.hidden || undefined })}
          aria-pressed={!item.hidden}
          className={cn(item.hidden && "border-amber-500/40 text-amber-700 dark:text-amber-400")}
        >
          {item.hidden ? <EyeOff /> : <Eye />} {item.hidden ? "Hidden from the page" : "Shown on the page"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={() => {
            const copy = { ...item, id: newId("item") };
            setSection({ ...section, items: [...section.items.slice(0, index + 1), copy, ...section.items.slice(index + 1)] });
            ws.select({ section: section.id, item: copy.id });
          }}
        >
          <Copy /> Duplicate
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto text-muted-foreground hover:text-destructive"
          onClick={() => {
            setSection({ ...section, items: section.items.filter((it) => it.id !== item.id) });
            ws.select({ section: section.id });
            toast("Entry removed", { action: { label: "Undo", onClick: undo } });
          }}
        >
          <Trash2 /> Delete
        </Button>
      </div>

      <EntryFields section={section} item={item} onChange={patch} />
      <p className="text-xs text-muted-foreground">Click its text on the page again to type into it there.</p>

      {others.length > 0 && (
        <div className="flex flex-col gap-1 border-t pt-4">
          <span className="flex items-center gap-1.5 px-1 text-xs font-medium text-muted-foreground">
            {createElement(sectionIcon(section.type), { className: "size-3.5" })} Also in {section.title || "this section"}
          </span>
          {others.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => ws.select({ section: section.id, item: it.id })}
              className="flex h-9 items-center gap-2 rounded-lg px-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className={cn("min-w-0 flex-1 truncate", it.hidden && "text-muted-foreground")}>{entryName(section, it, section.items.indexOf(it))}</span>
              {it.hidden ? (
                <span className="text-xs text-muted-foreground">Hidden</span>
              ) : (
                (it.startDate || it.endDate) && <span className="text-xs text-muted-foreground tabular-nums">{[it.startDate, it.endDate].filter(Boolean).join(" – ")}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Crumbs({ trail, onBack, onSection }: { trail: string[]; onBack: () => void; onSection?: () => void }) {
  return (
    <nav aria-label="Selection" className="-mt-1 flex min-w-0 items-center gap-1.5 text-sm">
      <Button variant="ghost" size="icon-sm" onClick={onBack} aria-label="All sections" title="All sections (Esc)" className="-ml-1 shrink-0 text-muted-foreground">
        <ArrowLeft />
      </Button>
      {trail.map((t, i) => {
        const last = i === trail.length - 1;
        return (
          <span key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span className="text-muted-foreground/60">/</span>}
            {!last && onSection ? (
              <button type="button" onClick={onSection} className="truncate rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
                {t}
              </button>
            ) : (
              <span className={cn("truncate", last ? "font-semibold" : "text-muted-foreground")}>{t}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
