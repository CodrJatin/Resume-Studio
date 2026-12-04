import type { ResumeData } from "@/lib/types";
import { stripInline } from "./rich-text";
import { visibleSections } from "./view";

/**
 * Job-description keyword matching, done locally: pull the terms a posting
 * repeats or names (tools, skills, proper nouns), then look for each in the
 * resume. Words are compared by a rough stem so "managed" meets "managing".
 */

const STOP = new Set(
  `a about above across after again against all also am an and any are aren't as at be because been before being below between both but by can
  cannot could did do does doing don't down during each either else etc even ever every few for from further get gets getting given go goes going
  had has have having he her here hers herself him himself his how however i if in into is isn't it its itself just least less let like likely
  made make makes making many may me might more most much must my myself no nor not now of off often on once one only or other others our ours
  ourselves out over own per please rather really same shall she should so some such than that the their theirs them themselves then there these
  they this those through to too under until up upon us use used uses using very via was we well were what when where whether which while who whom
  whose why will with within without would yet you your yours yourself yourselves
  ability able abilities apply applicant applicants applications background benefits bonus candidate candidates career careers company
  competitive culture day days degree demonstrated desired due e.g eg employer employment environment equal equivalent excellent experience
  experienced experiences familiarity familiar field good great help helping highly hire hiring i.e ideal ideally include includes including
  individual join just key knowledge level location looking minimum mission new nice offer offers opportunity opportunities part people perks
  plus position preferred proficiency proficient proven qualification qualifications related relevant remote required requirement requirements
  responsibilities responsibility responsible role roles salary seeking skill skills strong success successful support team teams time title
  track record understanding want what's who's work working works world year years you'll you're we're we'll`.split(/\s+/)
);

const ALIAS: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  k8s: "kubernetes",
  postgres: "postgresql",
  "react.js": "react",
  reactjs: "react",
  nodejs: "node.js",
  "next.js": "nextjs",
  "vue.js": "vue",
  vuejs: "vue",
};

