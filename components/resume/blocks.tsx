"use client";

import type { ResumeItem } from "@/lib/types";
import type { Tokens } from "@/lib/resume/design";
import { bulletLines, displayUrl, parseInline, toHref } from "@/lib/resume/rich-text";
import { dateRange, tagGroups, type Contact, type ViewSection } from "@/lib/resume/view";
import { usePrims, type Style } from "./primitives";

/* ─── Inline formatting ───────────────────────────────────────────────────── */
/** `color` is the surrounding text colour: links need it explicitly in the PDF. */
export function Runs({ text, color }: { text: string; color: string }) {
  const { Span, Link } = usePrims();
  return (
    <>
      {parseInline(text).map((r, i) => {
        const st: Style = { fontWeight: r.bold ? 700 : undefined, fontStyle: r.italic ? "italic" : undefined };
        return r.href ? (
          <Link key={i} href={r.href} style={{ ...st, color, textDecoration: "underline" }}>
            {r.text}
          </Link>
        ) : r.bold || r.italic ? (
          <Span key={i} style={st}>
            {r.text}
          </Span>
        ) : (
          r.text
        );
      })}
    </>
  );
}

/** One line of text → a paragraph; several → a bulleted list. */
export function Bullets({ text, t, color, size, marker = "•", markerColor }: { text?: string; t: Tokens; color: string; size?: number; marker?: string; markerColor?: string }) {
  const { Box, Text } = usePrims();
  const lines = bulletLines(text);
  const fs = size ?? t.size.body;
  if (lines.length === 0) return null;
  if (lines.length === 1 && !/^\s*[-•*]/.test(text ?? "")) {
    return (
      <Text hl={{ part: "line:0" }} style={{ marginTop: t.s(0.4), color, fontSize: fs, lineHeight: t.lh }}>
        <Runs text={lines[0]} color={color} />
      </Text>
    );
  }
  return (
    <Box style={{ marginTop: t.s(0.4), gap: t.s(0.2) }}>
      {lines.map((line, i) => (
        <Box key={i} style={{ flexDirection: "row" }}>
          <Text style={{ width: fs * 0.95, color: markerColor ?? color, fontSize: fs, lineHeight: t.lh }}>{marker}</Text>
          <Text hl={{ part: `line:${i}` }} style={{ flex: 1, color, fontSize: fs, lineHeight: t.lh }}>
            <Runs text={line} color={color} />
          </Text>
        </Box>
      ))}
    </Box>
  );
}

/* ─── Entries ─────────────────────────────────────────────────────────────── */
export interface EntryLook {
  title: string;
  sub: string;
  meta: string;
  body: string;
  marker?: string;
  /** Subtitle in italics. */
  italic?: boolean;
  /** Put dates on their own line under the title (narrow columns). */
  stack?: boolean;
  /** Hide dates (template draws them elsewhere). */
  noDate?: boolean;
  /** "Title, Subtitle" on one line instead of two. */
  inline?: boolean;
  size?: number;
}

