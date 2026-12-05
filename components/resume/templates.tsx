"use client";

import type { ResumeData } from "@/lib/types";
import { mix, onColor, templateDef, tokens, type Tokens } from "@/lib/resume/design";
import { contacts, dateRange, initials, tagGroups, visibleSections, type ViewSection } from "@/lib/resume/view";
import { displayUrl, toHref } from "@/lib/resume/rich-text";
import { Bullets, Contacts, Entry, Photo, Runs, SectionBody, type SectionLook } from "./blocks";
import { usePrims, type Style } from "./primitives";

/* ─── Shared bits ─────────────────────────────────────────────────────────── */
const basePage = (t: Tokens, extra?: Style): Style => ({
  fontFamily: t.font,
  fontSize: t.size.body,
  color: t.body,
  lineHeight: t.lh,
  backgroundColor: "#ffffff",
  paddingTop: t.margin,
  paddingBottom: t.margin,
  paddingHorizontal: t.margin,
  ...extra,
});

const justifyFor = (a: Tokens["align"]) => (a === "center" ? "center" : a === "right" ? "flex-end" : "flex-start");

/** A heading kept with what follows it, wrapping the section's body. */
function Section({
  id,
  heading,
  children,
  gap,
}: {
  id: string;
  heading: React.ReactNode;
  children: React.ReactNode;
  gap: number;
}) {
  const { Box } = usePrims();
  return (
    <Box hl={{ sec: id }} style={{ gap }}>
      {heading}
      {children}
    </Box>
  );
}

function Summary({ text, t, color, size }: { text: string; t: Tokens; color: string; size?: number }) {
  const { Text } = usePrims();
  return (
    <Text hl={{ field: "summary" }} style={{ color, fontSize: size ?? t.size.body, lineHeight: t.lh }}>
      <Runs text={text} color={color} />
    </Text>
  );
}

const lookFor = (t: Tokens, over?: Partial<Omit<SectionLook, "entry">> & { entry?: Partial<SectionLook["entry"]> }): SectionLook => ({
  entry: { title: t.ink, sub: t.body, meta: t.muted, body: t.body, italic: true, ...over?.entry },
  tags: over?.tags ?? { mode: "text", label: t.ink, text: t.body },
  pairs: over?.pairs ?? { title: t.ink, sub: t.muted },
  pairsInline: over?.pairsInline ?? true,
  gap: over?.gap,
});

/* ==========================================================================
   1. CLASSIC — ruled headings, centred-or-aligned header
   ========================================================================== */
function Classic({ r }: { r: ResumeData }) {
  const { Page, Box, Text } = usePrims();
  const t = tokens(r);
  const info = r.personalInfo;
  const align = t.align;
  const look = lookFor(t);

  const heading = (title: string) => (
    <Text
      guard={50}
      style={{
        fontSize: t.size.h,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: 0.8,
        color: t.accent,
        borderBottomWidth: 0.75,
        borderBottomColor: t.accent,
        paddingBottom: 2,
      }}
    >
      {title}
    </Text>
  );

  return (
    <Page size={t.page} style={basePage(t)}>
      <Box hl={{ sec: "personal" }} style={{ textAlign: align, borderBottomWidth: 1.5, borderBottomColor: t.ink, paddingBottom: t.s(1.6), marginBottom: t.s(2.4), gap: t.s(0.5) }}>
        <Text hl={{ field: "name" }} style={{ fontSize: t.size.name, fontWeight: 700, color: t.ink, letterSpacing: 1, textTransform: "uppercase", lineHeight: 1.15 }}>
          {info.name || "Your Name"}
        </Text>
        {info.headline ? (
          <Text hl={{ field: "headline" }} style={{ fontSize: t.size.body * 1.1, color: t.accent }}>
            {info.headline}
          </Text>
        ) : null}
        <Contacts items={contacts(info)} t={t} color={t.body} iconColor={t.faint} icons={false} separator="•" justify={justifyFor(align)} />
      </Box>

      <Box style={{ gap: t.s(2.4) }}>
        {info.summary ? (
          <Section id="personal" gap={t.s(1)} heading={heading("Summary")}>
            <Summary text={info.summary} t={t} color={t.body} />
          </Section>
        ) : null}
        {visibleSections(r).map((s) => (
          <Section key={s.id} id={s.id} gap={t.s(1)} heading={heading(s.title)}>
            <SectionBody section={s} t={t} look={look} />
          </Section>
        ))}
      </Box>
    </Page>
  );
}

