"use client";

import { useEffect, useState } from "react";
import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { IdCard, LayoutList } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { ResumeData, ResumeSection } from "@/lib/types";
import { CardShell, SectionCard } from "./section-card";
import { PersonalFields } from "./personal-fields";
import { FocusedView } from "./focused-view";
import { TEMPLATES, templateDef } from "@/lib/resume/design";

interface ContentTabProps {
  resume: ResumeData;
  onChange: (updated: ResumeData) => void;
}

export function ContentTab({ resume, onChange }: ContentTabProps) {
  const ws = useWorkspace();
  const { undo } = useResumeStore();
  const [open, setOpen] = useState<Record<string, boolean>>({ personal: true });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Something was clicked on the page: open its card and bring the exact entry or field into view.
  useEffect(() => {
    if (!ws.jump) return;
    const { section, target } = ws.jump;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- responding to an external jump request
    setOpen((p) => ({ ...p, [section]: true }));
    const t = setTimeout(() => {
      const el =
        (target && document.querySelector<HTMLElement>(`[data-hl="${CSS.escape(target)}"]`)) ||
        document.querySelector<HTMLElement>(`[data-editor-sec="${CSS.escape(section)}"]`);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: target ? "center" : "start" });
      if (target?.startsWith("field:")) el.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
      else {
        el.dataset.flash = "true";
        setTimeout(() => delete el.dataset.flash, 1100);
      }
    }, 60);
    return () => clearTimeout(t);
  }, [ws.jump]);

  // Light up whatever is under the pointer (or focused) on the page: the most specific element wins.
  const trackHighlight = (e: React.SyntheticEvent) => {
    const key = (e.target as HTMLElement).closest<HTMLElement>("[data-hl]")?.dataset.hl ?? null;
    if (key !== ws.lit) ws.setLit(key);
  };

  const info = resume.personalInfo;
  const tpl = templateDef(resume.template);
  const photoNote = tpl.photo
    ? `Optional. ${tpl.name} shows it in the header.`
    : `${tpl.name} doesn’t show a photo. ${TEMPLATES.filter((t) => t.photo).map((t) => t.name).join(", ")} do.`;
  const setSections = (sections: ResumeSection[]) => onChange({ ...resume, sections });
  const setSection = (next: ResumeSection) => setSections(resume.sections.map((s) => (s.id === next.id ? next : s)));

  const onDeleteItem = (sectionId: string, itemId: string) => {
    setSections(resume.sections.map((s) => (s.id === sectionId ? { ...s, items: s.items.filter((it) => it.id !== itemId) } : s)));
    toast("Entry removed", { action: { label: "Undo", onClick: undo } });
  };

  const onDeleteSection = (sectionId: string, title: string) =>
    ws.askConfirm({
      title: `Delete “${title}”?`,
      description: "This section and all of its entries will be removed from this resume.",
      confirmText: "Delete section",
      destructive: true,
      onConfirm: () => setSections(resume.sections.filter((s) => s.id !== sectionId)),
    });

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = resume.sections.findIndex((s) => s.id === active.id);
    const to = resume.sections.findIndex((s) => s.id === over.id);
    setSections(arrayMove(resume.sections, from, to));
  };

  if (ws.selection) return <FocusedView resume={resume} selection={ws.selection} onChange={onChange} photoNote={photoNote} photoMuted={!tpl.photo} />;

  return (
    <div
      className="flex flex-col gap-2.5"
      onMouseOver={trackHighlight}
      onFocus={trackHighlight}
      onMouseLeave={() => ws.setLit(null)}
    >
      <CardShell
        sectionId="personal"
        icon={IdCard}
        title="Personal details"
        meta={[info.name, info.headline || info.email].filter(Boolean).join(" · ") || "Name, contact and summary"}
        open={!!open.personal}
        onOpenChange={(v) => setOpen((p) => ({ ...p, personal: v }))}
      >
        <PersonalFields value={info} onChange={(patch) => onChange({ ...resume, personalInfo: { ...info, ...patch } })} photoNote={photoNote} photoMuted={!tpl.photo} />
      </CardShell>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={resume.sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2.5">
            {resume.sections.map((section) => (
              <SectionCard
                key={section.id}
                section={section}
                open={!!open[section.id]}
                onOpenChange={(v) => setOpen((p) => ({ ...p, [section.id]: v }))}
                onChange={setSection}
                onDeleteItem={onDeleteItem}
                onDeleteSection={onDeleteSection}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button
        variant="outline"
        className="h-10 border-dashed text-muted-foreground hover:text-foreground"
        onClick={() => ws.setAddSectionOpen(true)}
      >
        <LayoutList /> Add section
      </Button>
    </div>
  );
}
