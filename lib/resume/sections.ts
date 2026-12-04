import type { ResumeItem, ResumeSection, SectionType } from "@/lib/types";

/**
 * How a section is drawn on the page:
 *  - entries: title, subtitle, dates, place, link and bullets
 *  - tags:    groups of comma-separated words (skills, interests)
 *  - pairs:   short "name — detail" items (languages)
 */
export type SectionKind = "entries" | "tags" | "pairs";

export interface SectionDef {
  type: SectionType;
  label: string;
  kind: SectionKind;
  /** Whether two-column templates put it in the narrow column. */
  side: boolean;
  fields: {
    title: string;
    subtitle?: string;
    dates?: boolean;
    location?: string;
    url?: boolean;
    description?: string;
  };
  placeholder?: Partial<Record<keyof ResumeItem, string>>;
}

export const SECTION_DEFS: Record<SectionType, SectionDef> = {
  experience: {
    type: "experience",
    label: "Experience",
    kind: "entries",
    side: false,
    fields: { title: "Role", subtitle: "Company", dates: true, location: "Location", description: "Highlights" },
    placeholder: { title: "Product Designer", subtitle: "Acme Inc.", location: "Remote" },
  },
  education: {
    type: "education",
    label: "Education",
    kind: "entries",
    side: true,
    fields: { title: "Degree / field", subtitle: "School", dates: true, location: "Location or grade", description: "Details" },
    placeholder: { title: "B.Tech, Computer Science", subtitle: "IIT Bombay", location: "CGPA 8.9 / 10" },
  },
  projects: {
    type: "projects",
    label: "Projects",
    kind: "entries",
    side: false,
    fields: { title: "Project name", subtitle: "Tech stack", dates: true, url: true, description: "What it does" },
    placeholder: { title: "CollabNote", subtitle: "React, Node.js" },
  },
  certifications: {
    type: "certifications",
    label: "Certifications",
    kind: "entries",
    side: true,
    fields: { title: "Certification", subtitle: "Issuer", dates: true, url: true },
    placeholder: { title: "AWS Solutions Architect", subtitle: "Amazon Web Services" },
  },
  skills: {
    type: "skills",
    label: "Skills",
    kind: "tags",
    side: true,
    fields: { title: "Group", description: "Skills" },
    placeholder: { title: "Languages", description: "TypeScript, Python, Go" },
  },
  languages: {
    type: "languages",
    label: "Languages",
    kind: "pairs",
    side: true,
    fields: { title: "Language", subtitle: "Level" },
    placeholder: { title: "Hindi", subtitle: "Native" },
  },
  awards: {
    type: "awards",
    label: "Awards",
    kind: "entries",
    side: false,
    fields: { title: "Award", subtitle: "Awarded by", dates: true, description: "Details" },
    placeholder: { title: "Dean's List", subtitle: "State University" },
  },
  publications: {
    type: "publications",
    label: "Publications",
    kind: "entries",
    side: false,
    fields: { title: "Title", subtitle: "Publisher / venue", dates: true, url: true, description: "Summary" },
    placeholder: { title: "Scaling CRDTs in the browser", subtitle: "ACM CSCW" },
  },
  volunteering: {
    type: "volunteering",
    label: "Volunteering",
    kind: "entries",
    side: false,
    fields: { title: "Role", subtitle: "Organisation", dates: true, location: "Location", description: "Highlights" },
    placeholder: { title: "Mentor", subtitle: "Code.org" },
  },
  interests: {
    type: "interests",
    label: "Interests",
    kind: "tags",
    side: true,
    fields: { title: "Group", description: "Interests" },
    placeholder: { description: "Chess, Trail running, Film photography" },
  },
  references: {
    type: "references",
    label: "References",
    kind: "entries",
    side: false,
    fields: { title: "Name", subtitle: "Position, company", location: "Contact", description: "Note" },
    placeholder: { title: "Priya Sharma", subtitle: "Engineering Manager, Acme", location: "priya@acme.com" },
  },
  custom: {
    type: "custom",
    label: "Custom",
    kind: "entries",
    side: false,
    fields: { title: "Title", subtitle: "Subtitle", dates: true, location: "Extra info", url: true, description: "Details" },
  },
};

export const sectionDef = (type: SectionType) => SECTION_DEFS[type] ?? SECTION_DEFS.custom;

/** Section types offered in the "Add section" dialog, in order. */
export const ADDABLE_SECTIONS: SectionType[] = [
  "experience",
  "education",
  "projects",
  "skills",
  "certifications",
  "languages",
  "awards",
  "publications",
  "volunteering",
  "interests",
  "references",
  "custom",
];

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function blankItem(type: SectionType): ResumeItem {
  const def = sectionDef(type);
  return {
    id: newId("item"),
    title: "",
    subtitle: "",
    description: "",
    ...(def.fields.dates ? { startDate: "", endDate: "" } : {}),
  };
}

export function newSection(type: SectionType, title?: string): ResumeSection {
  const def = sectionDef(type);
  return {
    id: newId(type === "custom" ? "custom" : type),
    type,
    title: title || def.label,
    enabled: true,
    items: [blankItem(type)],
  };
}
