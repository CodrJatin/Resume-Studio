"use client";

import { createContext, useContext } from "react";

/**
 * Templates are written once against these primitives. The preview renders
 * them as HTML (pt units, same font files), the download renders them with
 * react-pdf. Keep styles to what both understand: flexbox, padding/margin,
 * borders, colours, font size/weight/style, lineHeight, letterSpacing,
 * textTransform, absolute positioning. Numbers are points.
 */
export type Style = { [key: string]: string | number | string[] | undefined };

/** Marks an element as clickable on the preview (jumps to the editor). */
export interface HL {
  sec?: string;
  item?: string;
  field?: string;
  /** Which part of an entry this text shows ("title", "subtitle", "line:2"), for typing on the page. */
  part?: string;
}

export type IconName = "email" | "phone" | "location" | "linkedin" | "github" | "website" | "link";

export interface Prims {
  /** "html" or "pdf" — for the rare case a template must differ. */
  target: "html" | "pdf";
  /** Page size in points. The preview shows one tall page; the PDF breaks it into pages. */
  Page: (p: { size: { w: number; h: number }; style?: Style; children?: React.ReactNode }) => React.ReactNode;
  /** A flex column by default (set flexDirection: "row" for rows). */
  Box: (p: {
    style?: Style;
    hl?: HL;
    /** Repeat on every PDF page (backgrounds). */
    fixed?: boolean;
    /** Keep in one piece across a page break. */
    keep?: boolean;
    /** Push to the next page unless this much room (pt) follows it. */
    guard?: number;
    /** Sits on an accent-filled area: highlight in white. */
    onDark?: boolean;
    children?: React.ReactNode;
  }) => React.ReactNode;
  /** A block of text. Only Span and Link may go inside. */
  Text: (p: { style?: Style; hl?: HL; guard?: number; children?: React.ReactNode }) => React.ReactNode;
  Span: (p: { style?: Style; children?: React.ReactNode }) => React.ReactNode;
  Link: (p: { href?: string; style?: Style; children?: React.ReactNode }) => React.ReactNode;
  Img: (p: { src: string; style?: Style }) => React.ReactNode;
  Icon: (p: { name: IconName; size: number; color: string; style?: Style }) => React.ReactNode;
}

const PrimsContext = createContext<Prims | null>(null);
export const PrimsProvider = PrimsContext.Provider;

export function usePrims(): Prims {
  const p = useContext(PrimsContext);
  if (!p) throw new Error("usePrims must be used inside a PrimsProvider");
  return p;
}

/* ─── Icons (Lucide shapes, ISC licence) on a 24×24 grid ─────────────────── */
export type Shape =
  | { t: "path"; d: string }
  | { t: "circle"; cx: number; cy: number; r: number }
  | { t: "rect"; x: number; y: number; w: number; h: number; rx?: number };

export const ICONS: Record<IconName, Shape[]> = {
  email: [
    { t: "path", d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" },
    { t: "rect", x: 2, y: 4, w: 20, h: 16, rx: 2 },
  ],
  phone: [
    {
      t: "path",
      d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",
    },
  ],
  location: [
    { t: "path", d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" },
    { t: "circle", cx: 12, cy: 10, r: 3 },
  ],
  linkedin: [
    { t: "path", d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" },
    { t: "rect", x: 2, y: 9, w: 4, h: 12 },
    { t: "circle", cx: 4, cy: 4, r: 2 },
  ],
  github: [
    {
      t: "path",
      d: "M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4",
    },
    { t: "path", d: "M9 18c-4.51 2-5-2-7-2" },
  ],
  website: [
    { t: "circle", cx: 12, cy: 12, r: 10 },
    { t: "path", d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" },
    { t: "path", d: "M2 12h20" },
  ],
  link: [
    { t: "path", d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" },
    { t: "path", d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" },
  ],
};
