export interface ResumeItem {
  id: string;
  title?: string;       // e.g. Job Title, Degree, Project Name, Certification Name
  subtitle?: string;    // e.g. Company, Institution, Technologies/Subtext, Issuing Org
  startDate?: string;   // e.g. "May 2025"
  endDate?: string;     // e.g. "Present", "May 2026"
  location?: string;    // e.g. "Pune, Maharashtra"
  description?: string; // Bullet points separated by newlines or raw text
  url?: string;         // e.g. project URL, credentials URL
}

export interface ResumeSection {
  id: string;           // unique section id (e.g. "personal", "experience", "education", "skills", "projects", "certifications", "custom-1")
  type: "personal" | "experience" | "education" | "skills" | "projects" | "certifications" | "custom";
  title: string;        // section heading displayed on the resume (e.g. "Work History")
  enabled: boolean;
  items: ResumeItem[];
}

export interface ResumeData {
  id: string;
  title: string;        // Document name, e.g. "My Software Engineer Resume"
  updatedAt: string;
  template: "classic" | "modern" | "minimal" | "professional" | "creative" | "compact";
  themeColor: string;   // Primary color in Hex format (e.g. "#3b82f6")
  fontFamily: string;   // Font class name (e.g. "font-sans", "font-serif", etc.)
  fontSize: "sm" | "md" | "lg";
  headerAlign: "left" | "center" | "right";
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    website: string;
    summary: string;
  };
  sections: ResumeSection[];
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  summary: string;
}
