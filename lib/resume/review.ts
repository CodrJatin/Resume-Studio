import type { ResumeData, ResumeItem, ResumeSection, SectionType } from "@/lib/types";
import { bulletLines, stripInline } from "./rich-text";
import { sectionDef } from "./sections";
import { visibleSections } from "./view";

/**
 * Resume checks. Everything here is plain heuristics that run in the browser:
 * no network, no AI. Each issue knows where to send the user to fix it.
 */

export type Severity = "fix" | "improve" | "tip";

export interface Issue {
  id: string;
  severity: Severity;
  title: string;
  detail?: string;
  /** Where to jump in the editor: a section id or "personal", plus an optional "item:"/"field:" target. */
  section?: string;
  target?: string;
  /** A one-click remedy the panel can offer instead of a jump. */
  action?: "fit";
  /** A section type to add when the resume has none. */
  add?: SectionType;
}

export interface Check {
  id: string;
  label: string;
  issues: Issue[];
}

export interface Review {
  score: number;
  checks: Check[];
  issues: Issue[];
  counts: Record<Severity, number>;
}

/** Openers that describe duties rather than results. */
const WEAK_OPENERS: [RegExp, string][] = [
  [/^(was |were )?responsible for\b/i, "Responsible for"],
  [/^(duties|responsibilities) (included|include)\b/i, "Duties included"],
  [/^worked (on|with|in)\b/i, "Worked on"],
  [/^helped\b/i, "Helped"],
  [/^assisted\b/i, "Assisted"],
  [/^involved in\b/i, "Involved in"],
  [/^tasked with\b/i, "Tasked with"],
  [/^participated in\b/i, "Participated in"],
  [/^handled\b/i, "Handled"],
  [/^did\b/i, "Did"],
];

const FIRST_PERSON = /\b(I|I'm|I've|me|my|mine)\b/;
const HAS_NUMBER = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twice|double[sd]?|triple[sd]?|half|hundreds?|thousands?|millions?)\b/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Sections whose entries are written as bullet points about what you did. */
const ACHIEVEMENT_TYPES = new Set(["experience", "projects", "volunteering", "custom"]);

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const label = (it: ResumeItem, fallback: string) => it.title?.trim() || it.subtitle?.trim() || fallback;

function dateStyle(d: string): string | null {
  const v = d.trim();
  if (!v || /^(present|current|now|today|ongoing)$/i.test(v)) return null;
  if (/^\d{4}$/.test(v)) return null; // a bare year mixes fine with anything
  if (/^[A-Za-z]{3}\.? \d{4}$/.test(v)) return "Mon YYYY";
  if (/^[A-Za-z]{4,} \d{4}$/.test(v)) return "Month YYYY";
  if (/^\d{1,2}[/.-]\d{4}$/.test(v)) return "MM/YYYY";
  if (/^\d{4}[/.-]\d{1,2}$/.test(v)) return "YYYY-MM";
  return "other";
}

