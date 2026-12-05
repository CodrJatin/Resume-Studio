/**
 * Bold, italic and links, stored as plain markers: **bold**, *italic*,
 * ***both*** and [text](url). These helpers decide what a format button acts
 * on and whether it is already on, so a click never leaves stray markers.
 */

export type FormatAction = "bold" | "italic" | "link";

export interface FormatState {
  /** What a click would act on; null when there is nothing to format. */
  target: { a: number; b: number } | null;
  bold: boolean;
  italic: boolean;
  link: boolean;
}

const isWordChar = (c: string | undefined) => !!c && !/[\s*[\]()]/.test(c);

const run = (s: string, i: number, step: 1 | -1) => {
  let n = 0;
  while (s[step === 1 ? i + n : i - 1 - n] === "*") n++;
  return n;
};

/**
 * The text a format button acts on: the selection without the spaces a
 * double-click picks up, or with nothing selected, the word under the caret.
 * Formatting stops at line ends, so a selection across lines has no target.
 */
export function formatTarget(value: string, a: number, b: number): { a: number; b: number } | null {
  if (a === b) {
    let s = a;
    let e = a;
    while (isWordChar(value[s - 1])) s--;
    while (isWordChar(value[e])) e++;
    return s < e ? { a: s, b: e } : null;
  }
  while (a < b && /\s/.test(value[a])) a++;
  while (b > a && /\s/.test(value[b - 1])) b--;
  if (a === b || value.slice(a, b).includes("\n")) return null;
  // A selection that includes its own markers ("**word**") means the text inside.
  const lead = Math.min(run(value, a, 1), Math.max(0, b - a - 1));
  const trail = Math.min(run(value, b, -1), Math.max(0, b - a - lead - 1));
  const inside = Math.min(lead, trail);
  return { a: a + inside, b: b - inside };
}

/** Same rules as parseInline: ***both***, **bold**, *italic*, [label](href). */
const TOKEN = /\*\*\*([^*]+?)\*\*\*|\*\*([^*]+?)\*\*|\*([^*\s][^*]*?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

interface Span {
  /** Where the whole token starts and ends, markers included. */
  from: number;
  to: number;
  /** The text inside. */
  a: number;
  b: number;
  marks: 0 | 1 | 2 | 3;
  link: boolean;
}

/** The formatted span (emphasis or link) on the target's line that holds the target. */
function spanAround(value: string, a: number, b: number): Span | null {
  const lineStart = value.lastIndexOf("\n", a - 1) + 1;
  const nextBreak = value.indexOf("\n", b);
  const lineEnd = nextBreak === -1 ? value.length : nextBreak;
  const line = value.slice(lineStart, lineEnd);
  for (const m of line.matchAll(TOKEN)) {
    const from = lineStart + (m.index ?? 0);
    const to = from + m[0].length;
    const marks = m[1] !== undefined ? 3 : m[2] !== undefined ? 2 : m[3] !== undefined ? 1 : 0;
    const inner = marks ? { a: from + marks, b: to - marks } : { a: from + 1, b: from + 1 + m[4].length };
    if (inner.a <= a && b <= inner.b) return { from, to, ...inner, marks, link: !marks };
  }
  return null;
}

export function formatState(value: string, a: number, b: number): FormatState {
  const target = formatTarget(value, a, b);
  if (!target) return { target: null, bold: false, italic: false, link: false };
  const span = spanAround(value, target.a, target.b);
  const marks = span?.marks ?? 0;
  return { target, bold: marks >= 2, italic: marks % 2 === 1, link: !!span?.link };
}

/**
 * Apply a format to what formatTarget picks. Inside bold or italic text the
 * whole run changes together ("**two words**" stays one piece); elsewhere the
 * word or selection is wrapped. A link wraps the text and selects the address
 * to type over; with the caret in a link already, it removes the link.
 * Returns null when there is nothing to act on.
 */
export function applyFormat(value: string, a: number, b: number, action: FormatAction): { value: string; start: number; end: number } | null {
  const t = formatTarget(value, a, b);
  if (!t) return null;
  const span = spanAround(value, t.a, t.b);
  const text = value.slice(t.a, t.b);

  if (action === "link") {
    if (span?.link) {
      const label = value.slice(span.a, span.b);
      return { value: value.slice(0, span.from) + label + value.slice(span.to), start: t.a - 1, end: t.b - 1 };
    }
    const looksLikeUrl = /^(https?:\/\/|www\.)\S+$|^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(text);
    const url = looksLikeUrl ? (/^https?:\/\//i.test(text) ? text : `https://${text}`) : "https://";
    const out = `${value.slice(0, t.a)}[${text}](${url})${value.slice(t.b)}`;
    const urlAt = t.a + text.length + 3;
    // An address still to type is selected; a finished one leaves the caret after the link.
    const after = urlAt + url.length + 1;
    return looksLikeUrl ? { value: out, start: after, end: after } : { value: out, start: urlAt, end: urlAt + url.length };
  }

  const bit = action === "bold" ? 2 : 1;
  if (span && span.marks) {
    // Flip this style for the whole run, keeping the other one.
    const marks = span.marks ^ bit;
    const m = "*".repeat(marks);
    const out = value.slice(0, span.from) + m + value.slice(span.a, span.b) + m + value.slice(span.to);
    const shift = marks - span.marks;
    return { value: out, start: t.a + shift, end: t.b + shift };
  }
  const m = "*".repeat(bit);
  return { value: value.slice(0, t.a) + m + text + m + value.slice(t.b), start: t.a + bit, end: t.b + bit };
}

/** Why a format button can't act, for its tooltip. */
export const formatHint = (action: FormatAction) =>
  action === "link" ? "Select text, or put the cursor in a word, to link it" : `Select text, or put the cursor in a word, to make it ${action}`;
