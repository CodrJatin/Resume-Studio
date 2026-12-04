"use client";

import { memo, useEffect, useRef, useState } from "react";

import { ResumeHtml } from "@/components/resume/resume-html";
import { PAGE_SIZES, PX_PER_PT } from "@/lib/resume/design";
import type { ResumeData, TemplateId } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * A live, scaled-down render of the resume in a given template: what you see
 * is exactly what picking it would give you.
 */
export const TemplatePreview = memo(function TemplatePreview({
  resume,
  template,
  className,
}: {
  resume: ResumeData;
  template: TemplateId;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const page = PAGE_SIZES[resume.pageSize] ?? PAGE_SIZES.a4;
  const w = page.w * PX_PER_PT;
  const h = page.h * PX_PER_PT;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  return (
    <div
      ref={box}
      aria-hidden
      inert
      className={cn("relative w-full overflow-hidden rounded-[5px] bg-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]", className)}
      style={{ aspectRatio: `${page.w} / ${page.h * 0.78}` }}
    >
      {scale > 0 && (
        <div className="paper pointer-events-none absolute top-0 left-0 origin-top-left select-none" style={{ width: w, minHeight: h, transform: `scale(${scale})` }}>
          <ResumeHtml data={{ ...resume, template }} />
        </div>
      )}
    </div>
  );
});

/** Tiny page icon used in the sidebar list. */
export function ResumeChip({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-8 w-6 shrink-0 flex-col gap-[2px] overflow-hidden rounded-[3px] bg-white px-[3px] py-1 shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_1px_2px_rgb(0_0_0/0.08)]",
        className
      )}
    >
      <span className="block h-[3px] w-[70%] rounded-full" style={{ backgroundColor: color }} />
      <span className="block h-[2px] rounded-full bg-zinc-300" />
      <span className="block h-[2px] w-4/5 rounded-full bg-zinc-300" />
      <span className="block h-[2px] rounded-full bg-zinc-300" />
      <span className="block h-[2px] w-3/5 rounded-full bg-zinc-300" />
    </span>
  );
}
