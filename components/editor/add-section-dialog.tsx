"use client";

import { useState } from "react";
import { Award, BriefcaseBusiness, Globe, HeartHandshake, Languages, LayoutList, Plus, Sparkles } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type NewSectionType = "experience" | "skills" | "custom";

const PRESETS: { title: string; type: NewSectionType; icon: React.ComponentType<{ className?: string }> }[] = [
  { title: "Awards", type: "experience", icon: Award },
  { title: "Volunteering", type: "experience", icon: HeartHandshake },
  { title: "Languages", type: "skills", icon: Languages },
  { title: "Publications", type: "experience", icon: Globe },
  { title: "Leadership", type: "experience", icon: BriefcaseBusiness },
  { title: "Interests", type: "skills", icon: Sparkles },
];

const LAYOUTS: { value: NewSectionType; label: string; hint: string }[] = [
  { value: "experience", label: "Entries", hint: "Title, organisation, dates and bullets" },
  { value: "skills", label: "Tags", hint: "A comma-separated list" },
  { value: "custom", label: "Text", hint: "Free-form items" },
];

interface AddSectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (title: string, type: NewSectionType) => void;
}

export function AddSectionDialog({ open, onOpenChange, onAdd }: AddSectionDialogProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<NewSectionType>("experience");

  const submit = (t = title, ty = type) => {
    if (!t.trim()) return;
    onAdd(t.trim(), ty);
    setTitle("");
    setType("experience");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a section</DialogTitle>
          <DialogDescription>Pick a common one, or name your own.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {PRESETS.map((p) => (
            <Button key={p.title} variant="outline" className="h-10 justify-start" onClick={() => submit(p.title, p.type)}>
              <p.icon className="text-muted-foreground" />
              {p.title}
            </Button>
          ))}
        </div>

        <form
          className="flex flex-col gap-4 border-t pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-section-title">Custom section name</Label>
            <Input id="new-section-title" placeholder="e.g. Hackathons" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Layout</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              value={type}
              onValueChange={(v) => v && setType(v as NewSectionType)}
              className="w-full"
            >
              {LAYOUTS.map((l) => (
                <ToggleGroupItem key={l.value} value={l.value} className="flex-1" title={l.hint}>
                  {l.value === "custom" ? <LayoutList /> : null}
                  {l.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <p className="text-xs text-muted-foreground">{LAYOUTS.find((l) => l.value === type)?.hint}</p>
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