/* ==========================================================================
   2. MODERN — accent sidebar
   ========================================================================== */
function SidebarLayout({
  r,
  t,
  width,
  side,
  main,
}: {
  r: ResumeData;
  t: Tokens;
  width: number;
  side: React.ReactNode;
  main: React.ReactNode;
}) {
  const { Page, Box } = usePrims();
  return (
    <Page size={t.page} style={basePage(t, { paddingHorizontal: 0 })}>
      <Box fixed style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: `${width}%`, backgroundColor: r.themeColor }} />
      <Box style={{ flexDirection: "row", flexGrow: 1 }}>
        <Box onDark style={{ width: `${width}%`, paddingHorizontal: t.margin * 0.6, gap: t.s(2.6) }}>
          {side}
        </Box>
        <Box style={{ width: `${100 - width}%`, paddingHorizontal: t.margin * 0.75, gap: t.s(2.6) }}>{main}</Box>
      </Box>
    </Page>
  );
}

function sideColors(accent: string) {
  const fg = onColor(accent);
  const dark = fg === "#ffffff";
  return {
    fg,
    soft: mix(accent, fg, dark ? 0.82 : 0.72),
    faint: mix(accent, fg, dark ? 0.62 : 0.5),
    rule: mix(accent, fg, dark ? 0.25 : 0.2),
    chip: mix(accent, fg, dark ? 0.18 : 0.12),
  };
}

function sideLook(t: Tokens, c: ReturnType<typeof sideColors>, chips: SectionLook["tags"]): SectionLook {
  return {
    entry: { title: c.fg, sub: c.soft, meta: c.faint, body: c.soft, stack: true, size: t.size.small },
    tags: chips,
    pairs: { title: c.fg, sub: c.soft, size: t.size.small },
    pairsInline: false,
    gap: t.s(1.2),
  };
}

function Modern({ r }: { r: ResumeData }) {
  const { Text, Box } = usePrims();
  const t = tokens(r);
  const info = r.personalInfo;
  const c = sideColors(r.themeColor);
  const all = visibleSections(r);
  const side = all.filter((s) => s.side);
  const main = all.filter((s) => !s.side);
  const look = lookFor(t);
  const sLook = sideLook(t, c, { mode: "chips", label: c.fg, text: c.fg, chipBg: c.chip, chipFg: c.fg, size: t.size.small });

  const sideHeading = (title: string) => (
    <Text guard={40} style={{ fontSize: t.size.tiny, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, color: c.fg, borderBottomWidth: 0.75, borderBottomColor: c.rule, paddingBottom: 3 }}>
      {title}
    </Text>
  );
  const mainHeading = (title: string) => (
    <Text guard={50} style={{ fontSize: t.size.h, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, color: t.accent, borderBottomWidth: 1.5, borderBottomColor: t.accent, paddingBottom: 3 }}>
      {title}
    </Text>
  );

  return (
    <SidebarLayout
      r={r}
      t={t}
      width={34}
      side={
        <>
          <Box hl={{ sec: "personal" }} style={{ gap: t.s(1) }}>
            <Photo src={info.photo} size={t.size.body * 7} ring={c.rule} />
            <Text hl={{ field: "name" }} style={{ fontSize: t.size.name * 0.78, fontWeight: 700, color: c.fg, lineHeight: 1.15 }}>
              {info.name || "Your Name"}
            </Text>
            {info.headline ? (
              <Text hl={{ field: "headline" }} style={{ fontSize: t.size.small, color: c.soft }}>
                {info.headline}
              </Text>
            ) : null}
          </Box>
          <Section id="personal" gap={t.s(1)} heading={sideHeading("Contact")}>
            <Contacts items={contacts(info)} t={t} color={c.fg} iconColor={c.faint} stack />
          </Section>
          {side.map((s) => (
            <Section key={s.id} id={s.id} gap={t.s(1)} heading={sideHeading(s.title)}>
              <SectionBody section={s} t={t} look={sLook} />
            </Section>
          ))}
        </>
      }
      main={
        <>
          {info.summary ? (
            <Section id="personal" gap={t.s(1.2)} heading={mainHeading("Profile")}>
              <Summary text={info.summary} t={t} color={t.body} />
            </Section>
          ) : null}
          {main.map((s) => (
            <Section key={s.id} id={s.id} gap={t.s(1.2)} heading={mainHeading(s.title)}>
              <SectionBody section={s} t={t} look={look} />
            </Section>
          ))}
        </>
      }
    />
  );
}

