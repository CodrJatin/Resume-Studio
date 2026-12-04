"use client";

import { Check, ImageIcon } from "lucide-react";

import { TemplatePreview } from "@/components/workspace/template-thumb";
import { TEMPLATES } from "@/lib/resume/design";
import type { ResumeData } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Every layout, drawn live with this resume's own content. */
export function TemplatesTab({ resume, onChange }: { resume: ResumeData; onChange: (updated: ResumeData) => void }) {
  return (
    <div className="@container flex flex-col gap-4">
      <p className="text-[13px] text-muted-foreground">Pick a layout. Your content, colour and type settings carry over.</p>
      <div className="grid grid-cols-2 gap-3 @xl:grid-cols-3" role="radiogroup" aria-label="Template">
        {TEMPLATES.map((t) => {
          const active = resume.template === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${t.name} template, ${t.note}${t.photo ? ", shows a photo" : ""}`}
              onClick={() => onChange({ ...resume, template: t.id })}
              className={cn(
                "group flex flex-col rounded-xl border bg-card p-2 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active ? "border-brand ring-3 ring-brand/15" : "hover:border-foreground/25"
              )}
            >
              <TemplatePreview resume={resume} template={t.id} className="transition-transform duration-200 group-hover:-translate-y-px" />
              <span className="mt-2.5 flex items-center gap-2 px-0.5 pb-0.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{t.name}</span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="truncate">{t.note}</span>
                    {t.photo && (
                      <span title="Shows a photo" className="inline-flex shrink-0">
                        <ImageIcon className="size-3" aria-hidden />
                      </span>
                    )}
                  </span>
                </span>
                {active && <Check className="size-4 shrink-0 text-brand" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
