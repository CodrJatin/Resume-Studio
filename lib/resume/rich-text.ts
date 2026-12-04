/**
 * Tiny inline formatting for bullet text, shared by the preview and the PDF:
 *   **bold**   *italic* or _italic_   [label](https://link)
 * Anything else is plain text. Unclosed markers are left as typed.
 */
export interface Run {
  text: string;
  bold?: boolean;
  italic?: boolean;
  href?: string;
}

const TOKEN = /(\*\*([^*]+?)\*\*)|(\*([^*\s][^*]*?)\*)|(\b_([^_]+?)_\b)|(\[([^\]]+)\]\(([^)\s]+)\))/g;

export function parseInline(src: string): Run[] {
  const runs: Run[] = [];
  let last = 0;
  for (const m of src.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) runs.push({ text: src.slice(last, at) });
    if (m[2] !== undefined) runs.push(...parseInline(m[2]).map((r) => ({ ...r, bold: true })));
    else if (m[4] !== undefined) runs.push(...parseInline(m[4]).map((r) => ({ ...r, italic: true })));
    else if (m[6] !== undefined) runs.push(...parseInline(m[6]).map((r) => ({ ...r, italic: true })));
    else if (m[8] !== undefined) runs.push({ text: m[8], href: toHref(m[9]) });
    last = at + m[0].length;
  }
  if (last < src.length) runs.push({ text: src.slice(last) });
  return runs.filter((r) => r.text.length > 0);
}

/** Text with the formatting markers removed (for checks, plain-text export). */
export const stripInline = (src: string) => parseInline(src).map((r) => r.text).join("");

/** Bullet lines of a description, with list markers people often paste ("- ", "• ") removed. */
export function bulletLines(desc?: string): string[] {
  if (!desc) return [];
  return desc
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-–•▪◦●*]\s+)/, "").trim())
    .filter(Boolean);
}

/** Turn what people type ("github.com/me", "me@x.com") into a usable link. */
export function toHref(raw: string): string | undefined {
  const v = raw.trim();
  if (!v) return undefined;
  if (/^(https?:|mailto:|tel:)/i.test(v)) return v;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`;
  if (/^\+?[\d\s().-]{7,}$/.test(v)) return `tel:${v.replace(/[^\d+]/g, "")}`;
  if (/^[\w-]+(\.[\w-]+)+/.test(v)) return `https://${v}`;
  return undefined;
}

/** "https://www.github.com/me/" → "github.com/me" */
export const displayUrl = (url: string) => url.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
