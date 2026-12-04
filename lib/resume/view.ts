import type { PersonalInfo, ResumeData, ResumeItem, ResumeSection } from "@/lib/types";
import { displayUrl, toHref } from "./rich-text";
import { sectionDef, type SectionKind } from "./sections";

/** What the templates draw: sections with their hidden entries removed, empty ones dropped. */
export interface ViewSection extends ResumeSection {
  kind: SectionKind;
  side: boolean;
}

export function visibleSections(r: ResumeData): ViewSection[] {
  return r.sections
    .filter((s) => s.enabled)
    .map((s) => {
      const def = sectionDef(s.type);
      const items = s.items.filter((it) => !it.hidden && hasContent(it, def.kind));
      return { ...s, items, kind: def.kind, side: def.side };
    })
    .filter((s) => s.items.length > 0);
}

function hasContent(it: ResumeItem, kind: SectionKind) {
  if (kind === "tags") return !!it.description?.trim();
  return !!(it.title?.trim() || it.subtitle?.trim() || it.description?.trim());
}

export type ContactKind = "email" | "phone" | "location" | "linkedin" | "github" | "website" | "link";

export interface Contact {
  kind: ContactKind;
  /** Highlight key on the page ("field:email", "link:<id>"). */
  field: string;
  text: string;
  href?: string;
}

export function contacts(p: PersonalInfo): Contact[] {
  const out: Contact[] = [];
  const add = (kind: ContactKind, field: string, value: string, linkable = true) => {
    const v = value.trim();
    if (!v) return;
    out.push({ kind, field, text: linkable && kind !== "email" && kind !== "phone" ? displayUrl(v) : v, href: linkable ? toHref(v) : undefined });
  };
  add("email", "email", p.email);
  add("phone", "phone", p.phone);
  add("location", "location", p.location, false);
  add("linkedin", "linkedin", p.linkedin);
  add("github", "github", p.github);
  add("website", "website", p.website);
  for (const l of p.links) {
    if (!l.url.trim()) continue;
    out.push({ kind: "link", field: `link:${l.id}`, text: l.label.trim() || displayUrl(l.url), href: toHref(l.url) });
  }
  return out;
}

/** "May 2025 – Present", "2024", or "" */
export function dateRange(it: ResumeItem): string {
  const a = it.startDate?.trim() ?? "";
  const b = it.endDate?.trim() ?? "";
  if (a && b) return `${a} – ${b}`;
  return a || b;
}

export interface TagGroup {
  id: string;
  label: string;
  tags: string[];
}

export function tagGroups(s: ResumeSection): TagGroup[] {
  return s.items
    .filter((it) => !it.hidden)
    .map((it) => ({
      id: it.id,
      label: it.title?.trim() ?? "",
      tags: (it.description ?? "")
        .split(/[,\n]/)
        .map((t) => t.trim())
        .filter(Boolean),
    }))
    .filter((g) => g.tags.length > 0);
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "—";