/* ==========================================================================
   3. MINIMAL — headings in a left gutter, lots of air
   ========================================================================== */
function Minimal({ r }: { r: ResumeData }) {
  const { Page, Box, Text } = usePrims();
  const t = tokens(r);
  const info = r.personalInfo;
  const look = lookFor(t, { entry: { inline: true, italic: false, sub: t.muted } });

  const row = (id: string, title: string, body: React.ReactNode) => (
    <Box key={id} hl={{ sec: id }} style={{ flexDirection: "row", gap: 14, borderTopWidth: 0.75, borderTopColor: t.rule, paddingTop: t.s(1.6) }}>
      <Text guard={40} style={{ width: "21%", fontSize: t.size.tiny, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, color: t.accent, lineHeight: t.lh * 1.15 }}>
        {title}
      </Text>
      <Box style={{ flex: 1 }}>{body}</Box>
    </Box>
  );

  return (
    <Page size={t.page} style={basePage(t, { paddingHorizontal: t.margin * 1.15 })}>
      <Box hl={{ sec: "personal" }} style={{ textAlign: t.align, gap: t.s(0.6), marginBottom: t.s(2.6) }}>
        <Text hl={{ field: "name" }} style={{ fontSize: t.size.name * 1.05, color: t.ink, lineHeight: 1.1, letterSpacing: -0.3 }}>
          {info.name || "Your Name"}
        </Text>
        {info.headline ? (
          <Text hl={{ field: "headline" }} style={{ fontSize: t.size.body * 1.1, color: t.muted }}>
            {info.headline}
          </Text>
        ) : null}
        <Contacts items={contacts(info)} t={t} color={t.muted} icons={false} justify={justifyFor(t.align)} />
      </Box>
      <Box style={{ gap: t.s(2) }}>
        {info.summary ? row("personal", "Profile", <Summary text={info.summary} t={t} color={t.body} />) : null}
        {visibleSections(r).map((s) => row(s.id, s.title, <SectionBody section={s} t={t} look={look} />))}
      </Box>
    </Page>
  );
}

/* ==========================================================================
   4. PROFESSIONAL — dark banner, accent rule, left-bar headings
   ========================================================================== */
function Professional({ r }: { r: ResumeData }) {
  const { Page, Box, Text } = usePrims();
  const t = tokens(r);
  const info = r.personalInfo;
  const banner = "#111827";
  const lightAccent = mix(r.themeColor, "#ffffff", 0.45);
  const look = lookFor(t, { tags: { mode: "chips", label: t.ink, text: t.body, chipBg: "#f1f5f9", chipFg: "#334155", size: t.size.small } });

  const heading = (title: string) => (
    <Text guard={50} style={{ fontSize: t.size.h, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, color: t.ink, borderLeftWidth: 3, borderLeftColor: t.accent, paddingLeft: 6 }}>
      {title}
    </Text>
  );

  return (
    <Page size={t.page} style={basePage(t)}>
      <Box
        hl={{ sec: "personal" }}
        onDark
        style={{
          marginTop: -t.margin,
          marginHorizontal: -t.margin,
          paddingHorizontal: t.margin,
          paddingVertical: t.margin * 0.8,
          backgroundColor: banner,
          borderBottomWidth: 3,
          borderBottomColor: t.accent,
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
        }}
      >
        <Photo src={info.photo} size={t.size.body * 6.4} ring={lightAccent} />
        <Box style={{ flex: 1, gap: t.s(0.6) }}>
          <Text hl={{ field: "name" }} style={{ fontSize: t.size.name * 0.95, fontWeight: 700, color: "#ffffff", textTransform: "uppercase", letterSpacing: 1, lineHeight: 1.1 }}>
            {info.name || "Your Name"}
          </Text>
          {info.headline ? (
            <Text hl={{ field: "headline" }} style={{ fontSize: t.size.body * 1.05, color: lightAccent }}>
              {info.headline}
            </Text>
          ) : null}
          <Contacts items={contacts(info)} t={t} color="#e2e8f0" iconColor="#94a3b8" />
        </Box>
      </Box>
      <Box style={{ gap: t.s(2.4), marginTop: t.s(3) }}>
        {info.summary ? (
          <Section id="personal" gap={t.s(1.2)} heading={heading("Professional summary")}>
            <Summary text={info.summary} t={t} color={t.body} />
          </Section>
        ) : null}
        {visibleSections(r).map((s) => (
          <Section key={s.id} id={s.id} gap={t.s(1.2)} heading={heading(s.title)}>
            <SectionBody section={s} t={t} look={look} />
          </Section>
        ))}
      </Box>
    </Page>
  );
}

