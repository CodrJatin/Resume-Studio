"use client";

import { useMemo, useState } from "react";

import { TemplatePreview } from "@/components/workspace/template-thumb";
import { MOCK_RESUME } from "@/lib/mock-data";
import { FONTS, TEMPLATES, templateDef } from "@/lib/resume/design";
import type { ResumeData, TemplateId } from "@/lib/types";

const INK = "#111111";

/** Pick a layout; the sample resume, drawn by the studio's own renderer, reflows beside it. */
export function TemplatePicker() {
  const [template, setTemplate] = useState<TemplateId>("classic");
  const def = templateDef(template);
  const resume = useMemo<ResumeData>(() => ({ ...MOCK_RESUME, template, themeColor: INK, fontFamily: def.font }), [template, def.font]);
  const font = FONTS.find((x) => x.id === def.font)?.name ?? def.font;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <ul role="radiogroup" aria-label="Template" className="border-t border-white/15">
          {TEMPLATES.map((t, i) => {
            const on = t.id === template;
            return (
              <li key={t.id} className="border-b border-white/15">
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setTemplate(t.id)}
                  className={
                    "flex w-full items-baseline gap-5 py-3.5 text-left outline-none transition-colors focus-visible:bg-white/10 " +
                    (on ? "text-white" : "text-white/45 hover:text-white/80")
                  }
                >
                  <span className="w-6 font-mono text-[12px] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[22px] leading-none font-medium tracking-[-0.02em]">{t.name}</span>
                  <span className="ml-auto text-[13px]">{t.note}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-[14px] text-white/55" aria-live="polite">
          {def.name}, set in {font}. Not a word of it changed.
        </p>
      </div>

      <div className="lg:col-span-7">
        <TemplatePreview
          resume={resume}
          template={template}
          className="mx-auto max-w-[560px] rounded-[2px] [mask-image:linear-gradient(to_bottom,#000_72%,transparent)]"
        />
      </div>
    </div>
  );
}
