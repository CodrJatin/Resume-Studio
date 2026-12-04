import type { PersonalInfo, ResumeData, ResumeItem, ResumeSection, SectionType } from "@/lib/types";
import { DESIGN_DEFAULTS } from "./design";
import { normalizeResume } from "./normalize";
import { bulletLines, displayUrl, stripInline } from "./rich-text";
import { newId } from "./sections";
import { tagGroups } from "./view";

/**
 * JSON Resume (https://jsonresume.org/schema) in and out, so a resume can move
 * between this app and the many tools and themes that speak the format.
 */

type Loose = Record<string, unknown>;
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const arr = (v: unknown): Loose[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []) as Loose[];
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.map(s).filter(Boolean) : []);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2024-05-01" → "May 2024", "2024" → "2024" */
function fromIso(d: unknown): string {
  const v = s(d);
  const m = /^(\d{4})-(\d{1,2})/.exec(v);
  if (m) return `${MONTHS[+m[2] - 1] ?? ""} ${m[1]}`.trim();
  return v;
}

/** "May 2024" → "2024-05", "05/2024" → "2024-05", "Present" → undefined */
function toIso(d?: string): string | undefined {
  const v = d?.trim() ?? "";
  if (!v || /^(present|current|now|today|ongoing)$/i.test(v)) return undefined;
  if (/^\d{4}(-\d{2}(-\d{2})?)?$/.test(v)) return v;
  const mon = /^([A-Za-z]{3,})\.?\s+(\d{4})$/.exec(v);
  if (mon) {
    const i = MONTHS.findIndex((m) => mon[1].toLowerCase().startsWith(m.toLowerCase()));
    if (i >= 0) return `${mon[2]}-${String(i + 1).padStart(2, "0")}`;
  }
  const num = /^(\d{1,2})[/.-](\d{4})$/.exec(v);
  if (num) return `${num[2]}-${num[1].padStart(2, "0")}`;
  return v;
}

/** Whether an object looks like a JSON Resume document. */
export const isJsonResume = (raw: unknown) => !!raw && typeof raw === "object" && ("basics" in raw || "work" in raw) && !("personalInfo" in raw);

const item = (fields: Partial<ResumeItem>): ResumeItem => ({ id: newId("item"), ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v)) });
const lines = (...parts: (string | string[])[]) => parts.flat().map((x) => x.trim()).filter(Boolean).join("\n");

export function fromJsonResume(raw: unknown, title?: string): ResumeData {
  const j = (raw ?? {}) as Loose;
  const b = (j.basics ?? {}) as Loose;
  const loc = (b.location ?? {}) as Loose;

  const personal: PersonalInfo = {
    name: s(b.name),
    headline: s(b.label),
    email: s(b.email),
    phone: s(b.phone),
    location: [s(loc.city), s(loc.region), s(loc.countryCode)].filter(Boolean).join(", "),
    linkedin: "",
    github: "",
    website: s(b.url),
    links: [],
    summary: s(b.summary),
    ...(s(b.image).startsWith("data:image/") ? { photo: s(b.image) } : {}),
  };
  for (const p of arr(b.profiles)) {
    const net = s(p.network).toLowerCase();
    const url = s(p.url) || (s(p.username) && net ? `${net}.com/${s(p.username)}` : "");
    if (!url) continue;
    if (net.includes("linkedin") && !personal.linkedin) personal.linkedin = displayUrl(url);
    else if (net.includes("github") && !personal.github) personal.github = displayUrl(url);
    else personal.links.push({ id: newId("link"), label: s(p.network) || displayUrl(url), url: displayUrl(url) });
  }

  const sections: ResumeSection[] = [];
  const add = (type: SectionType, label: string, items: ResumeItem[]) => {
    if (items.length) sections.push({ id: newId(type), type, title: label, enabled: true, items });
  };

  add("experience", "Experience", arr(j.work).map((w) =>
    item({ title: s(w.position), subtitle: s(w.name) || s(w.company), location: s(w.location), startDate: fromIso(w.startDate), endDate: fromIso(w.endDate) || (s(w.startDate) ? "Present" : ""), url: s(w.url), description: lines(s(w.summary), strs(w.highlights)) })
  ));
  add("education", "Education", arr(j.education).map((e) =>
    item({
      title: [s(e.studyType), s(e.area)].filter(Boolean).join(", "),
      subtitle: s(e.institution),
      location: s(e.score) ? (/[a-z]/i.test(s(e.score)) ? s(e.score) : `GPA ${s(e.score)}`) : "",
      startDate: fromIso(e.startDate),
      endDate: fromIso(e.endDate),
      url: s(e.url),
      description: strs(e.courses).length ? `Courses: ${strs(e.courses).join(", ")}` : "",
    })
  ));
  add("projects", "Projects", arr(j.projects).map((p) =>
    item({ title: s(p.name), subtitle: strs(p.keywords).join(", "), startDate: fromIso(p.startDate), endDate: fromIso(p.endDate), url: s(p.url), description: lines(s(p.description), strs(p.highlights)) })
  ));
  add("skills", "Skills", arr(j.skills).map((k) => {
    const kws = strs(k.keywords);
    return kws.length ? item({ title: s(k.name), description: kws.join(", ") }) : item({ description: s(k.name) });
  }));
  add("certifications", "Certifications", arr(j.certificates).map((c) => item({ title: s(c.name), subtitle: s(c.issuer), endDate: fromIso(c.date), url: s(c.url) })));
  add("languages", "Languages", arr(j.languages).map((l) => item({ title: s(l.language), subtitle: s(l.fluency) })));
  add("awards", "Awards", arr(j.awards).map((a) => item({ title: s(a.title), subtitle: s(a.awarder), endDate: fromIso(a.date), description: s(a.summary) })));
  add("publications", "Publications", arr(j.publications).map((p) => item({ title: s(p.name), subtitle: s(p.publisher), endDate: fromIso(p.releaseDate), url: s(p.url), description: s(p.summary) })));
  add("volunteering", "Volunteering", arr(j.volunteer).map((v) =>
    item({ title: s(v.position), subtitle: s(v.organization), startDate: fromIso(v.startDate), endDate: fromIso(v.endDate), url: s(v.url), description: lines(s(v.summary), strs(v.highlights)) })
  ));
  const interests = arr(j.interests);
  if (interests.length) add("interests", "Interests", [item({ description: interests.map((i) => s(i.name)).filter(Boolean).join(", ") })]);
  add("references", "References", arr(j.references).map((r) => item({ title: s(r.name), description: s(r.reference) })));

  const resume = normalizeResume({
    id: newId("resume"),
    title: title || (personal.name ? `${personal.name} resume` : "Imported resume"),
    updatedAt: "",
    template: "classic",
    themeColor: "#1f2937",
    ...DESIGN_DEFAULTS,
    headerAlign: "left",
    personalInfo: personal,
    sections,
  });
  if (!resume) throw new Error("Couldn't read that JSON Resume file.");
  return resume;
}