/* ==========================================================================
   5. CREATIVE — accent sidebar with monogram, railed entries
   ========================================================================== */
function Railed({ s, t, look, dot }: { s: ViewSection; t: Tokens; look: SectionLook; dot: string }) {
  const { Box } = usePrims();
  if (s.kind !== "entries") return <SectionBody section={s} t={t} look={look} />;
  const r = 3;
  return (
    <Box style={{ borderLeftWidth: 1, borderLeftColor: t.rule, marginLeft: r, paddingLeft: 12, gap: t.s(1.8) }}>
      {s.items.map((it) => (
        <Box key={it.id}>
          <Box style={{ position: "absolute", left: -12 - r - 0.5, top: t.size.body * 0.42, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: dot }} />
          <Entry item={it} t={t} look={look.entry} />
        </Box>
      ))}
    </Box>
  );
}

function Creative({ r }: { r: ResumeData }) {
  const { Box, Text } = usePrims();
  const t = tokens(r);
  const info = r.personalInfo;
  const c = sideColors(r.themeColor);
  const all = visibleSections(r);
  const side = all.filter((s) => s.side);
  const main = all.filter((s) => !s.side);
  const look = lookFor(t);
  const sLook = sideLook(t, c, { mode: "chips", label: c.fg, text: r.themeColor, chipBg: "#ffffff", chipFg: mix(r.themeColor, "#000000", 0.35), pill: true, size: t.size.small });
  const mono = t.size.body * 6.2;

  const sideHeading = (title: string) => (
    <Text guard={40} style={{ fontSize: t.size.tiny, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.4, color: c.soft }}>
      {title}
    </Text>
  );
  const mainHeading = (title: string) => (
    <Text guard={50} style={{ fontSize: t.size.h, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.4, color: t.accent }}>
      {title}
    </Text>
  );

  return (
    <SidebarLayout
      r={r}
      t={t}
      width={33}
      side={
        <>
          <Box hl={{ sec: "personal" }} style={{ alignItems: "center", gap: t.s(1.4) }}>
            {info.photo ? (
              <Photo src={info.photo} size={mono} ring={c.rule} />
            ) : (
              <Box style={{ width: mono, height: mono, borderRadius: mono / 2, borderWidth: 2, borderColor: c.rule, backgroundColor: c.chip, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: mono * 0.36, fontWeight: 700, color: c.fg, lineHeight: 1 }}>{initials(info.name)}</Text>
              </Box>
            )}
            <Box style={{ alignSelf: "stretch", backgroundColor: c.chip, borderRadius: 6, padding: 9 }}>
              <Contacts items={contacts(info)} t={t} color={c.fg} iconColor={c.faint} stack />
            </Box>
          </Box>
          {side.map((s) => (
            <Section key={s.id} id={s.id} gap={t.s(1)} heading={sideHeading(s.title)}>
              <SectionBody section={s} t={t} look={sLook} />
            </Section>
          ))}
        </>
      }
      main={
        <>
          <Box hl={{ sec: "personal" }} style={{ gap: t.s(0.8) }}>
            <Text hl={{ field: "name" }} style={{ fontSize: t.size.name * 1.1, fontWeight: 700, color: t.ink, lineHeight: 1.05, letterSpacing: -0.4 }}>
              {info.name || "Your Name"}
            </Text>
            {info.headline ? (
              <Text hl={{ field: "headline" }} style={{ fontSize: t.size.body * 1.15, fontWeight: 700, color: t.accent }}>
                {info.headline}
              </Text>
            ) : null}
            {info.summary ? <Summary text={info.summary} t={t} color={t.body} /> : null}
          </Box>
          {main.map((s) => (
            <Section key={s.id} id={s.id} gap={t.s(1.2)} heading={mainHeading(s.title)}>
              <Railed s={s} t={t} look={look} dot={r.themeColor} />
            </Section>
          ))}
        </>
      }
    />
  );
}

/* ==========================================================================
   6. COMPACT — dense, two-column header
   ========================================================================== */
