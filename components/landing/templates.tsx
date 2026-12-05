"use client";

import { useMemo, useState } from "react";

import { TemplatePreview } from "@/components/workspace/template-thumb";
import { MOCK_RESUME } from "@/lib/mock-data";
import { FONTS, TEMPLATES, templateDef } from "@/lib/resume/design";
import type { ResumeData, TemplateId } from "@/lib/types";

const sampleFor = (template: TemplateId, themeColor = MOCK_RESUME.themeColor): ResumeData => ({
  ...MOCK_RESUME,
  template,
  themeColor,
  fontFamily: templateDef(template).font,
});

/** All nine layouts as a slow-moving strip of pages. Decorative: the picker below is the real thing. */
export function TemplateRibbon() {
  const pages = useMemo(() => TEMPLATES.map((t) => ({ id: t.id, resume: sampleFor(t.id) })), []);
  return (
    <div aria-hidden className="landing-drift flex w-max gap-5">
      {[...pages, ...pages].map((p, i) => (
        <TemplatePreview
          key={`${p.id}-${i}`}
          resume={p.resume}
          template={p.id}
          className="w-[150px] shrink-0 rounded-[4px] shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55)] sm:w-[200px]"
        />
      ))}
    </div>
  );
}

const ACCENTS = [
  { name: "Teal", value: "#0f766e" },
  { name: "Ink", value: "#111827" },
  { name: "Ocean", value: "#0369a1" },
  { name: "Rose", value: "#e11d48" },
  { name: "Amber", value: "#b45309" },
];

/** Pick a layout and an accent; the sample resume reflows on the right. */
export function TemplatePicker() {
  const [template, setTemplate] = useState<TemplateId>("modern");
  const [accent, setAccent] = useState(ACCENTS[0].value);
  const resume = useMemo(() => sampleFor(template, accent), [template, accent]);
  const current = templateDef(template);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-5">
        <ul role="radiogroup" aria-label="Template" className="border-t border-[#dcd9d1]">
          {TEMPLATES.map((t, i) => {
            const on = t.id === template;
            return (
              <li key={t.id} className="border-b border-[#dcd9d1]">
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setTemplate(t.id)}
                  className={
                    "group flex w-full items-baseline gap-4 py-3 text-left outline-none focus-visible:bg-white/70 " +
                    (on ? "text-[#141416]" : "text-[#5b5d63] hover:text-[#141416]")
                  }
                >
                  <span className="w-5 text-[12px] text-[#8a8c91] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className={"font-[rs-garamond,serif] text-[22px] leading-none " + (on ? "italic" : "")}>{t.name}</span>
                  <span className="ml-auto text-[13px] text-[#8a8c91]">{t.note}</span>
                  <span
                    aria-hidden
                    className={"size-2 self-center rounded-full transition-opacity " + (on ? "opacity-100" : "opacity-0")}
                    style={{ background: accent }}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="text-[13px] text-[#5b5d63]">Accent</span>
          <div role="radiogroup" aria-label="Accent colour" className="flex gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                type="button"
                role="radio"
                aria-checked={accent === a.value}
                aria-label={a.name}
                onClick={() => setAccent(a.value)}
                className={
                  "size-7 rounded-full outline-none ring-offset-2 ring-offset-[#f6f5f1] focus-visible:ring-2 focus-visible:ring-[#141416] " +
                  (accent === a.value ? "ring-2 ring-[#141416]" : "")
                }
                style={{ background: a.value }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-[20px] bg-[#e8e5dd] p-4 sm:p-8">
          <TemplatePreview
            resume={resume}
            template={template}
            className="mx-auto max-w-[520px] rounded-[4px] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_24px_48px_-24px_rgb(15_23_42/0.35)]"
          />
        </div>
        <p className="mt-3 text-[13px] text-[#5b5d63]" aria-live="polite">
          {current.name}, set in {fontName(current.font)}. The text didn’t change.
        </p>
      </div>
    </div>
  );
}

function fontName(id: string) {
  return FONTS.find((f) => f.id === id)?.name ?? id;
}
