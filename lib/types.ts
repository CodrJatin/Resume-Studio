export interface ResumeItem {
  id: string;
  title?: string;       // e.g. Job Title, Degree, Project Name, Certification Name, skill group name
  subtitle?: string;    // e.g. Company, Institution, Tech stack, Issuing Org, language level
  startDate?: string;   // e.g. "May 2025"
  endDate?: string;     // e.g. "Present", "May 2026"
  location?: string;    // e.g. "Pune, Maharashtra", "GPA 3.8"
  description?: string; // One bullet per line. Supports **bold**, *italic* and [links](url). Skills: comma separated.
  url?: string;         // e.g. project URL, credential URL
  hidden?: boolean;     // kept in the editor but left off the page
}

export type SectionType =
  | "experience"
  | "education"
  | "projects"
  | "certifications"
  | "skills"
  | "languages"
  | "awards"
  | "publications"
  | "volunteering"
  | "interests"
  | "references"
  | "custom";

export interface ResumeSection {
  id: string;
  type: SectionType;
  title: string;        // heading shown on the resume (e.g. "Work History")
  enabled: boolean;
  items: ResumeItem[];
}

export interface ProfileLink {
  id: string;
  label: string;        // e.g. "Portfolio", "Dribbble"
  url: string;
}

export interface PersonalInfo {
  name: string;
  headline: string;     // e.g. "Senior Frontend Engineer"
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  links: ProfileLink[];
  summary: string;
  photo?: string;       // small data: URL
}

export type TemplateId =
  | "classic"
  | "modern"
  | "minimal"
  | "professional"
  | "creative"
  | "compact"
  | "executive"
  | "timeline"
  | "meridian";

export type FontId =
  | "inter"
  | "source-sans"
  | "lato"
  | "source-serif"
  | "merriweather"
  | "garamond"
  | "plex-mono";

export type PageSize = "a4" | "letter";

export interface TargetJob {
  title: string;
  company: string;
  description: string;
}

export interface ResumeData {
  id: string;
  title: string;        // Document name, e.g. "My Software Engineer Resume"
  updatedAt: string;
  template: TemplateId;
  themeColor: string;   // Accent colour, #rrggbb
  fontFamily: FontId;
  fontSize: number;     // body text, in points
  lineHeight: number;   // multiplier
  spacing: number;      // vertical rhythm multiplier (1 = default)
  margin: number;       // page margin, in points
  pageSize: PageSize;
  headerAlign: "left" | "center" | "right";
  personalInfo: PersonalInfo;
  sections: ResumeSection[];
  targetJob?: TargetJob;
}

export type UserProfile = Omit<PersonalInfo, "photo"> & { photo?: string };

export interface Snapshot {
  id: string;
  name: string;
  createdAt: string;    // ISO
  data: ResumeData;
}