function Compact({ r }: { r: ResumeData }) {
  const { Page, Box, Text } = usePrims();
  const t = tokens({ ...r, fontSize: r.fontSize * 0.93, spacing: r.spacing * 0.72, margin: r.margin * 0.75 });
  const info = r.personalInfo;
  const look = lookFor(t, { entry: { inline: true, italic: false, sub: t.muted }, gap: t.s(1.2) });

  const heading = (title: string) => (
    <Text guard={40} style={{ fontSize: t.size.small, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, color: t.accent, borderBottomWidth: 0.6, borderBottomColor: t.accent, paddingBottom: 1.5 }}>
      {title}
    </Text>
  );

  return (
    <Page size={t.page} style={basePage(t)}>
      <Box hl={{ sec: "personal" }} style={{ flexDirection: "row", justifyContent: "space-between", gap: 16, borderBottomWidth: 0.75, borderBottomColor: t.rule, paddingBottom: t.s(1.4), marginBottom: t.s(2) }}>
        <Box style={{ flex: 1, gap: t.s(0.5) }}>
          <Text hl={{ field: "name" }} style={{ fontSize: t.size.name * 0.85, fontWeight: 700, color: t.ink, textTransform: "uppercase", letterSpacing: 0.4, lineHeight: 1.1 }}>
            {info.name || "Your Name"}
          </Text>
          {info.headline ? (
            <Text hl={{ field: "headline" }} style={{ fontSize: t.size.body, color: t.accent, fontWeight: 700 }}>
              {info.headline}
            </Text>
          ) : null}
          {info.summary ? <Summary text={info.summary} t={t} color={t.body} size={t.size.small} /> : null}
        </Box>
        <Box style={{ width: "34%" }}>
          <Contacts items={contacts(info)} t={t} color={t.body} iconColor={t.faint} stack justify="flex-end" size={t.size.tiny * 1.05} />
        </Box>
      </Box>
      <Box style={{ gap: t.s(2) }}>
        {visibleSections(r).map((s) => (
          <Section key={s.id} id={s.id} gap={t.s(0.9)} heading={heading(s.title)}>
            <SectionBody section={s} t={t} look={look} />
          </Section>
        ))}
      </Box>
    </Page>
  );
}

/* ==========================================================================
   7. EXECUTIVE — centred serif, flanked headings
   ========================================================================== */
function Executive({ r }: { r: ResumeData }) {
  const { Page, Box, Text } = usePrims();
  const t = tokens(r);
  const info = r.personalInfo;
  const look = lookFor(t, { entry: { sub: t.ink } });

  const heading = (title: string) => (
    <Box guard={50} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Box style={{ flex: 1, borderTopWidth: 0.6, borderTopColor: t.accent }} />
      <Text style={{ fontSize: t.size.h * 1.02, textTransform: "uppercase", letterSpacing: 2.2, color: t.accent, fontWeight: 700 }}>{title}</Text>
      <Box style={{ flex: 1, borderTopWidth: 0.6, borderTopColor: t.accent }} />
    </Box>
  );

  return (
    <Page size={t.page} style={basePage(t, { paddingHorizontal: t.margin * 1.1 })}>
      <Box hl={{ sec: "personal" }} style={{ alignItems: "center", textAlign: "center", gap: t.s(0.7), marginBottom: t.s(2.6) }}>
        <Text hl={{ field: "name" }} style={{ fontSize: t.size.name * 1.05, color: t.ink, letterSpacing: 3, textTransform: "uppercase", lineHeight: 1.1 }}>
          {info.name || "Your Name"}
        </Text>
        {info.headline ? (
          <Text hl={{ field: "headline" }} style={{ fontSize: t.size.body * 1.05, color: t.muted, fontStyle: "italic" }}>
            {info.headline}
          </Text>
        ) : null}
        <Box style={{ width: 48, borderTopWidth: 1, borderTopColor: t.accent, marginVertical: t.s(0.4) }} />
        <Contacts items={contacts(info)} t={t} color={t.body} iconColor={t.faint} icons={false} separator="|" justify="center" />
      </Box>
      <Box style={{ gap: t.s(2.4) }}>
        {info.summary ? (
          <Section id="personal" gap={t.s(1.2)} heading={heading("Profile")}>
            <Summary text={info.summary} t={t} color={t.body} />
          </Section>
        ) : null}
        {visibleSections(r).map((s) => (
          <Section key={s.id} id={s.id} gap={t.s(1.2)} heading={heading(s.title)}>
            <SectionBody section={s} t={t} look={look} />
          </Section>
        ))}
      </Box>
    </Page>
  );
}

/* ==========================================================================
   8. TIMELINE — dates on a rail to the left of every entry
   ========================================================================== */
