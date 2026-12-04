"use client";

import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import { ResumeHtml } from "@/components/resume/resume-html";
import { LIMITS, PAGE_SIZES, PX_PER_PT } from "@/lib/resume/design";
import type { ResumeData } from "@/lib/types";

/** Gentlest settings first: tighten spacing, then line height, margins, and only then the text size. */
function* candidates(r: ResumeData): Generator<ResumeData> {
  const c = { ...r };
  const floor = { spacing: 0.6, lineHeight: 1.2, margin: 26, fontSize: 8.5 };
  const steps: [keyof typeof floor, number][] = [
    ["spacing", 0.05],
    ["lineHeight", 0.025],
    ["margin", 2],
    ["fontSize", 0.25],
  ];
  for (const [key, step] of steps) {
    while ((c[key] as number) - step >= Math.max(floor[key], LIMITS[key].min) - 1e-9) {
      (c[key] as number) = Math.round(((c[key] as number) - step) * 1000) / 1000;
      yield { ...c };
    }
  }
}

/**
 * Find the least-changed design that fits the content on one page, by rendering
 * candidates off screen and measuring them. Returns null if nothing fits.
 */
export async function fitToOnePage(resume: ResumeData): Promise<ResumeData | null> {
  await document.fonts.ready;
  const page = PAGE_SIZES[resume.pageSize] ?? PAGE_SIZES.a4;
  const limit = page.h * PX_PER_PT + 0.5;

  const host = document.createElement("div");
  host.className = "paper";
  host.setAttribute("aria-hidden", "true");
  Object.assign(host.style, { position: "fixed", left: "-20000px", top: "0", width: `${page.w * PX_PER_PT}px`, visibility: "hidden", pointerEvents: "none" });
  document.body.appendChild(host);
  const root = createRoot(host);

  const measure = (r: ResumeData) => {
    flushSync(() => root.render(<ResumeHtml data={r} />));
    const sheet = host.firstElementChild as HTMLElement | null;
    // The page has a min-height of one page: measure what the content needs.
    if (!sheet) return Infinity;
    const prev = sheet.style.minHeight;
    sheet.style.minHeight = "0";
    const h = sheet.scrollHeight;
    sheet.style.minHeight = prev;
    return h;
  };

  try {
    if (measure(resume) <= limit) return resume;
    for (const c of candidates(resume)) {
      if (measure(c) <= limit) return c;
    }
    return null;
  } finally {
    root.unmount();
    host.remove();
  }
}