export function Entry({ item, t, look }: { item: ResumeItem; t: Tokens; look: EntryLook }) {
  const { Box, Text, Span, Link } = usePrims();
  const date = look.noDate ? "" : dateRange(item);
  const fs = look.size ?? t.size.body;
  const small = fs * 0.9;
  const title = item.title?.trim();
  const sub = item.subtitle?.trim();
  const loc = item.location?.trim();
  const row: Style = { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 8 };

  return (
    <Box hl={{ item: item.id }} keep>
      <Box style={row}>
        <Text hl={look.inline ? undefined : { part: "title" }} style={{ flex: 1, fontSize: fs, lineHeight: t.lh, color: look.title, fontWeight: 700 }}>
          {title}
          {look.inline && sub ? (
            <Span style={{ fontWeight: 400, color: look.sub, fontStyle: look.italic ? "italic" : "normal" }}>{title ? `, ${sub}` : sub}</Span>
          ) : null}
        </Text>
        {!look.stack && (date || (look.inline && loc)) ? (
          <Text style={{ flexShrink: 0, fontSize: small, lineHeight: t.lh, color: look.meta }}>{look.inline ? [loc, date].filter(Boolean).join(" · ") : date}</Text>
        ) : null}
      </Box>
      {!look.inline && (sub || (loc && !look.stack)) ? (
        <Box style={row}>
          {sub ? (
            <Text hl={{ part: "subtitle" }} style={{ flex: 1, fontSize: small * 1.04, lineHeight: t.lh, color: look.sub, fontStyle: look.italic ? "italic" : "normal" }}>{sub}</Text>
          ) : (
            <Box style={{ flex: 1 }} />
          )}
          {loc && !look.stack ? <Text style={{ flexShrink: 0, fontSize: small, lineHeight: t.lh, color: look.meta }}>{loc}</Text> : null}
        </Box>
      ) : null}
      {look.stack && (date || loc) ? (
        <Text style={{ fontSize: small, lineHeight: t.lh, color: look.meta }}>{[date, loc].filter(Boolean).join(" · ")}</Text>
      ) : null}
      {item.url?.trim() ? (
        <Text style={{ fontSize: small, lineHeight: t.lh, color: look.meta }}>
          <Link href={toHref(item.url)} style={{ color: look.meta }}>
            {displayUrl(item.url)}
          </Link>
        </Text>
      ) : null}
      <Bullets text={item.description} t={t} color={look.body} size={fs} marker={look.marker} />
    </Box>
  );
}

/* ─── Tags (skills, interests) ────────────────────────────────────────────── */
export interface TagLook {
  mode: "text" | "chips";
  label: string;
  text: string;
  chipBg?: string;
  chipFg?: string;
  /** Rounded pill chips. */
  pill?: boolean;
  size?: number;
}