function Timeline({ r }: { r: ResumeData }) {
  const { Page, Box, Text } = usePrims();
  const t = tokens(r);
  const info = r.personalInfo;
  const look = lookFor(t, { entry: { noDate: true } });
  const dot = 3;
  const col = "19%";

  const heading = (title: string) => (
    <Box guard={50} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Text style={{ fontSize: t.size.h, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: t.accent }}>{title}</Text>
      <Box style={{ flex: 1, borderTopWidth: 0.75, borderTopColor: t.rule }} />
    </Box>
  );

  const body = (s: ViewSection) =>
    s.kind !== "entries" ? (
      <Box style={{ flexDirection: "row" }}>
        <Box style={{ width: col }} />
        <Box style={{ flex: 1, paddingLeft: 14 }}>
          <SectionBody section={s} t={t} look={look} />
        </Box>
      </Box>
    ) : (
      <Box style={{ gap: 0 }}>
        {s.items.map((it, i) => (
          <Box key={it.id} style={{ flexDirection: "row" }}>
            <Text style={{ width: col, fontSize: t.size.small, color: t.muted, lineHeight: t.lh, paddingTop: 0.5, paddingRight: 8 }}>{dateRange(it)}</Text>
            <Box style={{ flex: 1, borderLeftWidth: 1, borderLeftColor: t.rule, paddingLeft: 14, paddingBottom: i === s.items.length - 1 ? 0 : t.s(1.8) }}>
              <Box style={{ position: "absolute", left: -dot - 0.5, top: t.size.body * 0.42, width: dot * 2, height: dot * 2, borderRadius: dot, backgroundColor: t.accent }} />
              <Entry item={it} t={t} look={look.entry} />
            </Box>
          </Box>
        ))}
      </Box>
    );

  return (
    <Page size={t.page} style={basePage(t)}>
      <Box hl={{ sec: "personal" }} style={{ flexDirection: t.align === "right" ? "row-reverse" : "row", alignItems: "center", gap: 16, marginBottom: t.s(2.6) }}>
        {t.align !== "center" ? <Photo src={info.photo} size={t.size.body * 6} /> : null}
        <Box style={{ flex: 1, gap: t.s(0.6), textAlign: t.align, alignItems: justifyFor(t.align) }}>
          {t.align === "center" ? <Photo src={info.photo} size={t.size.body * 6} /> : null}
          <Text hl={{ field: "name" }} style={{ fontSize: t.size.name, fontWeight: 700, color: t.ink, lineHeight: 1.1, letterSpacing: -0.3 }}>
            {info.name || "Your Name"}
          </Text>
          {info.headline ? (
            <Text hl={{ field: "headline" }} style={{ fontSize: t.size.body * 1.12, color: t.accent, fontWeight: 700 }}>
              {info.headline}
            </Text>
          ) : null}
          <Contacts items={contacts(info)} t={t} color={t.body} iconColor={t.accent} justify={justifyFor(t.align)} />
        </Box>
      </Box>
      <Box style={{ gap: t.s(2.4) }}>
        {info.summary ? (
          <Section id="personal" gap={t.s(1.2)} heading={heading("Profile")}>
            <Summary text={info.summary} t={t} color={t.body} />
          </Section>
        ) : null}
        {visibleSections(r).map((s) => (
          <Section key={s.id} id={s.id} gap={t.s(1.2)} heading={heading(s.title)}>
            {body(s)}
          </Section>
        ))}
      </Box>
    </Page>
  );
}

/* ==========================================================================
   9. MERIDIAN — open header with a contact column, ruled two-column body,
      experience on a dotted rail
   ========================================================================== */
const PRIMARY_IS_ORG = new Set(["experience", "volunteering"]);