function stem(raw: string): string {
  const w = ALIAS[raw] ?? raw;
  if (/[^a-z]/.test(w)) return w;
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 4 && /(ch|sh|x|ss)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

const TOKEN = /[A-Za-z0-9][A-Za-z0-9+#./-]*[A-Za-z0-9+#]|[A-Za-z0-9]/g;

interface Tok {
  surface: string;
  lower: string;
  stem: string;
  stop: boolean;
  /** First word of a sentence or bullet, where a capital letter means nothing. */
  initial: boolean;
}

/** Split into clauses (keywords never span punctuation), then tokens. */
function clauses(text: string): Tok[][] {
  const out: Tok[][] = [];
  for (const sentence of text.split(/[\n\r!?•]+|\.(?:\s|$)/)) {
    let first = true;
    for (const clause of sentence.split(/[,;:()[\]{}|·–—"“”]+|\s-\s|^\s*-\s/)) {
      const toks = [...clause.matchAll(TOKEN)].map((m) => {
        const surface = m[0];
        const lower = surface.toLowerCase();
        const stop = STOP.has(lower) || /^\d+([.,]\d+)?[+%]?$/.test(lower) || lower.length < 2;
        const t = { surface, lower, stem: stem(lower), stop, initial: first };
        first = false;
        return t;
      });
      if (toks.length) out.push(toks);
    }
  }
  return out;
}

export interface Keyword {
  /** Stems joined by a space: the identity used for matching. */
  key: string;
  /** How the posting writes it. */
  label: string;
  matched: boolean;
}

export interface KeywordReport {
  keywords: Keyword[];
  matched: number;
  /** 0–100, weighted towards the terms the posting leans on most. */
  score: number;
}

/** Symbols or digits ("C++", "S3"), inner capitals ("GraphQL") or all caps ("AWS"). */
const special = (t: Tok) =>
  /[+#./\d]/.test(t.lower) || (t.surface !== t.lower && t.surface !== t.surface[0] + t.lower.slice(1)) || (t.surface.length > 1 && t.surface === t.surface.toUpperCase());

export function extractKeywords(jd: string, limit = 24): { key: string; label: string; weight: number }[] {
  const terms = new Map<string, { count: number; labels: Map<string, number>; bonus: number; n: number }>();
  const bump = (key: string, label: string, bonus: number, n: number) => {
    const e = terms.get(key) ?? { count: 0, labels: new Map(), bonus: 0, n };
    e.count++;
    e.bonus = Math.max(e.bonus, bonus);
    e.labels.set(label, (e.labels.get(label) ?? 0) + 1);
    terms.set(key, e);
  };

  for (const c of clauses(jd)) {
    c.forEach((t, i) => {
      if (t.stop) return;
      // Capitalised mid-sentence ("Figma", "Kubernetes") or with symbols ("C++", "Node.js"): likely a named skill.
      const named = special(t) || (!t.initial && /^[A-Z]/.test(t.surface));
      bump(t.stem, t.surface, named ? 1.5 : 0, 1);
      const next = c[i + 1];
      if (next && !next.stop) bump(`${t.stem} ${next.stem}`, `${t.surface} ${next.surface}`, 0, 2);
    });
  }

  const ranked = [...terms.entries()]
    .map(([key, e]) => {
      const label = [...e.labels.entries()].sort((a, b) => b[1] - a[1])[0][0];
      const weight = e.n === 2 ? e.count * 2.2 : e.count + e.bonus;
      return { key, label, weight, count: e.count, n: e.n, bonus: e.bonus };
    })
    // Keep what the posting repeats, or names once as a tool/skill.
    .filter((t) => (t.n === 2 ? t.count >= 2 : t.count >= 2 || t.bonus > 0))
    .sort((a, b) => b.weight - a.weight);

  // A phrase that is kept swallows its words when they never appear alone.
  const phrases = ranked.filter((t) => t.n === 2);
  const out: { key: string; label: string; weight: number }[] = [];
  for (const t of ranked) {
    if (t.n === 1) {
      const inPhrase = phrases.filter((p) => p.key.split(" ").includes(t.key)).reduce((s, p) => s + p.count, 0);
      if (inPhrase >= t.count) continue;
    }
    out.push({ key: t.key, label: t.n === 1 && /^[A-Z][a-z]+$/.test(t.label) && t.bonus === 0 ? t.label.toLowerCase() : t.label, weight: t.weight });
    if (out.length >= limit) break;
  }
  return out;
}

/** Every word and adjacent word pair on the visible resume, stemmed. */
export function resumeTerms(r: ResumeData): Set<string> {
  const p = r.personalInfo;
  const parts = [p.headline, stripInline(p.summary)];
  for (const s of visibleSections(r)) {
    parts.push(s.title);
    for (const it of s.items) parts.push(it.title ?? "", it.subtitle ?? "", it.location ?? "", stripInline(it.description ?? ""));
  }
  const set = new Set<string>();
  for (const c of clauses(parts.join("\n"))) {
    c.forEach((t, i) => {
      set.add(t.stem);
      const next = c[i + 1];
      if (next) set.add(`${t.stem} ${next.stem}`);
    });
  }
  return set;
}

export function matchKeywords(r: ResumeData, jd: string): KeywordReport {
  const wanted = extractKeywords(jd);
  const have = resumeTerms(r);
  const keywords = wanted.map((k) => ({ key: k.key, label: k.label, matched: have.has(k.key) }));
  const total = wanted.reduce((s, k) => s + k.weight, 0);
  const got = wanted.reduce((s, k) => s + (have.has(k.key) ? k.weight : 0), 0);
  return {
    keywords,
    matched: keywords.filter((k) => k.matched).length,
    score: total ? Math.round((got / total) * 100) : 0,
  };
}
