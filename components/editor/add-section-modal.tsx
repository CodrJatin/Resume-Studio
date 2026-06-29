"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";

interface AddSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (title: string, type: "experience" | "skills" | "custom") => void;
}

const SECTION_TYPES = [
  { value: "experience", label: "Experience (Work, Projects, Events)" },
  { value: "skills",     label: "Skills list (Tags, Badges)" },
  { value: "custom",     label: "Custom details (Key-Value pairs)" },
] as const;

export function AddSectionModal({ isOpen, onClose, onAdd }: AddSectionModalProps) {
  const [title, setTitle] = useState("");
  const [type, setType]   = useState<"experience" | "skills" | "custom">("experience");

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd(title.trim(), type);
    setTitle("");
    setType("experience");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-popover border border-border p-5 rounded-2xl shadow-xl w-full max-w-sm flex flex-col gap-4 relative">

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div>
          <h3 className="font-bold text-sm text-foreground uppercase tracking-wide">
            Add New Section
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Customise your resume with a new content block.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="form-label">Section Name</label>
          <input
            type="text"
            placeholder="e.g. Personal Projects, Awards"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            autoFocus
            className="focus:ring-1 focus:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="form-label">Layout Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
            className="focus:ring-1 focus:ring-ring"
          >
            {SECTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-1">
          <button onClick={onClose} className="btn-secondary text-xs px-4 py-2">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="btn-primary text-xs px-4 py-2 disabled:opacity-50"
          >
            <span className="flex items-center gap-1.5"><Plus className="h-3.5 w-3.5" /> Create Section</span>
          </button>
        </div>
      </div>
    </div>
  );
}