/* ───────────────────────────── Export ───────────────────────────── */

const plain = (t?: string) => stripInline(t ?? "").trim();
const bullets = (t?: string) => bulletLines(t).map(stripInline);
const dates = (it: ResumeItem) => ({ startDate: toIso(it.startDate), endDate: toIso(it.endDate) });
const drop = <T extends Loose>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0))) as T;

export function toJsonResume(r: ResumeData): Loose {
  const p = r.personalInfo;
  const visible = r.sections.filter((x) => x.enabled).map((x) => ({ ...x, items: x.items.filter((it) => !it.hidden) }));
  const of = (t: SectionType) => visible.filter((x) => x.type === t || (t === "projects" && x.type === "custom")).flatMap((x) => x.items);

  const [city, ...rest] = p.location.split(",").map((x) => x.trim());
  const profiles = [
    p.linkedin && { network: "LinkedIn", url: `https://${displayUrl(p.linkedin)}` },
    p.github && { network: "GitHub", url: `https://${displayUrl(p.github)}` },
    ...p.links.filter((l) => l.url.trim()).map((l) => ({ network: l.label || displayUrl(l.url), url: `https://${displayUrl(l.url)}` })),
  ].filter(Boolean);

  return drop({
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: drop({
      name: p.name,
      label: p.headline,
      email: p.email,
      phone: p.phone,
      url: p.website && `https://${displayUrl(p.website)}`,
      summary: plain(p.summary),
      location: p.location ? drop({ city, region: rest.join(", ") }) : undefined,
      profiles,
    }),
    work: of("experience").map((it) => drop({ name: it.subtitle, position: it.title, location: it.location, url: it.url, ...dates(it), highlights: bullets(it.description) })),
    volunteer: of("volunteering").map((it) => drop({ organization: it.subtitle, position: it.title, url: it.url, ...dates(it), highlights: bullets(it.description) })),
    education: of("education").map((it) => {
      const [studyType, ...area] = (it.title ?? "").split(",").map((x) => x.trim());
      return drop({ institution: it.subtitle, studyType, area: area.join(", "), score: it.location, url: it.url, ...dates(it), courses: bullets(it.description) });
    }),
    awards: of("awards").map((it) => drop({ title: it.title, awarder: it.subtitle, date: toIso(it.endDate || it.startDate), summary: plain(it.description) })),
    certificates: of("certifications").map((it) => drop({ name: it.title, issuer: it.subtitle, date: toIso(it.endDate || it.startDate), url: it.url })),
    publications: of("publications").map((it) => drop({ name: it.title, publisher: it.subtitle, releaseDate: toIso(it.endDate || it.startDate), url: it.url, summary: plain(it.description) })),
    skills: visible.filter((x) => x.type === "skills").flatMap((x) => tagGroups(x)).map((g) => drop({ name: g.label || "Skills", keywords: g.tags.map(stripInline) })),
    languages: of("languages").map((it) => drop({ language: it.title, fluency: it.subtitle })),
    interests: visible.filter((x) => x.type === "interests").flatMap((x) => tagGroups(x)).flatMap((g) => g.tags.map((name) => ({ name }))),
    references: of("references").map((it) => drop({ name: [it.title, it.subtitle].filter(Boolean).join(", "), reference: plain(it.description) })),
    projects: of("projects").map((it) => {
      const [description, ...highlights] = bullets(it.description);
      return drop({ name: it.title, description, highlights, keywords: (it.subtitle ?? "").split(",").map((k) => k.trim()).filter(Boolean), url: it.url, ...dates(it) });
    }),
  });
}
