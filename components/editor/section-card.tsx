"use client";

import { forwardRef, useEffect, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Award,
  BadgeCheck,
  BriefcaseBusiness,
  ChevronDown,
  FolderGit2,
  GraduationCap,
  GripVertical,
  BookOpen,
  Heart,
  HeartHandshake,
  Languages,
  LayoutList,
  Quote,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/components/workspace/workspace-context";
import { ResumeItem, ResumeSection } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Field, FieldGrid } from "./fields";

export const SECTION_ICONS: Record<ResumeSection["type"], React.ComponentType<{ className?: string }>> = {
  experience: BriefcaseBusiness,
  education: GraduationCap,
  skills: Sparkles,
  projects: FolderGit2,
  certifications: BadgeCheck,
  languages: Languages,
  awards: Award,
  publications: BookOpen,
  volunteering: HeartHandshake,
  interests: Heart,
  references: Quote,
  custom: LayoutList,
};

export function sectionIcon(type: ResumeSection["type"], id?: string) {
  if (id?.startsWith("custom") && type === "experience") return Award;
  return SECTION_ICONS[type] ?? LayoutList;
}

/* ─── Shared card chrome ─────────────────────────────────────────────────── */

interface CardShellProps {
  sectionId: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  meta: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  muted?: boolean;
  dragHandle?: React.ReactNode;
  trailing?: React.ReactNode;
  style?: React.CSSProperties;
  dragging?: boolean;
  children: React.ReactNode;
}

export const CardShell = forwardRef<HTMLDivElement, CardShellProps>(function CardShell(
  { sectionId, icon: Icon, title, meta, open, onOpenChange, muted, dragHandle, trailing, style, dragging, children },
  ref
) {
  return (
    <Collapsible open={open} onOpenChange={onOpenChange} asChild>
      <div
        ref={ref}
        style={style}
        data-editor-sec={sectionId}
        data-hl={`sec:${sectionId}`}
        className={cn(
          "group/card scroll-mt-4 rounded-xl border bg-card transition-[box-shadow,border-color] duration-200",
          "hover:border-foreground/15 data-[state=open]:shadow-xs",
          "data-[flash=true]:border-brand data-[flash=true]:ring-3 data-[flash=true]:ring-brand/20",
          dragging && "relative z-10 border-brand shadow-lg ring-3 ring-brand/15"
        )}
      >
        <div className="flex items-center gap-2 py-2.5 pr-2.5 pl-1.5">
          {dragHandle ?? <span className="w-6" />}
          <button
            type="button"
            onClick={() => onOpenChange(!open)}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-expanded={open}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
              <Icon className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn("block truncate leading-tight font-semibold", muted && "text-muted-foreground")}>{title}</span>
              <span className="block truncate text-xs text-muted-foreground">{meta}</span>
            </span>
          </button>
          {trailing}
          <button
            type="button"
            onClick={() => onOpenChange(!open)}
            aria-label={open ? "Collapse" : "Expand"}
            className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} />
          </button>
        </div>
        <CollapsibleContent className="border-t px-3.5 pt-3.5 pb-4">{children}</CollapsibleContent>
      </div>
    </Collapsible>
  );
});

/* ─── One entry inside a section ─────────────────────────────────────────── */

function labelsFor(type: ResumeSection["type"]) {
  return {
    title: type === "education" ? "Degree / field" : type === "projects" ? "Project name" : type === "certifications" ? "Certification" : "Role / title",
    subtitle: type === "education" ? "School" : type === "projects" ? "Tech stack" : type === "certifications" ? "Issuer" : "Organization",
    dates: type === "experience" || type === "education" || type === "certifications",
    url: type === "projects" || type === "certifications",
  };
}

function EntryEditor({
  section,
  item,
  index,
  open,
  onToggle,
  onChange,
  onDelete,
}: {
  section: ResumeSection;
  item: ResumeItem;
  index: number;
  open: boolean;
  onToggle: () => void;
  onChange: (field: keyof ResumeItem, value: string) => void;
  onDelete: () => void;
}) {
  const l = labelsFor(section.type);
  const heading = item.title?.trim() || `Entry ${index + 1}`;

  return (
    <div
      data-hl={`item:${item.id}`}
      className={cn(
        "scroll-mt-4 rounded-lg border transition-[background-color,border-color,box-shadow]",
        open ? "bg-card" : "bg-muted/40 hover:bg-muted/70",
        "data-[flash=true]:border-brand data-[flash=true]:ring-3 data-[flash=true]:ring-brand/20"
      )}
    >
      <div className="flex items-center gap-1 py-1 pr-1 pl-3">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left text-sm" aria-expanded={open}>
          <span className="truncate font-medium">{heading}</span>
          {item.subtitle && <span className="truncate text-muted-foreground">· {item.subtitle}</span>}
        </button>
        <Button variant="ghost" size="icon-sm" onClick={onDelete} aria-label="Remove entry" className="text-muted-foreground hover:text-destructive">
          <Trash2 />
        </Button>
      </div>
      {open && (
        <FieldGrid className="px-3 pb-3.5">
          <Field label={l.title} value={item.title ?? ""} onChange={(v) => onChange("title", v)} />
          <Field label={l.subtitle} value={item.subtitle ?? ""} onChange={(v) => onChange("subtitle", v)} />
          {l.dates && (
            <>
              <Field label="Start" placeholder="May 2025" value={item.startDate ?? ""} onChange={(v) => onChange("startDate", v)} />
              <Field label="End" placeholder="Present" value={item.endDate ?? ""} onChange={(v) => onChange("endDate", v)} />
            </>
          )}
          {l.url && <Field wide label="Link" placeholder="github.com/you/project" value={item.url ?? ""} onChange={(v) => onChange("url", v)} />}
          <Field wide label="Location or extra info" placeholder="City, Remote, GPA…" value={item.location ?? ""} onChange={(v) => onChange("location", v)} />
          <Field wide multiline label="Details" hint="one bullet per line" value={item.description ?? ""} onChange={(v) => onChange("description", v)} />
        </FieldGrid>
      )}
    </div>
  );
}

