import type { FontId, PersonalInfo, ResumeData, ResumeItem, ResumeSection, SectionType, TemplateId, UserProfile } from "@/lib/types";
import { DESIGN_DEFAULTS, FONTS, LIMITS, TEMPLATES } from "./design";
import { SECTION_DEFS } from "./sections";

/* Old saved resumes (v1) used font classes and a 3-step size. */
const LEGACY_FONTS: Record<string, FontId> = {
  "font-sans": "inter",
  "font-serif": "source-serif",
  "font-mono": "plex-mono",
};
const LEGACY_SIZES: Record<string, number> = { sm: 9, md: 10, lg: 11 };

type Loose = Record<string, unknown>;
const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const num = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

export const EMPTY_PERSONAL: PersonalInfo = {
  name: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  website: "",
  links: [],
  summary: "",
};

export function normalizePersonal(raw: unknown): PersonalInfo {
  const p = (raw ?? {}) as Loose;
  const links = Array.isArray(p.links)
    ? (p.links as Loose[])
        .filter((l) => l && typeof l === "object")
        .map((l, i) => ({ id: str(l.id, `link-${i}`), label: str(l.label), url: str(l.url) }))
    : [];
  const photo = str(p.photo);
  return {
    name: str(p.name),
    headline: str(p.headline),
    email: str(p.email),
    phone: str(p.phone),
    location: str(p.location),
    linkedin: str(p.linkedin),
    github: str(p.github),
    website: str(p.website),
    links,
    summary: str(p.summary),
    ...(photo.startsWith("data:image/") ? { photo } : {}),
  };
}

export const normalizeProfile = (raw: unknown): UserProfile => normalizePersonal(raw);

function normalizeItem(raw: unknown, i: number): ResumeItem {
  const it = (raw ?? {}) as Loose;
  const item: ResumeItem = { id: str(it.id, `item-${i}-${Math.random().toString(36).slice(2, 6)}`) };
  for (const k of ["title", "subtitle", "startDate", "endDate", "location", "description", "url"] as const) {
    if (typeof it[k] === "string") item[k] = it[k] as string;
  }
  if (it.hidden === true) item.hidden = true;
  return item;
}

function normalizeSection(raw: unknown, i: number): ResumeSection | null {
  const s = (raw ?? {}) as Loose;
  let type = str(s.type) as SectionType;
  if (!(type in SECTION_DEFS)) type = "custom";
  const title = str(s.title, SECTION_DEFS[type].label);
  // v1 created "Languages" and "Interests" as skills lists: give them their own type.
  if (type === "skills" && /^languages?$/i.test(title.trim())) type = "languages";
  else if (type === "skills" && /^(interests|hobbies)$/i.test(title.trim())) type = "interests";
  let items = Array.isArray(s.items) ? (s.items as unknown[]).map(normalizeItem) : [];
  // A v1 "Languages" list is one comma-separated item: split it into one item per language.
  if (type === "languages" && items.length === 1 && !items[0].subtitle && (items[0].description ?? "").includes(",")) {
    items = (items[0].description ?? "")
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean)
      .map((w, j) => {
        const m = /^(.*?)\s*\((.+)\)$/.exec(w);
        return { id: `${items[0].id}-${j}`, title: m ? m[1] : w, subtitle: m ? m[2] : "" };
      });
  }
  // v1 skills used the section title as the single group's name: drop it so it isn't printed twice.
  if ((type === "skills" || type === "interests") && items.length === 1 && items[0].title === title) items[0].title = "";
  return {
    id: str(s.id, `section-${i}`),
    type,
    title,
    enabled: s.enabled !== false,
    items,
  };
}

/** Accept anything that looks like a resume (v1 or v2) and return a complete v2 resume. */
export function normalizeResume(raw: unknown): ResumeData | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Loose;
  if (typeof r.id !== "string" || !r.personalInfo || !Array.isArray(r.sections)) return null;

  const template = (TEMPLATES.some((t) => t.id === r.template) ? r.template : "modern") as TemplateId;
  const rawFont = str(r.fontFamily);
  const fontFamily = (FONTS.some((f) => f.id === rawFont) ? rawFont : LEGACY_FONTS[rawFont] ?? DESIGN_DEFAULTS.fontFamily) as FontId;
  const fontSize =
    typeof r.fontSize === "string"
      ? LEGACY_SIZES[r.fontSize] ?? DESIGN_DEFAULTS.fontSize
      : num(r.fontSize, DESIGN_DEFAULTS.fontSize, LIMITS.fontSize.min, LIMITS.fontSize.max);
  const job = r.targetJob as Loose | undefined;

  return {
    id: r.id,
    title: str(r.title, "Untitled resume"),
    updatedAt: str(r.updatedAt),
    template,
    themeColor: /^#[0-9a-f]{6}$/i.test(str(r.themeColor)) ? str(r.themeColor) : "#111827",
    fontFamily,
    fontSize,
    lineHeight: num(r.lineHeight, DESIGN_DEFAULTS.lineHeight, LIMITS.lineHeight.min, LIMITS.lineHeight.max),
    spacing: num(r.spacing, DESIGN_DEFAULTS.spacing, LIMITS.spacing.min, LIMITS.spacing.max),
    margin: num(r.margin, DESIGN_DEFAULTS.margin, LIMITS.margin.min, LIMITS.margin.max),
    pageSize: r.pageSize === "letter" ? "letter" : "a4",
    headerAlign: r.headerAlign === "center" || r.headerAlign === "right" ? r.headerAlign : "left",
    personalInfo: normalizePersonal(r.personalInfo),
    sections: (r.sections as unknown[]).map(normalizeSection).filter((s): s is ResumeSection => !!s),
    ...(job && typeof job === "object"
      ? { targetJob: { title: str(job.title), company: str(job.company), description: str(job.description) } }
      : {}),
  };
}
