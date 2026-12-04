"use client";

import { useEffect, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, Check, Pipette, Shrink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/components/workspace/workspace-context";

import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Input } from "@/components/ui/input";
import { TemplatePreview } from "@/components/workspace/template-thumb";
import { ACCENT_COLORS, FONTS, LIMITS, PAGE_SIZES, TEMPLATES, familyName, templateDef } from "@/lib/resume/design";
import { isHex, luminance } from "@/lib/accent";
import { PageSize, ResumeData } from "@/lib/types";
import { cn } from "@/lib/utils";

function Block({ title, hint, action, children, className }: { title: string; hint?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border-b py-5 first:pt-1 last:border-0", className)}>
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {hint && <p className="mt-0.5 text-[13px] text-muted-foreground">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function SliderRow({
  label,
  value,
  display,
  onChange,
  min,
  max,
  step,
  marks,
}: {
  label: string;
  value: number;
  display: string;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  marks?: [string, string];
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between text-[13px]">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">{display}</span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onChange(Math.round(v * 100) / 100)}
        aria-label={label}
        aria-valuetext={display}
        className="[&_[data-slot=slider-range]]:bg-brand [&_[data-slot=slider-thumb]]:border-brand"
      />
      {marks && (
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>{marks[0]}</span>
          <span>{marks[1]}</span>
        </div>
      )}
    </div>
  );
}

export function DesignTab({ resume, onChange }: { resume: ResumeData; onChange: (updated: ResumeData) => void }) {
  const set = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => onChange({ ...resume, [key]: value });
  const ws = useWorkspace();
  const [hex, setHex] = useState(resume.themeColor);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- keep the draft field in step with outside changes
  useEffect(() => setHex(resume.themeColor), [resume.themeColor]);

  const isPreset = ACCENT_COLORS.some((c) => c.value.toLowerCase() === resume.themeColor.toLowerCase());
  const alignable = templateDef(resume.template).alignable;

  return (
    <div className="@container flex flex-col">
      <Block title="Template" hint="The page layout. Your content stays the same.">
        <div className="grid grid-cols-2 gap-2.5 @md:grid-cols-3 @2xl:grid-cols-4" role="radiogroup" aria-label="Template">
          {TEMPLATES.map((t) => {
            const active = resume.template === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`${t.name} template, ${t.note}`}
                onClick={() => set("template", t.id)}
                className={cn(
                  "group rounded-xl border p-1.5 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active ? "border-brand ring-3 ring-brand/15" : "hover:border-foreground/25"
                )}
              >
                <TemplatePreview resume={resume} template={t.id} className="transition-transform duration-200 group-hover:-translate-y-px" />
                <span className="mt-2 flex items-center justify-between gap-1 px-0.5 pb-0.5">
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium">{t.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{t.note}</span>
                  </span>
                  {active && <Check className="size-4 shrink-0 text-brand" />}
                </span>
              </button>
            );
          })}
        </div>
      </Block>

      <Block title="Accent colour" hint="Headings, rules and highlights on the page.">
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
          <label className={cn("flex h-8 items-center gap-1.5 rounded-lg border pr-1 pl-1 focus-within:ring-3 focus-within:ring-ring/50", !isPreset && "border-brand")}>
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

      <Block title="Typography" hint="The same font files are embedded in your PDF.">
        <div className="grid grid-cols-2 gap-2 @md:grid-cols-4" role="radiogroup" aria-label="Typeface">
          {FONTS.map((f) => {
            const active = resume.fontFamily === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set("fontFamily", f.id)}
                className={cn(
                  "flex flex-col rounded-xl border px-3 py-2 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active ? "border-brand ring-3 ring-brand/15" : "hover:border-foreground/25"
                )}
              >
                <span className="text-[22px] leading-tight" style={{ fontFamily: `"${familyName(f.id)}"` }}>
                  Ag
                </span>
                <span className="truncate text-xs font-medium" style={{ fontFamily: `"${familyName(f.id)}"` }}>
                  {f.name}
                </span>
                <span className="text-[11px] text-muted-foreground">{f.category}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 @md:grid-cols-2">
          <SliderRow label="Text size" value={resume.fontSize} display={`${resume.fontSize} pt`} onChange={(v) => set("fontSize", v)} {...LIMITS.fontSize} />
          <SliderRow label="Line height" value={resume.lineHeight} display={`${resume.lineHeight.toFixed(2)}×`} onChange={(v) => set("lineHeight", v)} {...LIMITS.lineHeight} />
        </div>
      </Block>

      <Block
        title="Layout"
        hint="Page format and how much air sits around your content."
        action={
          <Button variant="outline" size="sm" onClick={ws.fitToPage} disabled={ws.isFitting} className="shrink-0">
            <Shrink /> {ws.isFitting ? "Fitting…" : "Fit to 1 page"}
          </Button>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[13px] font-medium">Paper</span>
            <ToggleGroup type="single" variant="outline" value={resume.pageSize} onValueChange={(v) => v && set("pageSize", v as PageSize)} aria-label="Paper size">
              {(Object.keys(PAGE_SIZES) as PageSize[]).map((k) => (
                <ToggleGroupItem key={k} value={k} className="px-3 text-xs">
                  {PAGE_SIZES[k].label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="grid grid-cols-1 gap-5 @md:grid-cols-2">
            <SliderRow label="Spacing" value={resume.spacing} display={`${Math.round(resume.spacing * 100)}%`} onChange={(v) => set("spacing", v)} marks={["Dense", "Airy"]} {...LIMITS.spacing} />
            <SliderRow label="Margins" value={resume.margin} display={`${Math.round((resume.margin / 72) * 25.4)} mm`} onChange={(v) => set("margin", v)} marks={["Narrow", "Wide"]} {...LIMITS.margin} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-[13px] font-medium">Header alignment</span>
              {!alignable && <span className="text-xs text-muted-foreground">{templateDef(resume.template).name} sets its own header layout.</span>}
            </div>
            <ToggleGroup
              type="single"
              variant="outline"
              value={resume.headerAlign}
              disabled={!alignable}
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
          </div>
        </div>
      </Block>
    </div>
  );
}