/** Narrow-column entry: dates first, then title and detail stacked. */
function MeridianSideEntry({ it, t }: { it: ViewSection["items"][number]; t: Tokens }) {
  const { Box, Text, Link } = usePrims();
  const date = dateRange(it);
  const fs = t.size.small;
  return (
    <Box hl={{ item: it.id }} keep style={{ gap: 0.5 }}>
      {date ? <Text style={{ fontSize: fs, lineHeight: t.lh, color: t.ink }}>{date}</Text> : null}
      {it.subtitle?.trim() && it.title?.trim() ? (
        <Text hl={{ part: "subtitle" }} style={{ fontSize: fs, lineHeight: t.lh, color: t.ink, fontWeight: 700 }}>{it.subtitle}</Text>
      ) : null}
      <Text hl={{ part: it.title?.trim() ? "title" : "subtitle" }} style={{ fontSize: fs, lineHeight: t.lh, color: it.subtitle?.trim() && it.title?.trim() ? t.muted : t.ink, fontWeight: it.subtitle?.trim() && it.title?.trim() ? 400 : 700 }}>
        {it.title?.trim() || it.subtitle}
      </Text>
      {it.location?.trim() ? <Text style={{ fontSize: fs, lineHeight: t.lh, color: t.muted }}>{it.location}</Text> : null}
      {it.url?.trim() ? (
        <Text style={{ fontSize: fs, lineHeight: t.lh, color: t.muted }}>
          <Link href={toHref(it.url)} style={{ color: t.muted }}>
            {displayUrl(it.url)}
          </Link>
        </Text>
      ) : null}
      <Bullets text={it.description} t={t} color={t.body} size={fs} markerColor={t.muted} />
    </Box>
  );
}

