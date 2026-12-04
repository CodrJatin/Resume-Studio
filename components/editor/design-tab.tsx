"use client";

import { useEffect, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, Check, Pipette } from "lucide-react";

import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Input } from "@/components/ui/input";
import { TemplateThumb } from "@/components/workspace/template-thumb";
import { ACCENT_COLORS, FONT_OPTIONS, FONT_SIZE_LABELS, TEMPLATE_OPTIONS } from "@/lib/constants";
import { isHex, luminance } from "@/lib/accent";
import { ResumeData } from "@/lib/types";
import { cn } from "@/lib/utils";

const SIZES: ResumeData["fontSize"][] = ["sm", "md", "lg"];
const FONT_PREVIEW: Record<string, string> = {
  "font-sans": "font-sans",
  "font-serif": "font-serif",
  "font-mono": "font-mono",
};

function Block({ title, hint, children, className }: { title: string; hint: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border-b py-5 first:pt-1 last:border-0", className)}>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-0.5 mb-3.5 text-[13px] text-muted-foreground">{hint}</p>
      {children}
    </section>
  );
}

export function DesignTab({ resume, onChange }: { resume: ResumeData; onChange: (updated: ResumeData) => void }) {
  const set = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => onChange({ ...resume, [key]: value });
  const [hex, setHex] = useState(resume.themeColor);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- keep the draft field in step with outside changes
  useEffect(() => setHex(resume.themeColor), [resume.themeColor]);

  const isPreset = ACCENT_COLORS.some((c) => c.value.toLowerCase() === resume.themeColor.toLowerCase());

  return (
    <div className="flex flex-col">
      <Block title="Template" hint="The page layout. Your content stays the same.">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Template">
          {TEMPLATE_OPTIONS.map((t) => {
            const active = resume.template === t.value;
            const [name, note] = t.label.replace(")", "").split(" (");
            return (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set("template", t.value)}
                className={cn(
                  "group rounded-xl border p-1.5 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active ? "border-brand ring-3 ring-brand/15" : "hover:border-foreground/25"
                )}
              >
                <TemplateThumb template={t.value} color={resume.themeColor} />
                <span className="mt-2 flex items-center justify-between gap-1 px-0.5 pb-0.5">
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium">{name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{note}</span>
                  </span>
                  {active && <Check className="size-4 shrink-0 text-brand" />}
                </span>
              </button>
            );
          })}
        </div>
      </Block>

      <Block title="Accent colour" hint="Headings, rules and links on the page.">
        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_COLORS.map((c) => {
            const active = c.value.toLowerCase() === resume.themeColor.toLowerCase();
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => set("themeColor", c.value)}
                aria-label={c.name}
                aria-pressed={active}
                title={c.name}
                className={cn(
                  "grid size-8 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] transition-transform outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50",
                  active && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                )}
                style={{ backgroundColor: c.value }}
              >
                {active && <Check className={cn("size-3.5", luminance(c.value) > 0.45 ? "text-black" : "text-white")} />}
              </button>
            );
          })}
          <label
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-lg border pr-1 pl-1 focus-within:ring-3 focus-within:ring-ring/50",
              !isPreset && "border-brand"
            )}
          >
            <span className="relative grid size-6 place-items-center overflow-hidden rounded-md" style={{ backgroundColor: resume.themeColor }}>
              <Pipette className={cn("size-3", luminance(resume.themeColor) > 0.45 ? "text-black/70" : "text-white/80")} />
              <input
                type="color"
                value={isHex(resume.themeColor) ? resume.themeColor : "#000000"}
                onChange={(e) => set("themeColor", e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
                aria-label="Pick a custom colour"
              />
            </span>
            <Input
              value={hex}
              onChange={(e) => {
                setHex(e.target.value);
                if (isHex(e.target.value)) set("themeColor", e.target.value.toLowerCase());
              }}
              spellCheck={false}
              aria-label="Hex colour"
              className="h-6 w-20 border-0 bg-transparent! px-1 font-mono text-xs shadow-none focus-visible:ring-0"
            />
          </label>
        </div>
      </Block>

      <Block title="Typeface" hint="Used for every line on the page.">
        <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Typeface">
          {FONT_OPTIONS.map((f) => {
            const active = resume.fontFamily === f.value;
            return (
              <button
                key={f.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set("fontFamily", f.value)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active ? "border-brand ring-3 ring-brand/15" : "hover:border-foreground/25"
                )}
              >
                <span className={cn("block text-2xl leading-tight", FONT_PREVIEW[f.value])}>Aa</span>
                <span className="text-xs text-muted-foreground">{f.name}</span>
              </button>
            );
          })}
        </div>
      </Block>

      <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
        <Block title="Text size" hint="Base size for body text." className="sm:border-b-0">
          <div className="flex items-center gap-3">
            <Slider
              min={0}
              max={2}
              step={1}
              value={[SIZES.indexOf(resume.fontSize)]}
              onValueChange={([v]) => set("fontSize", SIZES[v])}
              aria-label="Text size"
              className="flex-1 [&_[data-slot=slider-range]]:bg-brand [&_[data-slot=slider-thumb]]:border-brand"
            />
            <span className="w-10 text-right font-mono text-xs tabular-nums">{FONT_SIZE_LABELS[resume.fontSize]}</span>
          </div>
        </Block>
        <Block title="Header" hint="Alignment of your name and contacts." className="border-b-0">
          <ToggleGroup
            type="single"
            variant="outline"
            value={resume.headerAlign}
            onValueChange={(v) => v && set("headerAlign", v as ResumeData["headerAlign"])}
            aria-label="Header alignment"
          >
            <ToggleGroupItem value="left" aria-label="Align left" className="px-3">
              <AlignLeft />
            </ToggleGroupItem>
            <ToggleGroupItem value="center" aria-label="Align centre" className="px-3">
              <AlignCenter />
            </ToggleGroupItem>
            <ToggleGroupItem value="right" aria-label="Align right" className="px-3">
              <AlignRight />
            </ToggleGroupItem>
          </ToggleGroup>
          {(resume.template === "modern" || resume.template === "creative" || resume.template === "professional" || resume.template === "compact") && (
            <p className="mt-2 text-xs text-muted-foreground">This template sets its own header layout.</p>
          )}
        </Block>
      </div>
    </div>
  );
}