export function Tags({ section, t, look }: { section: ViewSection; t: Tokens; look: TagLook }) {
  const { Box, Text, Span } = usePrims();
  const fs = look.size ?? t.size.body;
  const groups = tagGroups(section);

  if (look.mode === "text") {
    return (
      <Box style={{ gap: t.s(0.4) }}>
        {groups.map((g) => (
          <Box key={g.id} hl={{ item: g.id }}>
            <Text style={{ fontSize: fs, lineHeight: t.lh, color: look.text }}>
              {g.label ? <Span style={{ fontWeight: 700, color: look.label }}>{`${g.label}: `}</Span> : null}
              {g.tags.join(", ")}
            </Text>
          </Box>
        ))}
      </Box>
    );
  }

  const chip = fs * 0.88;
  return (
    <Box style={{ gap: t.s(0.8) }}>
      {groups.map((g) => (
        <Box key={g.id} hl={{ item: g.id }} style={{ gap: t.s(0.4) }}>
          {g.label ? <Text style={{ fontSize: fs * 0.88, fontWeight: 700, color: look.label, lineHeight: t.lh }}>{g.label}</Text> : null}
          <Box style={{ flexDirection: "row", flexWrap: "wrap", gap: 3 }}>
            {g.tags.map((tag, i) => (
              <Box key={i} style={{ backgroundColor: look.chipBg, borderRadius: look.pill ? 20 : 2.5, paddingHorizontal: chip * 0.55, paddingVertical: chip * 0.2 }}>
                <Text style={{ fontSize: chip, lineHeight: 1.3, color: look.chipFg ?? look.text }}>{tag}</Text>
              </Box>
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

/* ─── Pairs (languages) ───────────────────────────────────────────────────── */
export function Pairs({ section, t, look, inline }: { section: ViewSection; t: Tokens; look: { title: string; sub: string; size?: number }; inline?: boolean }) {
  const { Box, Text, Span } = usePrims();
  const fs = look.size ?? t.size.body;
  if (inline) {
    return (
      <Box style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 12, rowGap: 2 }}>
        {section.items.map((it) => (
          <Box key={it.id} hl={{ item: it.id }}>
            <Text style={{ fontSize: fs, lineHeight: t.lh, color: look.title }}>
              <Span style={{ fontWeight: 700 }}>{it.title}</Span>
              {it.subtitle ? <Span style={{ color: look.sub }}>{` — ${it.subtitle}`}</Span> : null}
            </Text>
          </Box>
        ))}
      </Box>
    );
  }
  return (
    <Box style={{ gap: t.s(0.3) }}>
      {section.items.map((it) => (
        <Box key={it.id} hl={{ item: it.id }} style={{ flexDirection: "row", justifyContent: "space-between", gap: 6 }}>
          <Text hl={{ part: "title" }} style={{ fontSize: fs, lineHeight: t.lh, color: look.title, fontWeight: 700 }}>{it.title}</Text>
          {it.subtitle ? <Text hl={{ part: "subtitle" }} style={{ fontSize: fs * 0.92, lineHeight: t.lh, color: look.sub }}>{it.subtitle}</Text> : null}
        </Box>
      ))}
    </Box>
  );
}

/* ─── Whole section body, by kind ─────────────────────────────────────────── */
export interface SectionLook {
  entry: EntryLook;
  tags: TagLook;
  pairs: { title: string; sub: string; size?: number };
  pairsInline?: boolean;
  gap?: number;
}

export function SectionBody({ section, t, look }: { section: ViewSection; t: Tokens; look: SectionLook }) {
  const { Box } = usePrims();
  if (section.kind === "tags") return <Tags section={section} t={t} look={look.tags} />;
  if (section.kind === "pairs") return <Pairs section={section} t={t} look={look.pairs} inline={look.pairsInline} />;
  return (
    <Box style={{ gap: look.gap ?? t.s(1.6) }}>
      {section.items.map((it) => (
        <Entry key={it.id} item={it} t={t} look={look.entry} />
      ))}
    </Box>
  );
}

/* ─── Contacts ────────────────────────────────────────────────────────────── */
export function Contacts({
  items,
  t,
  color,
  iconColor,
  icons = true,
  stack,
  separator,
  justify = "flex-start",
  size,
}: {
  items: Contact[];
  t: Tokens;
  color: string;
  iconColor?: string;
  icons?: boolean;
  stack?: boolean;
  separator?: string;
  justify?: "flex-start" | "center" | "flex-end";
  size?: number;
}) {
  const { Box, Text, Link, Icon } = usePrims();
  const fs = size ?? t.size.small;
  return (
    <Box
      style={
        stack
          ? { gap: t.s(0.6), alignItems: justify === "flex-end" ? "flex-end" : "flex-start" }
          : { flexDirection: "row", flexWrap: "wrap", justifyContent: justify, columnGap: separator ? 5 : 10, rowGap: 2 }
      }
    >
      {items.map((c, i) => (
        <Box key={c.field} hl={{ field: c.field }} style={{ flexDirection: "row", alignItems: "center", gap: 3.5 }}>
          {separator && i > 0 ? <Text style={{ fontSize: fs, color: iconColor ?? color, lineHeight: t.lh, marginRight: 1.5 }}>{separator}</Text> : null}
          {icons ? <Icon name={c.kind} size={fs * 0.95} color={iconColor ?? color} /> : null}
          <Text style={{ fontSize: fs, color, lineHeight: t.lh, flexShrink: 1 }}>
            <Link href={c.href} style={{ color }}>
              {c.text}
            </Link>
          </Text>
        </Box>
      ))}
    </Box>
  );
}

/** Profile photo, square or round. */
export function Photo({ src, size, round = true, ring }: { src?: string; size: number; round?: boolean; ring?: string }) {
  const { Img, Box } = usePrims();
  if (!src) return null;
  return (
    <Box hl={{ field: "photo" }} style={{ width: size, height: size, borderRadius: round ? size / 2 : 4, borderWidth: ring ? 2 : 0, borderColor: ring, overflow: "hidden" }}>
      <Img src={src} style={{ width: "100%", height: "100%" }} />
    </Box>
  );
}
