import type { FontId, PageSize, ResumeData, TemplateId } from "@/lib/types";

/* ─── Typefaces ──────────────────────────────────────────────────────────────
 * Every face ships in /public/fonts twice, from the same font data: woff2 for
 * the on-screen preview (@font-face) and TTF for the PDF (Font.register; the
 * PDF engine can't subset woff/woff2 reliably). Same outlines, same metrics,
 * so the preview and the PDF match. Each face is split into a "latin" and a
 * "latin-ext" file; the PDF picks the second for any character the first
 * lacks (₹, ł, ő…). scripts/woff-to-ttf.mjs rebuilds a TTF from a .woff.
 */
export interface FontDef {
  id: FontId;
  name: string;
  category: "Sans" | "Serif" | "Mono";
  file: string; // file prefix in /public/fonts
}

export const FONTS: FontDef[] = [
  { id: "inter", name: "Inter", category: "Sans", file: "inter" },
  { id: "source-sans", name: "Source Sans", category: "Sans", file: "source-sans-3" },
  { id: "lato", name: "Lato", category: "Sans", file: "lato" },
  { id: "source-serif", name: "Source Serif", category: "Serif", file: "source-serif-4" },
  { id: "merriweather", name: "Merriweather", category: "Serif", file: "merriweather" },
  { id: "garamond", name: "EB Garamond", category: "Serif", file: "eb-garamond" },
  { id: "plex-mono", name: "IBM Plex Mono", category: "Mono", file: "ibm-plex-mono" },
];

export const fontDef = (id: string) => FONTS.find((f) => f.id === id) ?? FONTS[0];

/** CSS / PDF family names. The "-x" family holds the latin-ext glyphs. */
export const familyName = (id: FontId) => `rs-${id}`;
export const extFamilyName = (id: FontId) => `rs-${id}-x`;

export const FONT_WEIGHTS = [400, 700] as const;
export const FONT_STYLES = ["normal", "italic"] as const;
export const fontFile = (f: FontDef, subset: "latin" | "latin-ext", weight: number, style: string, ext: "woff2" | "ttf" = "woff2") =>
  `/fonts/${f.file}-${subset}-${weight}-${style}.${ext}`;

export const UNICODE_LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
export const UNICODE_LATIN_EXT =
  "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

/* ─── Templates ──────────────────────────────────────────────────────────── */
export interface TemplateDef {
  id: TemplateId;
  name: string;
  note: string;
  /** Default face when the template is first picked on a new resume. */
  font: FontId;
  /** Whether the template follows the header alignment control. */
  alignable: boolean;
  /** Whether a profile photo has a place in the layout. */
  photo: boolean;
}

export const TEMPLATES: TemplateDef[] = [
  { id: "classic", name: "Classic", note: "Academic", font: "source-serif", alignable: true, photo: false },
  { id: "modern", name: "Modern", note: "Sidebar", font: "inter", alignable: false, photo: true },
  { id: "minimal", name: "Minimal", note: "Elegant", font: "inter", alignable: true, photo: false },
  { id: "professional", name: "Professional", note: "Banner", font: "source-sans", alignable: false, photo: true },
  { id: "creative", name: "Creative", note: "Vibrant", font: "lato", alignable: false, photo: true },
  { id: "compact", name: "Compact", note: "Dense", font: "source-sans", alignable: false, photo: false },
  { id: "executive", name: "Executive", note: "Centred serif", font: "garamond", alignable: false, photo: false },
  { id: "timeline", name: "Timeline", note: "Dated rail", font: "inter", alignable: true, photo: true },
  { id: "meridian", name: "Meridian", note: "Two-column, open", font: "inter", alignable: false, photo: false },
];

export const templateDef = (id: string) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[1];

/* ─── Page ───────────────────────────────────────────────────────────────── */
export const PAGE_SIZES: Record<PageSize, { label: string; w: number; h: number; css: string }> = {
  a4: { label: "A4", w: 595.28, h: 841.89, css: "A4" },
  letter: { label: "US Letter", w: 612, h: 792, css: "letter" },
};

/** CSS pixels per PDF point. */
export const PX_PER_PT = 96 / 72;

/** The page in CSS pixels. */
export function pagePx(r: { pageSize: PageSize }) {
  const p = PAGE_SIZES[r.pageSize] ?? PAGE_SIZES.a4;
  return { w: p.w * PX_PER_PT, h: p.h * PX_PER_PT, label: p.label, css: p.css };
}

/* ─── Layout knobs and their ranges ──────────────────────────────────────── */
export const LIMITS = {
  fontSize: { min: 8, max: 12.5, step: 0.5 },
  lineHeight: { min: 1.1, max: 1.7, step: 0.05 },
  spacing: { min: 0.5, max: 1.6, step: 0.05 },
  margin: { min: 20, max: 72, step: 2 },
} as const;

export const DESIGN_DEFAULTS = {
  fontFamily: "inter" as FontId,
  fontSize: 10,
  lineHeight: 1.4,
  spacing: 1,
  margin: 40,
  pageSize: "a4" as PageSize,
};

export const ACCENT_COLORS = [
  { name: "Ink", value: "#111827" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Ocean", value: "#0369a1" },
  { name: "Teal", value: "#0f766e" },
  { name: "Emerald", value: "#059669" },
  { name: "Rose", value: "#e11d48" },
  { name: "Plum", value: "#7c3aed" },
  { name: "Amber", value: "#b45309" },
  { name: "Slate", value: "#475569" },
] as const;

/* ─── Tokens every template reads ─────────────────────────────────────────── */
export interface Tokens {
  font: string[];
  accent: string;
  ink: string;
  body: string;
  muted: string;
  faint: string;
  rule: string;
  size: { name: number; h: number; body: number; small: number; tiny: number };
  lh: number;
  /** Vertical rhythm: s(1) is the base gap between blocks, in points. */
  s: (n: number) => number;
  margin: number;
  page: { w: number; h: number };
  align: "left" | "center" | "right";
}

export function tokens(r: ResumeData): Tokens {
  const b = r.fontSize;
  const page = PAGE_SIZES[r.pageSize] ?? PAGE_SIZES.a4;
  return {
    font: [familyName(r.fontFamily), extFamilyName(r.fontFamily)],
    accent: r.themeColor,
    ink: "#0f172a",
    body: "#334155",
    muted: "#64748b",
    faint: "#94a3b8",
    rule: "#e2e8f0",
    size: { name: b * 2.3, h: b * 1.02, body: b, small: b * 0.9, tiny: b * 0.8 },
    lh: r.lineHeight,
    s: (n: number) => Math.round(n * 6 * r.spacing * 100) / 100,
    margin: r.margin,
    page: { w: page.w, h: page.h },
    align: r.headerAlign,
  };
}

/* ─── Colour helpers usable in both renderers (PDF needs solid 6-digit hex) ── */
export function parseHex(hex: string): [number, number, number] | null {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length === 8) h = h.slice(0, 6);
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

/** Solid colour equal to `top` laid over `base` at `alpha`. */
export function mix(base: string, top: string, alpha: number): string {
  const a = parseHex(base) ?? [0, 0, 0];
  const b = parseHex(top) ?? [255, 255, 255];
  return "#" + a.map((c, i) => Math.round(c + (b[i] - c) * alpha).toString(16).padStart(2, "0")).join("");
}

/** Relative luminance, 0..1. */
export function lum(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Text colour that reads on top of `bg`. */
export const onColor = (bg: string) => (lum(bg) > 0.45 ? "#0f172a" : "#ffffff");
