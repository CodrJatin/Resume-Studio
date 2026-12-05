"use client";

import { forwardRef, useEffect, useState } from "react";
import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import {
  Award,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  Copy,
  Ellipsis,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  GripVertical,
  Heart,
  HeartHandshake,
  Languages,
  LayoutList,
  Plus,
  Quote,
  Sparkles,
  Trash2,
} from "lucide-react";

import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useWorkspace } from "@/components/workspace/workspace-context";
import { ResumeItem, ResumeSection } from "@/lib/types";
import { blankItem, newId, sectionDef } from "@/lib/resume/sections";
import { cn } from "@/lib/utils";
import { Field, FieldGrid } from "./fields";
import { RichTextarea } from "./rich-textarea";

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

export const sectionIcon = (type: ResumeSection["type"]) => SECTION_ICONS[type] ?? LayoutList;

const DATE_SUGGESTIONS = ["Present"];
const LEVELS = ["Native", "Fluent", "Professional", "Conversational", "Basic"];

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

interface ItemHandlers {
  onChange: (patch: Partial<ResumeItem>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function useItemSortable(id: string) {
  const s = useSortable({ id });
  return {
    ...s,
    style: { transform: CSS.Translate.toString(s.transform), transition: s.transition } as React.CSSProperties,
  };
}

function Grip({ label, ...props }: { label: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className="grid h-7 w-5 shrink-0 cursor-grab touch-none place-items-center rounded text-muted-foreground/40 hover:bg-muted hover:text-muted-foreground active:cursor-grabbing"
    >
      <GripVertical className="size-3.5" />
    </button>
  );
}

function VisibilityToggle({ hidden, onToggle, name }: { hidden?: boolean; onToggle: () => void; name: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={onToggle}
      aria-pressed={!hidden}
      aria-label={hidden ? `Show ${name} on the page` : `Hide ${name} from the page`}
      title={hidden ? "Hidden from the page" : "Shown on the page"}
      className={cn("text-muted-foreground", hidden && "text-amber-600 dark:text-amber-400")}
    >
      {hidden ? <EyeOff /> : <Eye />}
    </Button>
  );
}

function ItemMenu({ name, onDuplicate, onDelete }: { name: string; onDuplicate: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`More actions for ${name}`} className="text-muted-foreground">
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onSelect={onDuplicate}>
          <Copy /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The fields of one entry, shared by the section card and the page selection view. */
export function EntryFields({ section, item, onChange, className }: { section: ResumeSection; item: ResumeItem; onChange: (patch: Partial<ResumeItem>) => void; className?: string }) {
  const def = sectionDef(section.type);
  const f = def.fields;
  const ph = def.placeholder ?? {};
  const isTags = def.kind === "tags";
  if (def.kind === "pairs")
    return (
      <FieldGrid className={className}>
        <Field label={f.title} placeholder={ph.title} value={item.title ?? ""} onChange={(v) => onChange({ title: v })} />
        {f.subtitle && <Field label={f.subtitle} placeholder={ph.subtitle} suggestions={LEVELS} value={item.subtitle ?? ""} onChange={(v) => onChange({ subtitle: v })} />}
      </FieldGrid>
    );
  return (
    <FieldGrid className={className}>
      {isTags ? (
        <>
          <Field wide label={f.title} hint="optional" placeholder={ph.title} value={item.title ?? ""} onChange={(v) => onChange({ title: v })} />
          <Field wide multiline rows={3} label={f.description ?? "Items"} hint="comma separated" placeholder={ph.description} value={item.description ?? ""} onChange={(v) => onChange({ description: v })} />
        </>
      ) : (
        <>
          <Field label={f.title} placeholder={ph.title} value={item.title ?? ""} onChange={(v) => onChange({ title: v })} />
          {f.subtitle && <Field label={f.subtitle} placeholder={ph.subtitle} value={item.subtitle ?? ""} onChange={(v) => onChange({ subtitle: v })} />}
          {f.dates && (
            <>
              <Field label="Start" placeholder="May 2023" value={item.startDate ?? ""} onChange={(v) => onChange({ startDate: v })} />
              <Field label="End" placeholder="Present" suggestions={DATE_SUGGESTIONS} value={item.endDate ?? ""} onChange={(v) => onChange({ endDate: v })} />
            </>
          )}
          {f.location && <Field wide={!f.url} label={f.location} placeholder={ph.location} value={item.location ?? ""} onChange={(v) => onChange({ location: v })} />}
          {f.url && <Field wide={!f.location} label="Link" placeholder="github.com/you/project" value={item.url ?? ""} onChange={(v) => onChange({ url: v })} />}
          {f.description && (
            <RichTextarea label={f.description} hint="one bullet per line" rows={4} value={item.description ?? ""} onChange={(v) => onChange({ description: v })} />
          )}
        </>
      )}
    </FieldGrid>
  );
}

function EntryEditor({ section, item, index, open, onToggle, onChange, onDuplicate, onDelete }: { section: ResumeSection; item: ResumeItem; index: number; open: boolean; onToggle: () => void } & ItemHandlers) {
  const def = sectionDef(section.type);
  const isTags = def.kind === "tags";
  const preview = (item.description ?? "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 3).join(", ");
  const heading = item.title?.trim() || (isTags ? preview || `Group ${index + 1}` : `Entry ${index + 1}`);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, style, isDragging } = useItemSortable(item.id);

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-hl={`item:${item.id}`}
      className={cn(
        "scroll-mt-4 rounded-lg border transition-[background-color,border-color,box-shadow]",
        open ? "bg-card" : "bg-muted/40 hover:bg-muted/70",
        isDragging && "relative z-10 border-brand shadow-md",
        "data-[flash=true]:border-brand data-[flash=true]:ring-3 data-[flash=true]:ring-brand/20"
      )}
    >
      <div className="flex items-center gap-0.5 py-1 pr-1 pl-0.5">
        <Grip label={`Reorder ${heading}`} ref={setActivatorNodeRef} {...attributes} {...listeners} />
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-1.5 rounded py-1.5 pl-1 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50" aria-expanded={open}>
          <span className={cn("truncate font-medium", item.hidden && "text-muted-foreground line-through decoration-muted-foreground/40")}>{heading}</span>
          {item.subtitle && <span className="truncate text-muted-foreground">· {item.subtitle}</span>}
        </button>
        <VisibilityToggle hidden={item.hidden} name={heading} onToggle={() => onChange({ hidden: !item.hidden || undefined })} />
        <ItemMenu name={heading} onDuplicate={onDuplicate} onDelete={onDelete} />
      </div>
      {open && <EntryFields section={section} item={item} onChange={onChange} className="px-3 pb-3.5" />}
    </div>
  );
}

/** A language and its level, on one line. */
function PairRow({ section, item, onChange, onDuplicate, onDelete }: { section: ResumeSection; item: ResumeItem } & ItemHandlers) {
  const def = sectionDef(section.type);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, style, isDragging } = useItemSortable(item.id);
  const name = item.title || def.fields.title;
  return (
    <div ref={setNodeRef} style={style} data-hl={`item:${item.id}`} className={cn("flex items-center gap-1 rounded-lg", isDragging && "relative z-10 bg-card shadow-md")}>
      <Grip label={`Reorder ${name}`} ref={setActivatorNodeRef} {...attributes} {...listeners} />
      <Input aria-label={def.fields.title} placeholder={def.placeholder?.title} value={item.title ?? ""} onChange={(e) => onChange({ title: e.target.value })} className={cn("flex-1", item.hidden && "text-muted-foreground line-through")} />
      <Input
        aria-label={def.fields.subtitle}
        placeholder={def.placeholder?.subtitle}
        list={`levels-${section.id}`}
        value={item.subtitle ?? ""}
        onChange={(e) => onChange({ subtitle: e.target.value })}
        className="w-[38%]"
      />
      <VisibilityToggle hidden={item.hidden} name={name} onToggle={() => onChange({ hidden: !item.hidden || undefined })} />
      <ItemMenu name={name} onDuplicate={onDuplicate} onDelete={onDelete} />
    </div>
  );
}

/* ─── Sortable section card ──────────────────────────────────────────────── */

export interface SectionCardProps {
  section: ResumeSection;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (next: ResumeSection) => void;
  onDeleteItem: (sectionId: string, itemId: string) => void;
  onDeleteSection: (sectionId: string, title: string) => void;
}

export function SectionCard({ section, open, onOpenChange, onChange, onDeleteItem, onDeleteSection }: SectionCardProps) {
  const def = sectionDef(section.type);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });
  const [openEntries, setOpenEntries] = useState<Record<string, boolean>>(() => (section.items[0] ? { [section.items[0].id]: true } : {}));
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Open the entry that was clicked on the page
  const { jump } = useWorkspace();
  useEffect(() => {
    const id = jump?.target?.startsWith("item:") ? jump.target.slice(5) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- responding to an external jump request
    if (id && section.items.some((it) => it.id === id)) setOpenEntries((p) => ({ ...p, [id]: true }));
  }, [jump, section.items]);

  const setItems = (items: ResumeItem[]) => onChange({ ...section, items });
  const patchItem = (id: string, patch: Partial<ResumeItem>) => setItems(section.items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const duplicate = (id: string) => {
    const i = section.items.findIndex((it) => it.id === id);
    const copy = { ...section.items[i], id: newId("item") };
    setItems([...section.items.slice(0, i + 1), copy, ...section.items.slice(i + 1)]);
    setOpenEntries((p) => ({ ...p, [copy.id]: true }));
  };
  const add = () => {
    const item = blankItem(section.type);
    setItems([...section.items, item]);
    setOpenEntries((p) => ({ ...p, [item.id]: true }));
  };
  const onItemDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = section.items.findIndex((it) => it.id === active.id);
    const to = section.items.findIndex((it) => it.id === over.id);
    setItems(arrayMove(section.items, from, to));
  };

  const shown = section.items.filter((it) => !it.hidden).length;
  const hidden = section.items.length - shown;
  const noun = def.kind === "tags" ? "group" : def.kind === "pairs" ? def.fields.title.toLowerCase() : "entry";
  const plural = (n: number) => (noun === "entry" ? (n === 1 ? "entry" : "entries") : n === 1 ? noun : `${noun}s`);
  const meta = [`${shown} ${plural(shown)}`, hidden ? `${hidden} hidden` : "", section.enabled ? "" : "section hidden"].filter(Boolean).join(" · ");
  const addLabel = def.kind === "tags" ? "Add group" : def.kind === "pairs" ? `Add ${def.fields.title.toLowerCase()}` : "Add entry";

  return (
    <CardShell
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      dragging={isDragging}
      sectionId={section.id}
      icon={sectionIcon(section.type)}
      title={section.title || "Untitled section"}
      meta={meta}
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
          onCheckedChange={(v) => onChange({ ...section, enabled: v })}
          aria-label={section.enabled ? `Hide ${section.title} on the page` : `Show ${section.title} on the page`}
          title={section.enabled ? "Shown on the page" : "Hidden on the page"}
        />
      }
    >
      <div className="flex flex-col gap-3">
        <Field label="Section heading" value={section.title} onChange={(v) => onChange({ ...section, title: v })} />

        <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis, restrictToParentElement]} onDragEnd={onItemDragEnd}>
          <SortableContext items={section.items.map((it) => it.id)} strategy={verticalListSortingStrategy}>
            <div className={cn("flex flex-col", def.kind === "pairs" ? "gap-1.5" : "gap-2")}>
              {section.items.map((item, i) => {
                const handlers: ItemHandlers = {
                  onChange: (patch) => patchItem(item.id, patch),
                  onDuplicate: () => duplicate(item.id),
                  onDelete: () => onDeleteItem(section.id, item.id),
                };
                return def.kind === "pairs" ? (
                  <PairRow key={item.id} section={section} item={item} {...handlers} />
                ) : (
                  <EntryEditor
                    key={item.id}
                    section={section}
                    item={item}
                    index={i}
                    open={!!openEntries[item.id]}
                    onToggle={() => setOpenEntries((p) => ({ ...p, [item.id]: !p[item.id] }))}
                    {...handlers}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
        {def.kind === "pairs" && (
          <datalist id={`levels-${section.id}`}>
            {LEVELS.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        )}
        {section.items.length === 0 && <p className="text-sm text-muted-foreground">Nothing here yet. Add one to show this section on the page.</p>}

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={add}>
            <Plus /> {addLabel}
          </Button>
          <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground hover:text-destructive" onClick={() => onDeleteSection(section.id, section.title)}>
            <Trash2 /> Delete section
          </Button>
        </div>
      </div>
    </CardShell>
  );
}
