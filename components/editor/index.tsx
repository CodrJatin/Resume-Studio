"use client";

import React, { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { ResumeData, ResumeItem } from "@/lib/types";
import { MOCK_RESUME } from "@/lib/mock-data";
import { useConfirm } from "@/lib/hooks/use-confirm";
import { ConfirmModal } from "@/components/confirm-modal";
import { pdf } from "@react-pdf/renderer";
import { ResumePDF } from "@/components/pdf/resume-pdf";
import { useAuth } from "@/lib/hooks/use-auth";

import { EditorToolbar } from "./toolbar";
import { PersonalPanel } from "./personal-panel";
import { SectionItem } from "./section-item";
import { PreviewPanel } from "./preview-panel";
import { AddSectionModal } from "./add-section-modal";

// ─── Helpers ────────────────────────────────────────────────────────────────

function nowDate() {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ─── Component ──────────────────────────────────────────────────────────────

export function EditorPage() {
  const { activeResume: resume, updateActiveResume: updateResume, syncStatus } = useAuth();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    personal: true,
  });
  const [zoom, setZoom]           = useState(1.0);
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [isDownloading, setIsDownloading]   = useState(false);

  const { confirmConfig, triggerConfirm, closeConfirm } = useConfirm();

  // DND Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (!resume) return null;

  // ── Section helpers ───────────────────────────────────────────────────────
  const toggleExpand = (id: string) =>
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));

  const handlePersonalInfoChange = (field: keyof ResumeData["personalInfo"], value: string) =>
    updateResume({
      ...resume,
      personalInfo: { ...resume.personalInfo, [field]: value },
      updatedAt: nowDate(),
    });

  const handleSectionMetaChange = (sectionId: string, field: "title" | "enabled", value: unknown) =>
    updateResume({
      ...resume,
      sections: resume.sections.map((s) => (s.id === sectionId ? { ...s, [field]: value } : s)),
      updatedAt: nowDate(),
    });

  const handleItemChange = (
    sectionId: string,
    itemId: string,
    field: keyof ResumeItem,
    value: string
  ) =>
    updateResume({
      ...resume,
      sections: resume.sections.map((s) =>
        s.id !== sectionId
          ? s
          : { ...s, items: s.items.map((it) => (it.id === itemId ? { ...it, [field]: value } : it)) }
      ),
      updatedAt: nowDate(),
    });

  const addItem = (sectionId: string, sectionType: string) => {
    const newItem: ResumeItem = {
      id: `item-${Date.now()}`,
      title: "",
      subtitle: "",
      description: "",
      ...(sectionType === "experience" || sectionType === "education" || sectionType === "certifications"
        ? { startDate: "", endDate: "" }
        : {}),
    };
    updateResume({
      ...resume,
      sections: resume.sections.map((s) =>
        s.id === sectionId ? { ...s, items: [...s.items, newItem] } : s
      ),
      updatedAt: nowDate(),
    });
  };

  const deleteItem = (sectionId: string, itemId: string) => {
    updateResume({
      ...resume,
      sections: resume.sections.map((s) =>
        s.id === sectionId ? { ...s, items: s.items.filter((it) => it.id !== itemId) } : s
      ),
      updatedAt: nowDate(),
    });
    toast.info("Entry removed");
  };

  const deleteSection = (sectionId: string, sectionTitle: string) => {
    triggerConfirm({
      title: "Delete Section",
      description: `Permanently delete the "${sectionTitle}" section? This cannot be undone.`,
      confirmText: "Delete",
      variant: "danger",
      onConfirm: () => {
        updateResume({
          ...resume,
          sections: resume.sections.filter((s) => s.id !== sectionId),
          updatedAt: nowDate(),
        });
        toast.info(`Deleted "${sectionTitle}" section`);
      },
    });
  };

  const addCustomSection = (title: string, type: "experience" | "skills" | "custom") => {
    const sectionId = `custom-${Date.now()}`;
    const newSection = {
      id: sectionId,
      type,
      title,
      enabled: true,
      items: [{ id: `item-${Date.now()}`, title: "", description: "" }],
    };
    updateResume({
      ...resume,
      sections: [...resume.sections, newSection],
      updatedAt: nowDate(),
    });
    setExpandedSections((prev) => ({ ...prev, [sectionId]: true }));
    toast.success(`Created "${title}" section`);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = resume.sections.findIndex((s) => s.id === active.id);
    const newIdx = resume.sections.findIndex((s) => s.id === over.id);
    updateResume({ ...resume, sections: arrayMove(resume.sections, oldIdx, newIdx), updatedAt: nowDate() });
  };

  const handleDownloadPDF = async () => {
    try {
      setIsDownloading(true);
      toast.loading("Generating PDF…", { id: "pdf-gen" });
      const blob = await pdf(<ResumePDF data={resume} />).toBlob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `${resume.title.replace(/[^a-z0-9]/gi, "_")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded!", { id: "pdf-gen" });
    } catch {
      toast.error("PDF generation failed", { id: "pdf-gen" });
    } finally {
      setIsDownloading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      style={{ "--theme-color": resume.themeColor } as React.CSSProperties}
      className="flex flex-col bg-background text-foreground transition-colors duration-300"
    >
      <EditorToolbar
        resume={resume}
        zoom={zoom}
        onZoomChange={setZoom}
        onResumeChange={updateResume}
        onDownloadPDF={handleDownloadPDF}
        isDownloading={isDownloading}
        syncStatus={syncStatus}
      />

      <main className="w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-8 items-start pb-24">

        {/* Left: Inputs */}
        <div className="space-y-4 w-full lg:w-[40%] shrink-0">

          <PersonalPanel
            personalInfo={resume.personalInfo}
            expanded={expandedSections["personal"] ?? true}
            onToggle={() => toggleExpand("personal")}
            onChange={handlePersonalInfoChange}
          />

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={resume.sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-4">
                {resume.sections.map((section) => (
                  <SectionItem
                    key={section.id}
                    section={section}
                    expanded={expandedSections[section.id] ?? false}
                    onToggleExpand={() => toggleExpand(section.id)}
                    onMetaChange={handleSectionMetaChange}
                    onItemChange={handleItemChange}
                    onAddItem={addItem}
                    onDeleteItem={deleteItem}
                    onDeleteSection={deleteSection}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <button
            onClick={() => setAddSectionOpen(true)}
            className="flex items-center justify-center gap-2 w-full p-3 text-xs font-semibold rounded-xl border border-dashed border-border/80 hover:bg-muted text-muted-foreground hover:text-foreground transition-all mt-2"
          >
            <Plus className="h-4 w-4" /> Add Custom / New Section
          </button>
        </div>

        {/* Right: Preview */}
        <PreviewPanel
          resume={resume}
          zoom={zoom}
        />
      </main>

      <AddSectionModal
        isOpen={addSectionOpen}
        onClose={() => setAddSectionOpen(false)}
        onAdd={addCustomSection}
      />

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        description={confirmConfig.description}
        confirmText={confirmConfig.confirmText}
        variant={confirmConfig.variant}
      />
    </div>
  );
}
