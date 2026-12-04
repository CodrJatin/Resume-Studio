"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ADDABLE_SECTIONS, sectionDef } from "@/lib/resume/sections";
import type { SectionType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { sectionIcon } from "./section-card";

const HINTS: Partial<Record<SectionType, string>> = {
  experience: "Jobs and internships",
  education: "Degrees and schools",
  projects: "Things you built",
  skills: "Grouped lists of skills",
  certifications: "Licences and courses",
  languages: "Languages and level",
  awards: "Prizes and honours",
  publications: "Papers, talks, articles",
  volunteering: "Unpaid roles",
  interests: "Hobbies, briefly",
  references: "People who vouch for you",
};

interface AddSectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existing: SectionType[];
  onAdd: (type: SectionType, title?: string) => void;
}

export function AddSectionDialog({ open, onOpenChange, existing, onAdd }: AddSectionDialogProps) {
  const [title, setTitle] = useState("");
  const [layout, setLayout] = useState<"custom" | "skills">("custom");

  const add = (type: SectionType, t?: string) => {
    onAdd(type, t);
    setTitle("");
    setLayout("custom");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add a section</DialogTitle>
          <DialogDescription>Pick a ready-made section, or name your own.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {ADDABLE_SECTIONS.filter((t) => t !== "custom").map((type) => {
            const Icon = sectionIcon(type);
            const has = existing.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => add(type)}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border p-2.5 text-left outline-none transition-colors hover:border-foreground/20 hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
                )}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-muted text-foreground">
                  <Icon className="size-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[13px] font-medium">
                    {sectionDef(type).label}
                    {has && <Check className="size-3.5 text-muted-foreground" aria-label="already in this resume" />}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{HINTS[type]}</span>
                </span>
              </button>
            );
          })}
        </div>

        <form
          className="flex flex-col gap-4 border-t pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) add(layout, title.trim());
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-section-title">Your own section</Label>
            <div className="flex flex-wrap gap-2">
              <Input id="new-section-title" placeholder="e.g. Hackathons" value={title} onChange={(e) => setTitle(e.target.value)} className="min-w-40 flex-1" />
              <ToggleGroup type="single" variant="outline" value={layout} onValueChange={(v) => v && setLayout(v as typeof layout)} aria-label="Section layout">
                <ToggleGroupItem value="custom" className="px-3 text-xs" title="Title, organisation, dates and bullets">
                  Entries
                </ToggleGroupItem>
                <ToggleGroupItem value="skills" className="px-3 text-xs" title="Comma-separated lists">
                  Tags
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              <Plus /> Add section
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
