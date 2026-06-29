"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { ResumeData } from "@/lib/types";

interface PersonalPanelProps {
  personalInfo: ResumeData["personalInfo"];
  expanded: boolean;
  onToggle: () => void;
  onChange: (field: keyof ResumeData["personalInfo"], value: string) => void;
}

const FIELDS: {
  key: keyof ResumeData["personalInfo"];
  label: string;
  type?: string;
  span?: boolean;
  rows?: number;
}[] = [
  { key: "name",     label: "Full Name",              span: true },
  { key: "email",    label: "Email Address",           type: "email" },
  { key: "phone",    label: "Phone Number" },
  { key: "location", label: "Location (City, State)" },
  { key: "linkedin", label: "LinkedIn Profile URL" },
  { key: "website",  label: "Personal Portfolio URL",  span: true },
  { key: "summary",  label: "Professional Summary",    span: true, rows: 3 },
];

export function PersonalPanel({
  personalInfo,
  expanded,
  onToggle,
  onChange,
}: PersonalPanelProps) {
  return (
    <div className="bg-background rounded-xl border border-border p-4 shadow-sm">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between font-bold text-sm tracking-wide text-foreground uppercase"
      >
        <span>Personal Details</span>
        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4 pt-3 border-t border-border/50">
          {FIELDS.map(({ key, label, type = "text", span, rows }) => (
            <div key={key} className={`flex flex-col gap-1 ${span ? "sm:col-span-2" : ""}`}>
              <label className="form-label">{label}</label>
              {rows ? (
                <textarea
                  rows={rows}
                  value={personalInfo[key] ?? ""}
                  onChange={(e) => onChange(key, e.target.value)}
                  className="resize-y focus:ring-1 focus:ring-ring"
                />
              ) : (
                <input
                  type={type}
                  value={personalInfo[key] ?? ""}
                  onChange={(e) => onChange(key, e.target.value)}
                  className="focus:ring-1 focus:ring-ring"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
