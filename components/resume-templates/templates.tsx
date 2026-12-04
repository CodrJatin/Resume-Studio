"use client";

import { ResumeData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Mail, Phone, MapPin, Globe, Award } from "lucide-react";
import { LinkedInIcon } from "@/components/ui/linkedin-icon";

// Normalize URL – strip leading protocol for display but keep usable
function normalizeUrl(url: string): string {
  return url.replace(/^https?:\/\//, "");
}

interface TemplateProps {
  data: ResumeData;
}

// Global Font Mapping
const fontClasses: Record<string, string> = {
  "font-sans": "font-sans",
  "font-serif": "font-serif",
  "font-mono": "font-mono",
};

// Global Text Size Mapping
const sizeClasses: Record<string, { base: string; title: string; heading: string; detail: string }> = {
  sm: {
    base: "text-[12px] leading-relaxed",
    title: "text-2xl font-bold",
    heading: "text-xs font-bold tracking-wider",
    detail: "text-[11px] text-muted-foreground",
  },
  md: {
    base: "text-[14px] leading-relaxed",
    title: "text-3xl font-bold",
    heading: "text-sm font-bold tracking-wider",
    detail: "text-[12px] text-muted-foreground",
  },
  lg: {
    base: "text-[16px] leading-relaxed",
    title: "text-4xl font-bold",
    heading: "text-base font-bold tracking-wider",
    detail: "text-[14px] text-muted-foreground",
  },
};

// Helper to render bullet descriptions
function renderDescription(desc?: string) {
  if (!desc) return null;
  const lines = desc.split("\n").filter(Boolean);
  if (lines.length <= 1) {
    return <p className="mt-1 text-inherit opacity-90">{desc}</p>;
  }
  return (
    <ul className="list-disc pl-4 mt-1.5 space-y-0.5 text-inherit opacity-90">
      {lines.map((line, idx) => (
        <li key={idx}>{line.trim()}</li>
      ))}
    </ul>
  );
}

/* ==========================================
   1. CLASSIC TEMPLATE
   ========================================== */
export function ClassicTemplate({ data }: TemplateProps) {
  const sizes = sizeClasses[data.fontSize];
  const activeFont = fontClasses[data.fontFamily] || "font-serif";

  // Section placement
  const activeSections = data.sections.filter((s) => s.enabled);

  return (
    <div className={cn("p-8 bg-white text-slate-800 h-full", activeFont, sizes.base)}>
      {/* Header */}
      <div
        data-sec="personal"
        className={cn(
          "border-b-2 border-slate-900 pb-4 mb-5",
          data.headerAlign === "center" && "text-center",
          data.headerAlign === "right" && "text-right"
        )}
      >
        <h1 data-field="name" className={cn(sizes.title, "uppercase tracking-wide text-slate-900")}>
          {data.personalInfo.name || "Your Name"}
        </h1>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-600 font-medium">
          {data.personalInfo.email && <span data-field="email">{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span data-field="phone">• {data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span data-field="location">• {data.personalInfo.location}</span>}
          {data.personalInfo.linkedin && (
            <span data-field="linkedin" className="flex items-center gap-1">
              • <LinkedInIcon className="h-3 w-3 inline" /> {data.personalInfo.linkedin}
            </span>
          )}
          {data.personalInfo.website && (
            <span data-field="website" className="flex items-center gap-1">
              • <Globe className="h-3 w-3 inline" /> {data.personalInfo.website}
            </span>
          )}
        </div>
      </div>

      {/* Summary */}
      {data.personalInfo.summary && (
        <div className="mb-6">
          <h2 className={cn(sizes.heading, "uppercase border-b pb-1 mb-2")} style={{ borderColor: data.themeColor, color: data.themeColor }}>
            Professional Summary
          </h2>
          <p data-field="summary" className="text-slate-700 leading-relaxed">{data.personalInfo.summary}</p>
        </div>
      )}

      {/* Dynamic Sections */}
      {activeSections.map((section) => (
        <div key={section.id} data-sec={section.id} className="mb-6">
          <h2 className={cn(sizes.heading, "uppercase border-b pb-1 mb-2")} style={{ borderColor: data.themeColor, color: data.themeColor }}>
            {section.title}
          </h2>

          <div className="space-y-4">
            {section.items.map((item) => (
              <div key={item.id} data-item={item.id} className="group">
                <div className="flex justify-between items-baseline font-semibold text-slate-900">
                  <span>{item.title}</span>
                  {(item.startDate || item.endDate) && (
                    <span className="text-xs font-normal text-slate-600">
                      {item.startDate} {item.startDate && item.endDate && "-"} {item.endDate}
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-baseline text-slate-700 font-medium italic mt-0.5">
                  {item.subtitle && <span>{item.subtitle}</span>}
                  {item.location && <span className="text-xs font-normal not-italic text-slate-500">{item.location}</span>}
                </div>

                {item.url && (
                  <span className="text-[10px] text-slate-400 font-normal not-italic">{normalizeUrl(item.url)}</span>
                )}

                {renderDescription(item.description)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==========================================
   2. MODERN TEMPLATE (Two-Column)
   ========================================== */
export function ModernTemplate({ data }: TemplateProps) {
  const sizes = sizeClasses[data.fontSize];
  const activeFont = fontClasses[data.fontFamily] || "font-sans";

  // Sidebar sections vs Main sections
  const sidebarSectionTypes = ["skills", "certifications", "education"];
  const activeSections = data.sections.filter((s) => s.enabled);
  const sidebarSections = activeSections.filter((s) => sidebarSectionTypes.includes(s.type));
  const mainSections = activeSections.filter((s) => !sidebarSectionTypes.includes(s.type));

  return (
    <div className={cn("grid grid-cols-12 min-h-full bg-slate-50 text-slate-800", activeFont, sizes.base)}>
      {/* Left Sidebar */}
      <div 
        className="col-span-4 p-6 text-white flex flex-col gap-6" 
        style={{ backgroundColor: data.themeColor }}
      >
        <div data-sec="personal">
          <h1 data-field="name" className="text-2xl font-bold tracking-tight uppercase border-b border-white/20 pb-2">
            {data.personalInfo.name || "Your Name"}
          </h1>
        </div>

        {/* Contact info */}
        <div className="flex flex-col gap-3 text-xs opacity-90">
          <h3 className="font-semibold uppercase tracking-wider text-[11px] border-b border-white/10 pb-1">Contact</h3>
          {data.personalInfo.email && (
            <div data-field="email" className="flex items-center gap-2 truncate">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{data.personalInfo.email}</span>
            </div>
          )}
          {data.personalInfo.phone && (
            <div data-field="phone" className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>{data.personalInfo.phone}</span>
            </div>
          )}
          {data.personalInfo.location && (
            <div data-field="location" className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>{data.personalInfo.location}</span>
            </div>
          )}
          {data.personalInfo.linkedin && (
            <div data-field="linkedin" className="flex items-center gap-2 truncate">
              <LinkedInIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{data.personalInfo.linkedin}</span>
            </div>
          )}
          {data.personalInfo.website && (
            <div data-field="website" className="flex items-center gap-2 truncate">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{data.personalInfo.website}</span>
            </div>
          )}
        </div>

        {/* Sidebar dynamic sections */}
        {sidebarSections.map((section) => (
          <div key={section.id} data-sec={section.id} className="flex flex-col gap-2">
            <h3 className="font-semibold uppercase tracking-wider text-[11px] border-b border-white/10 pb-1">
              {section.title}
            </h3>
            
            {section.type === "skills" ? (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {section.items[0]?.description
                  ?.split(",")
                  .map((skill, idx) => (
                    <span 
                      key={idx} 
                      className="px-2 py-0.5 text-[11px] rounded bg-white/20 text-white font-medium inline-block"
                    >
                      {skill.trim()}
                    </span>
                  ))}
              </div>
            ) : (
              <div className="space-y-3">
                {section.items.map((item) => (
                  <div key={item.id} data-item={item.id} className="text-xs">
                    <p className="font-bold">{item.title}</p>
                    {item.subtitle && <p className="opacity-90">{item.subtitle}</p>}
                    {(item.startDate || item.endDate) && (
                      <p className="opacity-75 text-[10px] mt-0.5">
                        {item.startDate} {item.startDate && item.endDate && "-"} {item.endDate}
                      </p>
                    )}
                    {item.location && <p className="opacity-75 text-[10px]">{item.location}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Right Content Area */}
      <div className="col-span-8 p-8 bg-white flex flex-col gap-6">
        {/* Summary */}
        {data.personalInfo.summary && (
          <div>
            <h2 className={cn(sizes.heading, "uppercase font-bold border-b-2 pb-1.5 mb-3")} style={{ borderColor: data.themeColor, color: data.themeColor }}>
              About Me
            </h2>
            <p data-field="summary" className="text-slate-600 leading-relaxed">{data.personalInfo.summary}</p>
          </div>
        )}

        {/* Main Content dynamic sections */}
        {mainSections.map((section) => (
          <div key={section.id} data-sec={section.id}>
            <h2 className={cn(sizes.heading, "uppercase font-bold border-b-2 pb-1.5 mb-3")} style={{ borderColor: data.themeColor, color: data.themeColor }}>
              {section.title}
            </h2>

            <div className="space-y-5">
              {section.items.map((item) => (
                <div key={item.id} data-item={item.id} className="relative">
                  <div className="flex justify-between items-baseline font-bold text-slate-800">
                    <span>{item.title}</span>
                    {(item.startDate || item.endDate) && (
                      <span className="text-[11px] font-medium text-slate-500">
                        {item.startDate} {item.startDate && item.endDate && "-"} {item.endDate}
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-baseline text-[12px] font-semibold text-slate-600 italic">
                    {item.subtitle && <span>{item.subtitle}</span>}
                    {item.location && <span className="text-[11px] font-normal not-italic text-slate-500">{item.location}</span>}
                  </div>

                  {item.url && (
                    <span className="text-[10px] text-slate-400 font-normal not-italic block mt-0.5">{normalizeUrl(item.url)}</span>
                  )}

                  {renderDescription(item.description)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================
   3. MINIMAL TEMPLATE
   ========================================== */
export function MinimalTemplate({ data }: TemplateProps) {
  const sizes = sizeClasses[data.fontSize];
  const activeFont = fontClasses[data.fontFamily] || "font-sans";
  const activeSections = data.sections.filter((s) => s.enabled);

  return (
    <div className={cn("p-10 bg-white text-neutral-800 h-full max-w-4xl mx-auto flex flex-col gap-6", activeFont, sizes.base)}>
      {/* Header */}
      <div data-sec="personal" className={cn(data.headerAlign === "center" && "text-center", data.headerAlign === "right" && "text-right")}>
        <h1 data-field="name" className="text-3xl font-semibold tracking-tight text-neutral-900">{data.personalInfo.name || "Your Name"}</h1>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-neutral-500 justify-start">
          {data.personalInfo.email && <span data-field="email">{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span data-field="phone">{data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span data-field="location">{data.personalInfo.location}</span>}
          {data.personalInfo.linkedin && <span data-field="linkedin">{data.personalInfo.linkedin}</span>}
          {data.personalInfo.website && <span data-field="website">{data.personalInfo.website}</span>}
        </div>
      </div>

      {/* Summary */}
      {data.personalInfo.summary && (
        <p data-field="summary" className="text-neutral-600 leading-relaxed border-t border-neutral-100 pt-4">{data.personalInfo.summary}</p>
      )}

      {/* Dynamic Sections */}
      {activeSections.map((section) => (
        <div key={section.id} data-sec={section.id} className="border-t border-neutral-100 pt-4">
          <h2 className="text-xs uppercase tracking-wider font-semibold text-neutral-400 mb-3">
            {section.title}
          </h2>

          <div className="space-y-4">
            {section.items.map((item) => (
              <div key={item.id} data-item={item.id}>
                <div className="flex justify-between items-baseline font-medium text-neutral-900">
                  <div className="flex items-center gap-1.5">
                    <span>{item.title}</span>
                    {item.subtitle && <span className="text-neutral-500 font-normal">at {item.subtitle}</span>}
                  </div>
                  {(item.startDate || item.endDate) && (
                    <span className="text-[11px] text-neutral-400">
                      {item.startDate} {item.startDate && item.endDate && "-"} {item.endDate}
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-baseline text-[11px] text-neutral-500 mt-0.5">
                  {item.location && <span>{item.location}</span>}
                </div>

                {item.url && (
                  <span className="text-[10px] text-neutral-400 block mt-0.5">{normalizeUrl(item.url)}</span>
                )}

                {renderDescription(item.description)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==========================================
   4. PROFESSIONAL TEMPLATE (Banner & Left Border Headings)
   ========================================== */
export function ProfessionalTemplate({ data }: TemplateProps) {
  const sizes = sizeClasses[data.fontSize];
  const activeFont = fontClasses[data.fontFamily] || "font-sans";
  const activeSections = data.sections.filter((s) => s.enabled);

  return (
    <div className={cn("bg-white text-slate-800 h-full flex flex-col", activeFont, sizes.base)}>
      {/* Top Banner */}
      <div data-sec="personal" className="bg-slate-900 text-white p-8">
        <h1 data-field="name" className="text-3xl font-bold uppercase tracking-wide">{data.personalInfo.name || "Your Name"}</h1>
        <div className="flex flex-wrap gap-x-6 gap-y-1.5 mt-3 text-xs opacity-90">
          {data.personalInfo.email && <span data-field="email" className="flex items-center gap-1"><Mail className="h-3 w-3 text-slate-400" /> {data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span data-field="phone" className="flex items-center gap-1"><Phone className="h-3 w-3 text-slate-400" /> {data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span data-field="location" className="flex items-center gap-1"><MapPin className="h-3 w-3 text-slate-400" /> {data.personalInfo.location}</span>}
          {data.personalInfo.linkedin && <span data-field="linkedin" className="flex items-center gap-1"><LinkedInIcon className="h-3 w-3 text-slate-400" /> {data.personalInfo.linkedin}</span>}
          {data.personalInfo.website && <span data-field="website" className="flex items-center gap-1"><Globe className="h-3 w-3 text-slate-400" /> {data.personalInfo.website}</span>}
        </div>
      </div>

      <div className="p-8 flex flex-col gap-6">
        {/* Summary */}
        {data.personalInfo.summary && (
          <div>
            <h2 
              className={cn(sizes.heading, "uppercase font-bold border-l-4 pl-2 mb-3")} 
              style={{ borderLeftColor: data.themeColor }}
            >
              Professional Summary
            </h2>
            <p data-field="summary" className="text-slate-600 leading-relaxed">{data.personalInfo.summary}</p>
          </div>
        )}

        {/* Dynamic Sections */}
        {activeSections.map((section) => (
          <div key={section.id} data-sec={section.id}>
            <h2 
              className={cn(sizes.heading, "uppercase font-bold border-l-4 pl-2 mb-3")} 
              style={{ borderLeftColor: data.themeColor }}
            >
              {section.title}
            </h2>

            <div className="space-y-4">
              {section.items.map((item) => (
                <div key={item.id} data-item={item.id}>
                  <div className="flex justify-between items-baseline font-bold text-slate-800">
                    <span>{item.title}</span>
                    {(item.startDate || item.endDate) && (
                      <span className="text-[11px] font-normal text-slate-500">
                        {item.startDate} {item.startDate && item.endDate && "-"} {item.endDate}
                      </span>
                    )}
                  </div>

                  {item.subtitle && (
                    <div className="text-[12px] font-medium text-slate-600 italic">
                      {item.subtitle}
                    </div>
                  )}

                  {item.url && (
                    <span className="text-[10px] text-slate-400 font-normal block mt-0.5">{normalizeUrl(item.url)}</span>
                  )}

                  {section.type === "skills" ? (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {item.description?.split(",").map((skill, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded text-[11px] font-medium">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  ) : (
                    renderDescription(item.description)
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================
   5. CREATIVE TEMPLATE (Initials badge & side colors)
   ========================================== */
export function CreativeTemplate({ data }: TemplateProps) {
  const sizes = sizeClasses[data.fontSize];
  const activeFont = fontClasses[data.fontFamily] || "font-sans";

  const activeSections = data.sections.filter((s) => s.enabled);
  const sidebarSectionTypes = ["skills", "certifications"];
  const sidebarSections = activeSections.filter((s) => sidebarSectionTypes.includes(s.type));
  const mainSections = activeSections.filter((s) => !sidebarSectionTypes.includes(s.type));

  const initials = data.personalInfo.name
    ? data.personalInfo.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()
    : "JS";

  return (
    <div className={cn("grid grid-cols-12 min-h-full bg-slate-50 text-slate-800", activeFont, sizes.base)}>
      {/* Sidebar */}
      <div 
        className="col-span-4 p-6 text-white flex flex-col items-center gap-6" 
        style={{ backgroundColor: data.themeColor }}
      >
        {/* Initials Avatar */}
        <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold border-2 border-white/40 shadow-inner mt-4">
          {initials}
        </div>

        {/* Contact details */}
        <div className="w-full flex flex-col gap-3 text-xs bg-black/10 p-3.5 rounded-lg border border-white/10 mt-2">
          {data.personalInfo.email && (
            <div data-field="email" className="flex items-center gap-2 truncate">
              <Mail className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <span className="truncate">{data.personalInfo.email}</span>
            </div>
          )}
          {data.personalInfo.phone && (
            <div data-field="phone" className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <span>{data.personalInfo.phone}</span>
            </div>
          )}
          {data.personalInfo.location && (
            <div data-field="location" className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <span>{data.personalInfo.location}</span>
            </div>
          )}
          {data.personalInfo.linkedin && (
            <div data-field="linkedin" className="flex items-center gap-2 truncate">
              <LinkedInIcon className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <span className="truncate">{data.personalInfo.linkedin}</span>
            </div>
          )}
          {data.personalInfo.website && (
            <div data-field="website" className="flex items-center gap-2 truncate">
              <Globe className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <span className="truncate">{data.personalInfo.website}</span>
            </div>
          )}
        </div>

        {/* Dynamic Sidebar Sections */}
        {sidebarSections.map((section) => (
          <div key={section.id} data-sec={section.id} className="w-full flex flex-col gap-2">
            <h3 className="font-bold uppercase tracking-wider text-[11px] text-white/90 border-b border-white/20 pb-1 mt-2">
              {section.title}
            </h3>

            {section.type === "skills" ? (
              <div className="flex flex-wrap gap-1.5">
                {section.items[0]?.description?.split(",").map((skill, idx) => (
                  <span key={idx} className="bg-white text-slate-800 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                    {skill.trim()}
                  </span>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {section.items.map((item) => (
                  <div key={item.id} data-item={item.id} className="text-xs">
                    <p className="font-bold flex items-center gap-1.5">
                      <Award className="h-3 w-3 text-white/80" /> {item.title}
                    </p>
                    {item.subtitle && <p className="opacity-95 text-[11px] pl-4">{item.subtitle}</p>}
                    {item.startDate && <p className="opacity-70 text-[10px] pl-4">{item.startDate}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Main panel */}
      <div className="col-span-8 p-8 bg-white flex flex-col gap-6">
        <div data-sec="personal">
          <h1 data-field="name" className="text-3xl font-extrabold text-slate-900 tracking-tight">{data.personalInfo.name || "Your Name"}</h1>
          {data.personalInfo.summary && (
            <p data-field="summary" className="text-slate-600 mt-3.5 leading-relaxed">{data.personalInfo.summary}</p>
          )}
        </div>

        {/* Dynamic Main Sections */}
        {mainSections.map((section) => (
          <div key={section.id} data-sec={section.id}>
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3" style={{ color: data.themeColor }}>
              {section.title}
            </h2>

            <div className="space-y-4 border-l border-slate-100 pl-4 ml-1">
              {section.items.map((item) => (
                <div key={item.id} data-item={item.id} className="relative group">
                  {/* Custom Dot Indicator */}
                  <div 
                    className="absolute left-[21.5px] top-1.5 h-2 w-2 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: data.themeColor }}
                  />

                  <div className="flex justify-between items-baseline font-bold text-slate-800">
                    <span>{item.title}</span>
                    {(item.startDate || item.endDate) && (
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">
                        {item.startDate} {item.startDate && item.endDate && "-"} {item.endDate}
                      </span>
                    )}
                  </div>

                  {item.subtitle && (
                    <div className="text-[12px] font-semibold text-slate-500 italic mt-0.5">
                      {item.subtitle}
                    </div>
                  )}

                  {item.url && (
                    <span className="text-[10px] text-slate-400 font-normal block mt-0.5">{normalizeUrl(item.url)}</span>
                  )}

                  {renderDescription(item.description)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================
   6. COMPACT TEMPLATE (Very dense, small font)
   ========================================== */
export function CompactTemplate({ data }: TemplateProps) {
  const sizes = sizeClasses.sm; // Hardcode compact to use smallest sizes
  const activeFont = fontClasses[data.fontFamily] || "font-sans";
  const activeSections = data.sections.filter((s) => s.enabled);

  return (
    <div className={cn("p-5 bg-white text-slate-800 h-full max-w-4xl mx-auto flex flex-col gap-3.5", activeFont, sizes.base)}>
      {/* Compact Header */}
      <div data-sec="personal" className="flex justify-between items-start border-b pb-2 border-slate-200">
        <div>
          <h1 data-field="name" className="text-xl font-bold text-slate-900 uppercase tracking-tight">{data.personalInfo.name || "Your Name"}</h1>
          {data.personalInfo.summary && (
            <p data-field="summary" className="text-[11px] text-slate-600 leading-tight mt-1 max-w-xl">{data.personalInfo.summary}</p>
          )}
        </div>
        <div className="flex flex-col text-right text-[10px] text-slate-500 gap-0.5 shrink-0">
          {data.personalInfo.email && <span data-field="email">{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span data-field="phone">{data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span data-field="location">{data.personalInfo.location}</span>}
          {data.personalInfo.linkedin && <span data-field="linkedin">{data.personalInfo.linkedin}</span>}
          {data.personalInfo.website && <span data-field="website">{data.personalInfo.website}</span>}
        </div>
      </div>

      {/* Dynamic Sections */}
      {activeSections.map((section) => (
        <div key={section.id} data-sec={section.id}>
          <h2 className="text-[11px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5" style={{ borderColor: data.themeColor, color: data.themeColor }}>
            {section.title}
          </h2>

          <div className="space-y-2">
            {section.items.map((item) => (
              <div key={item.id} data-item={item.id} className="text-[11px]">
                <div className="flex justify-between items-baseline font-bold text-slate-900 leading-none">
                  <div className="flex items-center gap-1">
                    <span>{item.title}</span>
                    {item.subtitle && <span className="font-normal text-slate-500">| {item.subtitle}</span>}
                  </div>
                  {(item.startDate || item.endDate) && (
                    <span className="text-[10px] font-normal text-slate-500">
                      {item.startDate} {item.startDate && item.endDate && "-"} {item.endDate}
                    </span>
                  )}
                </div>

                {renderDescription(item.description)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==========================================
   MAIN RENDERER DISPATCHER
   ========================================== */
export function ResumePreview({ data }: TemplateProps) {
  switch (data.template) {
    case "classic":
      return <ClassicTemplate data={data} />;
    case "modern":
      return <ModernTemplate data={data} />;
    case "minimal":
      return <MinimalTemplate data={data} />;
    case "professional":
      return <ProfessionalTemplate data={data} />;
    case "creative":
      return <CreativeTemplate data={data} />;
    case "compact":
      return <CompactTemplate data={data} />;
    default:
      return <ModernTemplate data={data} />;
  }
}
