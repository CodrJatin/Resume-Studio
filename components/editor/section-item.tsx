"use client";

import { useSortable } from "@dnd-kit/sortable";
import {
  GripVertical,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ResumeSection, ResumeItem } from "@/lib/types";

interface SectionItemProps {
  section: ResumeSection;
  expanded: boolean;
  onToggleExpand: () => void;
  onMetaChange: (sectionId: string, field: "title" | "enabled", value: unknown) => void;
  onItemChange: (sectionId: string, itemId: string, field: keyof ResumeItem, value: string) => void;
  onAddItem: (sectionId: string, sectionType: string) => void;
  onDeleteItem: (sectionId: string, itemId: string) => void;
  onDeleteSection: (sectionId: string, sectionTitle: string) => void;
}

function ItemFields({
  section,
  item,
  index,
  onItemChange,
  onDeleteItem,
}: {
  section: ResumeSection;
  item: ResumeItem;
  index: number;
  onItemChange: SectionItemProps["onItemChange"];
  onDeleteItem: SectionItemProps["onDeleteItem"];
}) {
  const titleLabel =
    section.type === "education" ? "Degree / Field"
    : section.type === "projects" ? "Project Name"
    : "Job Title / Role";

  const subtitleLabel =
    section.type === "education" ? "School / College"
    : section.type === "projects" ? "Tech Stack / Subtitle"
    : "Company Name";

  const showDates =
    section.type === "experience" ||
    section.type === "education" ||
    section.type === "certifications";

  return (
    <div className="p-3 bg-muted/20 border border-border/40 rounded-xl flex flex-col gap-3 relative">
      <div className="absolute top-2.5 right-2">
        <button
          onClick={() => onDeleteItem(section.id, item.id)}
          className="p-1 hover:bg-destructive/15 text-destructive rounded transition-colors"
          title="Remove Entry"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <span className="text-[10px] font-bold text-muted-foreground/60 uppercase">
        Entry #{index + 1}
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
        <div className="flex flex-col gap-1">
          <label className="form-label">{titleLabel}</label>
          <input
            type="text"
            value={item.title ?? ""}
            onChange={(e) => onItemChange(section.id, item.id, "title", e.target.value)}
            className="focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="form-label">{subtitleLabel}</label>
          <input
            type="text"
            value={item.subtitle ?? ""}
            onChange={(e) => onItemChange(section.id, item.id, "subtitle", e.target.value)}
            className="focus:ring-1 focus:ring-ring"
          />
        </div>

        {showDates && (
          <>
            <div className="flex flex-col gap-1">
              <label className="form-label">Start Date</label>
              <input
                type="text"
                placeholder="e.g. May 2025"
                value={item.startDate ?? ""}
                onChange={(e) => onItemChange(section.id, item.id, "startDate", e.target.value)}
                className="focus:ring-1 focus:ring-ring"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="form-label">End Date</label>
              <input
                type="text"
                placeholder="e.g. Present"
                value={item.endDate ?? ""}
                onChange={(e) => onItemChange(section.id, item.id, "endDate", e.target.value)}
                className="focus:ring-1 focus:ring-ring"
              />
            </div>
          </>
        )}

        {section.type === "projects" && (
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="form-label">URL / Link</label>
            <input
              type="text"
              placeholder="github.com/my-project"
              value={item.url ?? ""}
              onChange={(e) => onItemChange(section.id, item.id, "url", e.target.value)}
              className="focus:ring-1 focus:ring-ring"
            />
          </div>
        )}

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="form-label">Location / Extra Info</label>
          <input
            type="text"
            placeholder="e.g. GPA, City, Remote"
            value={item.location ?? ""}
            onChange={(e) => onItemChange(section.id, item.id, "location", e.target.value)}
            className="focus:ring-1 focus:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="form-label">Details / Description (one bullet per line)</label>
          <textarea
            rows={3}
            value={item.description ?? ""}
            onChange={(e) => onItemChange(section.id, item.id, "description", e.target.value)}
            className="resize-y focus:ring-1 focus:ring-ring"
          />
        </div>
      </div>
    </div>
  );
}

export function SectionItem({
  section,
  expanded,
  onToggleExpand,
  onMetaChange,
  onItemChange,
  onAddItem,
  onDeleteItem,
  onDeleteSection,
}: SectionItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        transition,
        opacity: isDragging ? 0.6 : 1,
        zIndex: isDragging ? 10 : 1,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-background rounded-xl border border-border shadow-xs overflow-hidden transition-all duration-200",
        isDragging && "ring-2 ring-ring/30 border-ring shadow-md"
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-2.5 bg-muted/20 border-b border-border/40 select-none">
        <div className="flex items-center gap-2 flex-1">
          <div
            {...attributes}
            {...listeners}
            className="p-1 rounded text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing hover:bg-muted transition-colors shrink-0"
            title="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </div>

          <input
            type="text"
            value={section.title}
            onChange={(e) => onMetaChange(section.id, "title", e.target.value)}
            className="font-bold text-xs bg-transparent border-0 border-b border-transparent hover:border-border/60 focus:border-ring focus:outline-none focus:ring-0 px-1 py-0.5 truncate max-w-[150px] sm:max-w-xs"
          />
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onMetaChange(section.id, "enabled", !section.enabled)}
            className={cn(
              "p-1.5 rounded hover:bg-muted transition-colors",
              section.enabled ? "text-muted-foreground" : "text-destructive opacity-70"
            )}
            title={section.enabled ? "Visible on resume" : "Hidden from resume"}
          >
            {section.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>

          {section.id.startsWith("custom") && (
            <button
              onClick={() => onDeleteSection(section.id, section.title)}
              className="p-1.5 rounded hover:bg-destructive/10 text-destructive transition-colors"
              title="Delete Section"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            onClick={onToggleExpand}
            className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Accordion content */}
      {expanded && (
        <div className="p-4 flex flex-col gap-4 bg-background">
          {section.type === "skills" ? (
            <div className="flex flex-col gap-1">
              <label className="form-label">Skills list (comma-separated)</label>
              <textarea
                rows={3}
                value={section.items[0]?.description ?? ""}
                onChange={(e) =>
                  onItemChange(
                    section.id,
                    section.items[0]?.id ?? "skills-item",
                    "description",
                    e.target.value
                  )
                }
                placeholder="React, Next.js, Node.js, TailwindCSS…"
                className="resize-y focus:ring-1 focus:ring-ring"
              />
            </div>
          ) : (
            <div className="space-y-4">
              {section.items.map((item, index) => (
                <ItemFields
                  key={item.id}
                  section={section}
                  item={item}
                  index={index}
                  onItemChange={onItemChange}
                  onDeleteItem={onDeleteItem}
                />
              ))}
            </div>
          )}

          {section.type !== "skills" && (
            <button
              onClick={() => onAddItem(section.id, section.type)}
              className="btn-secondary flex items-center gap-1 text-[10px] uppercase tracking-wider py-1.5 px-3 rounded self-start mt-1"
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          )}
        </div>
      )}
    </div>
  );
}