/* ─── Sortable section card ──────────────────────────────────────────────── */

export interface SectionCardProps {
  section: ResumeSection;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMetaChange: (sectionId: string, field: "title" | "enabled", value: string | boolean) => void;
  onItemChange: (sectionId: string, itemId: string, field: keyof ResumeItem, value: string) => void;
  onAddItem: (sectionId: string, type: ResumeSection["type"]) => string;
  onDeleteItem: (sectionId: string, itemId: string) => void;
  onDeleteSection: (sectionId: string, title: string) => void;
}

export function SectionCard({
  section,
  open,
  onOpenChange,
  onMetaChange,
  onItemChange,
  onAddItem,
  onDeleteItem,
  onDeleteSection,
}: SectionCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });
  const [openEntries, setOpenEntries] = useState<Record<string, boolean>>(() =>
    section.items[0] ? { [section.items[0].id]: true } : {}
  );

  // Open the entry that was clicked on the page
  const { jump } = useWorkspace();
  useEffect(() => {
    const id = jump?.target?.startsWith("item:") ? jump.target.slice(5) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- responding to an external jump request
    if (id && section.items.some((it) => it.id === id)) setOpenEntries((p) => ({ ...p, [id]: true }));
  }, [jump, section.items]);

  const isSkills = section.type === "skills";
  const count = section.items.length;
  const meta = isSkills
    ? `${(section.items[0]?.description ?? "").split(",").filter((s) => s.trim()).length} skills`
    : `${count} ${count === 1 ? "entry" : "entries"}`;

  return (
    <CardShell
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      dragging={isDragging}
      sectionId={section.id}
      icon={sectionIcon(section.type, section.id)}
      title={section.title || "Untitled section"}
      meta={section.enabled ? meta : `${meta} · hidden on page`}
      muted={!section.enabled}
      open={open}
      onOpenChange={onOpenChange}
      dragHandle={
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${section.title}`}
          className="grid h-8 w-6 cursor-grab touch-none place-items-center rounded-md text-muted-foreground/50 group-hover/card:text-muted-foreground hover:bg-muted active:cursor-grabbing"
        >
          <GripVertical className="size-4" />
        </button>
      }
      trailing={
        <Switch
          checked={section.enabled}
          onCheckedChange={(v) => onMetaChange(section.id, "enabled", v)}
          aria-label={section.enabled ? `Hide ${section.title} on the page` : `Show ${section.title} on the page`}
          title={section.enabled ? "Shown on the page" : "Hidden on the page"}
        />
      }
    >
      <div className="flex flex-col gap-3">
        <Field label="Section heading" value={section.title} onChange={(v) => onMetaChange(section.id, "title", v)} />

        {isSkills ? (
          <Field
            multiline
            rows={3}
            label="Skills"
            hint="comma separated"
            placeholder="React, TypeScript, Node.js…"
            value={section.items[0]?.description ?? ""}
            onChange={(v) => onItemChange(section.id, section.items[0]?.id ?? "skills-item", "description", v)}
          />
        ) : (
          <>
            {section.items.map((item, i) => (
              <EntryEditor
                key={item.id}
                section={section}
                item={item}
                index={i}
                open={!!openEntries[item.id]}
                onToggle={() => setOpenEntries((p) => ({ ...p, [item.id]: !p[item.id] }))}
                onChange={(field, value) => onItemChange(section.id, item.id, field, value)}
                onDelete={() => onDeleteItem(section.id, item.id)}
              />
            ))}
            {count === 0 && <p className="text-sm text-muted-foreground">No entries yet. Add one to show this section on the page.</p>}
          </>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {!isSkills && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const id = onAddItem(section.id, section.type);
                setOpenEntries((p) => ({ ...p, [id]: true }));
              }}
            >
              <Plus /> Add entry
            </Button>
          )}
          {section.id.startsWith("custom") && (
            <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground hover:text-destructive" onClick={() => onDeleteSection(section.id, section.title)}>
              <Trash2 /> Delete section
            </Button>
          )}
        </div>
      </div>
    </CardShell>
  );
}