function Meridian({ r }: { r: ResumeData }) {
  const { Page, Box, Text, Span } = usePrims();
  const t = tokens(r);
  const info = r.personalInfo;
  const all = visibleSections(r);
  const left = all.filter((s) => s.side);
  const right = all.filter((s) => !s.side);
  const leftW = "33%";
  const gutter = t.margin * 0.6;
  const dot = 2.6;

  const heading = (title: string) => (
    <Text guard={40} style={{ fontSize: t.size.body * 1.12, fontWeight: 700, color: t.ink, letterSpacing: -0.1 }}>
      {title}
    </Text>
  );

  // Sections in a column are separated by hairlines, like the header.
  const stack = (sections: ViewSection[], render: (s: ViewSection) => React.ReactNode) =>
    sections.map((s, i) => (
      <Box key={s.id} style={i > 0 ? { borderTopWidth: 0.75, borderTopColor: t.rule, paddingTop: t.s(1.8) } : undefined}>
        <Section id={s.id} gap={t.s(1.1)} heading={heading(s.title)}>
          {render(s)}
        </Section>
      </Box>
    ));

  const sideBody = (s: ViewSection) => {
    if (s.kind === "entries")
      return (
        <Box style={{ gap: t.s(1.3) }}>
          {s.items.map((it) => (
            <MeridianSideEntry key={it.id} it={it} t={t} />
          ))}
        </Box>
      );
    if (s.kind === "pairs")
      return (
        <Box style={{ gap: t.s(0.35) }}>
          {s.items.map((it) => (
            <Box key={it.id} hl={{ item: it.id }} style={{ flexDirection: "row", justifyContent: "space-between", gap: 6 }}>
              <Text hl={{ part: "title" }} style={{ fontSize: t.size.small, lineHeight: t.lh, color: t.ink }}>{it.title}</Text>
              {it.subtitle ? <Text hl={{ part: "subtitle" }} style={{ fontSize: t.size.small, lineHeight: t.lh, color: t.muted }}>{it.subtitle}</Text> : null}
            </Box>
          ))}
        </Box>
      );
    // Tags as a bulleted list, one per line, grouped under their label.
    return (
      <Box style={{ gap: t.s(0.9) }}>
        {tagGroups(s).map((g) => (
          <Box key={g.id} hl={{ item: g.id }} style={{ gap: t.s(0.25) }}>
            {g.label ? <Text style={{ fontSize: t.size.small, lineHeight: t.lh, color: t.ink, fontWeight: 700 }}>{g.label}</Text> : null}
            {g.tags.map((tag, i) => (
              <Box key={i} style={{ flexDirection: "row" }}>
                <Text style={{ width: t.size.small * 1.05, fontSize: t.size.small, lineHeight: t.lh, color: t.muted }}>•</Text>
                <Text style={{ flex: 1, fontSize: t.size.small, lineHeight: t.lh, color: t.ink }}>{tag}</Text>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    );
  };

  const mainBody = (s: ViewSection) => {
    if (s.kind !== "entries") return <SectionBody section={s} t={t} look={lookFor(t, { tags: { mode: "text", label: t.ink, text: t.body } })} />;
    const orgFirst = PRIMARY_IS_ORG.has(s.type);
    return (
      <Box style={{ marginLeft: dot }}>
        {s.items.map((it, i) => {
          const a = (orgFirst ? it.subtitle || it.title : it.title || it.subtitle)?.trim();
          const b = (orgFirst ? (it.subtitle ? it.title : "") : it.title ? it.subtitle : "")?.trim();
          const meta = [dateRange(it), it.location?.trim()].filter(Boolean).join("  ·  ");
          return (
            <Box
              key={it.id}
              hl={{ item: it.id }}
              keep
              style={{ borderLeftWidth: 0.75, borderLeftColor: t.rule, paddingLeft: t.size.body * 1.5, paddingBottom: i === s.items.length - 1 ? 0 : t.s(1.7) }}
            >
              <Box style={{ position: "absolute", left: -dot - 0.4, top: t.size.body * t.lh * 0.5 - dot, width: dot * 2, height: dot * 2, borderRadius: dot, backgroundColor: t.accent }} />
              {a ? <Text hl={{ part: (orgFirst ? it.subtitle?.trim() : !it.title?.trim()) ? "subtitle" : "title" }} style={{ fontSize: t.size.body, lineHeight: t.lh, color: t.ink, fontWeight: 700 }}>{a}</Text> : null}
              {b ? <Text hl={{ part: orgFirst ? "title" : "subtitle" }} style={{ fontSize: t.size.body, lineHeight: t.lh, color: t.body }}>{b}</Text> : null}
              {meta ? <Text style={{ fontSize: t.size.small, lineHeight: t.lh, color: t.muted }}>{meta}</Text> : null}
              {it.url?.trim() ? (
                <Text style={{ fontSize: t.size.small, lineHeight: t.lh, color: t.muted }}>
                  <Span>{displayUrl(it.url)}</Span>
                </Text>
              ) : null}
              <Bullets text={it.description} t={t} color={t.body} markerColor={t.muted} />
            </Box>
          );
        })}
      </Box>
    );
  };

  const items = contacts(info);

  return (
    <Page size={t.page} style={basePage(t, { paddingHorizontal: 0, paddingTop: 0 })}>
      {/* Header: name, headline and summary beside a contact column, closed by a full-width rule. */}
      <Box
        hl={{ sec: "personal" }}
        style={{ flexDirection: "row", gap: gutter * 1.5, paddingHorizontal: t.margin, paddingTop: t.margin, paddingBottom: t.s(2.2), borderBottomWidth: 0.75, borderBottomColor: t.rule }}
      >
        <Box style={{ flex: 1, gap: t.s(0.5) }}>
          <Text hl={{ field: "name" }} style={{ fontSize: t.size.name * 1.12, color: t.ink, lineHeight: 1.08, letterSpacing: -0.6 }}>
            {info.name || "Your Name"}
          </Text>
          {info.headline ? (
            <Text hl={{ field: "headline" }} style={{ fontSize: t.size.body * 1.08, color: t.muted }}>
              {info.headline}
            </Text>
          ) : null}
          {info.summary ? (
            <Box style={{ marginTop: t.s(0.9) }}>
              <Summary text={info.summary} t={t} color={t.muted} size={t.size.small} />
            </Box>
          ) : null}
        </Box>
        {items.length ? (
          <Box style={{ width: "31%", gap: t.s(0.8) }}>
            <Text style={{ fontSize: t.size.body * 1.05, fontWeight: 700, color: t.ink }}>Contact</Text>
            <Contacts items={items} t={t} color={t.ink} iconColor={t.accent} stack />
          </Box>
        ) : null}
      </Box>

      {/* Body: a narrow column and a wide one, split by a hairline that runs to the foot of the page. */}
      <Box style={{ flexDirection: "row", flexGrow: 1 }}>
        <Box style={{ width: leftW, paddingLeft: t.margin, paddingRight: gutter, paddingTop: t.s(2.2), gap: t.s(1.8), borderRightWidth: 0.75, borderRightColor: t.rule }}>
          {stack(left, sideBody)}
        </Box>
        <Box style={{ flex: 1, paddingLeft: gutter, paddingRight: t.margin, paddingTop: t.s(2.2), gap: t.s(1.8) }}>{stack(right, mainBody)}</Box>
      </Box>
    </Page>
  );
}

/* ─── Dispatcher ──────────────────────────────────────────────────────────── */
const TEMPLATE_COMPONENTS = {
  classic: Classic,
  modern: Modern,
  minimal: Minimal,
  professional: Professional,
  creative: Creative,
  compact: Compact,
  executive: Executive,
  timeline: Timeline,
  meridian: Meridian,
} as const;

/** Renders the resume's page(s) with whatever primitives are provided. */
export function ResumeDocumentBody({ r }: { r: ResumeData }) {
  const Template = TEMPLATE_COMPONENTS[templateDef(r.template).id];
  return <Template r={r} />;
}