export function reviewResume(r: ResumeData, pages: number): Review {
  const p = r.personalInfo;
  const visible = visibleSections(r);
  const ofType = (t: string) => visible.filter((s) => s.type === t);
  const checks: Check[] = [];
  const check = (id: string, label: string, issues: (Issue | false | null | undefined)[]) =>
    checks.push({ id, label, issues: issues.filter(Boolean) as Issue[] });

  // ── Header ───────────────────────────────────────────────────────────
  check("name", "Your name is on the page", [
    !p.name.trim() && { id: "name", severity: "fix", title: "Add your name", section: "personal", target: "field:name" },
  ]);
  check("email", "A working email address", [
    !p.email.trim()
      ? { id: "email", severity: "fix", title: "Add an email address", detail: "Recruiters need a way to reach you.", section: "personal", target: "field:email" }
      : !EMAIL.test(p.email.trim()) && { id: "email-format", severity: "fix", title: "Check your email address", detail: `“${p.email.trim()}” doesn’t look like an email address.`, section: "personal", target: "field:email" },
  ]);
  check("phone", "A phone number", [
    !p.phone.trim() && { id: "phone", severity: "improve", title: "Add a phone number", section: "personal", target: "field:phone" },
  ]);
  check("location", "Where you are based", [
    !p.location.trim() && { id: "location", severity: "tip", title: "Add your city", detail: "Many roles filter by location; a city and country is enough.", section: "personal", target: "field:location" },
  ]);
  check("profile", "A profile link", [
    !(p.linkedin.trim() || p.github.trim() || p.website.trim() || p.links.some((l) => l.url.trim())) && {
      id: "profile",
      severity: "tip",
      title: "Add LinkedIn or a portfolio",
      detail: "Gives a reader somewhere to look for more.",
      section: "personal",
      target: "field:linkedin",
    },
  ]);

  // ── Summary ──────────────────────────────────────────────────────────
  const summary = stripInline(p.summary.trim());
  const sw = words(summary);
  check("summary", "A short summary", [
    !summary
      ? { id: "summary", severity: "improve", title: "Write a short summary", detail: "Two or three sentences on who you are and what you’re after.", section: "personal", target: "field:summary" }
      : sw > 90
        ? { id: "summary-long", severity: "improve", title: "Shorten your summary", detail: `It’s ${sw} words. Aim for under 70 so it reads at a glance.`, section: "personal", target: "field:summary" }
        : sw < 12 && { id: "summary-short", severity: "tip", title: "Say a little more in your summary", detail: `It’s only ${sw} words.`, section: "personal", target: "field:summary" },
    FIRST_PERSON.test(summary) && { id: "summary-pronoun", severity: "tip", title: "Drop “I” and “my” from the summary", detail: "Resumes are usually written without first-person pronouns.", section: "personal", target: "field:summary" },
  ]);

  // ── Core sections ────────────────────────────────────────────────────
  // Point at the section if it exists (it may be switched off or blank), else offer to add one.
  const where = (t: SectionType): Pick<Issue, "section" | "add"> => {
    const s: ResumeSection | undefined = r.sections.find((x) => x.type === t);
    return s ? { section: s.id } : { add: t };
  };
  check("experience", "An experience section", [
    ofType("experience").length === 0 &&
      ofType("projects").length === 0 && {
        id: "experience",
        severity: "fix",
        title: "Add your experience",
        detail: "Jobs, internships or projects are what readers look for first.",
        ...where("experience"),
      },
  ]);
  check("skills", "A skills section", [
    ofType("skills").length === 0 && { id: "skills", severity: "improve", title: "Add a skills section", detail: "Applicant tracking systems match on these words.", ...where("skills") },
  ]);
  check("education", "Your education", [
    ofType("education").length === 0 && { id: "education", severity: "tip", title: "Add your education", ...where("education") },
  ]);

  // ── Entries ──────────────────────────────────────────────────────────
  const entryIssues: Issue[] = [];
  const bulletIssues: Issue[] = [];
  const impactIssues: Issue[] = [];
  const voiceIssues: Issue[] = [];
  const openers = new Map<string, number>();
  const dateStyles = new Map<string, { section: string; item: string }>();

  for (const s of visible) {
    if (s.kind !== "entries") continue;
    const def = sectionDef(s.type);
    for (const it of s.items) {
      const name = label(it, def.label);
      const at = { section: s.id, target: `item:${it.id}` };

      if (def.fields.dates && (s.type === "experience" || s.type === "education") && !it.startDate?.trim() && !it.endDate?.trim())
        entryIssues.push({ id: `dates-${it.id}`, severity: "improve", title: `Add dates to “${name}”`, ...at });
      for (const d of [it.startDate, it.endDate]) {
        const style = d && dateStyle(d);
        if (style && !dateStyles.has(style)) dateStyles.set(style, { section: s.id, item: it.id });
      }
      if (s.type === "experience" && !it.subtitle?.trim())
        entryIssues.push({ id: `company-${it.id}`, severity: "improve", title: `Name the company for “${name}”`, ...at });

      if (!ACHIEVEMENT_TYPES.has(s.type)) continue;
      const bullets = bulletLines(it.description).map(stripInline);
      if (s.type === "experience" && bullets.length === 0) {
        entryIssues.push({ id: `bullets-${it.id}`, severity: "improve", title: `Describe what you did at “${name}”`, detail: "Two to five bullet points on results, not duties.", ...at });
        continue;
      }
      if (bullets.length > 6)
        bulletIssues.push({ id: `many-${it.id}`, severity: "tip", title: `Trim “${name}” to your best points`, detail: `${bullets.length} bullets. Four to six strong ones read better.`, ...at });

      const long = bullets.filter((b) => words(b) > 32);
      if (long.length)
        bulletIssues.push({
          id: `long-${it.id}`,
          severity: "improve",
          title: long.length === 1 ? `One bullet in “${name}” runs long` : `${long.length} bullets in “${name}” run long`,
          detail: "Keep each to one or two lines (under 30 words).",
          ...at,
        });

      const weak = [...new Set(bullets.map((b) => WEAK_OPENERS.find(([re]) => re.test(b))?.[1]).filter((w): w is string => !!w))];
      if (weak.length)
        voiceIssues.push({
          id: `weak-${it.id}`,
          severity: "improve",
          title: weak.length === 1 ? `Start with an action verb instead of “${weak[0]}”` : `Lead with action verbs in “${name}”`,
          detail:
            weak.length === 1
              ? `In “${name}”: say what you did, e.g. “Built…”, “Cut…”, “Led…”.`
              : `Instead of ${weak.map((w) => `“${w}”`).join(", ")}, say what you did, e.g. “Built…”, “Cut…”, “Led…”.`,
          ...at,
        });
      if (bullets.some((b) => FIRST_PERSON.test(b))) voiceIssues.push({ id: `pronoun-${it.id}`, severity: "tip", title: `Drop “I” and “my” in “${name}”`, ...at });
      for (const b of bullets) {
        const verb = b.match(/^[A-Za-z]+/)?.[0]?.toLowerCase();
        if (verb && verb.length > 2) openers.set(verb, (openers.get(verb) ?? 0) + 1);
      }

      if (s.type === "experience" && bullets.length >= 2 && !bullets.some((b) => HAS_NUMBER.test(b)))
        impactIssues.push({
          id: `numbers-${it.id}`,
          severity: "improve",
          title: `Show results with numbers in “${name}”`,
          detail: "Team size, users, time saved, money, percentages: anything measurable.",
          ...at,
        });
    }
  }

  const voice = voiceIssues;
  for (const [verb, n] of openers)
    if (n >= 3) voice.push({ id: `repeat-${verb}`, severity: "tip", title: `${n} bullets start with “${verb[0].toUpperCase()}${verb.slice(1)}”`, detail: "Vary your verbs so each point stands out." });

  check("entries", "Entries have the basics", entryIssues);
  check("impact", "Results are measurable", impactIssues);
  check("voice", "Bullets lead with action verbs", voice);
  check("length", "Bullets are easy to scan", bulletIssues);
  check("dates", "Dates are written one way", [
    dateStyles.size > 1 && {
      id: "date-style",
      severity: "tip",
      title: "Write dates the same way everywhere",
      detail: `You mix ${[...dateStyles.keys()].filter((k) => k !== "other").join(" and ") || "several formats"}.`,
      section: [...dateStyles.values()][1].section,
      target: `item:${[...dateStyles.values()][1].item}`,
    },
  ]);

  // ── Page ─────────────────────────────────────────────────────────────
  const empty = r.sections.filter((s) => s.enabled && s.items.length > 0 && !visible.some((v) => v.id === s.id));
  check("empty", "No empty sections", [
    ...empty.map(
      (s): Issue => ({ id: `empty-${s.id}`, severity: "tip", title: `“${s.title}” has nothing to show`, detail: "Every entry is hidden or blank, so it’s left off the page.", section: s.id })
    ),
  ]);
  check("pages", "Fits on one or two pages", [
    pages > 2
      ? { id: "pages", severity: "fix", title: `Your resume runs to ${pages} pages`, detail: "Keep it to one page, two at most. Cut older or less relevant entries.", action: "fit" }
      : pages === 2 && { id: "pages", severity: "tip", title: "Your resume runs onto a second page", detail: "Fine for long careers; otherwise one page reads better.", action: "fit" },
  ]);

  const issues = checks.flatMap((c) => c.issues);
  const counts: Record<Severity, number> = { fix: 0, improve: 0, tip: 0 };
  for (const i of issues) counts[i.severity]++;
  const penalty = counts.fix * 14 + Math.min(counts.improve * 5, 45) + Math.min(counts.tip * 2, 12);
  const score = Math.max(0, Math.min(100, 100 - penalty));

  const order: Record<Severity, number> = { fix: 0, improve: 1, tip: 2 };
  return { score, checks, issues: issues.sort((a, b) => order[a.severity] - order[b.severity]), counts };
}

export function scoreLabel(score: number) {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Strong";
  if (score >= 55) return "Getting there";
  return "Needs work";
}

const SEVERITY_ORDER: Severity[] = ["fix", "improve", "tip"];

/**
 * Number the issues that point at something on the page, in the order the
 * Review tab lists them, so a marker on the page and its row share a number.
 */
export function pinnedIssues(review: Review): { issue: Issue; n: number }[] {
  return SEVERITY_ORDER.flatMap((s) => review.issues.filter((i) => i.severity === s && i.section)).map((issue, i) => ({ issue, n: i + 1 }));
}
