"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bold, Italic, Link2 } from "lucide-react";

import { cn } from "@/lib/utils";

/* ─── One editable line ─────────────────────────────────────────────────── */

/** The small dark bar the studio shows over the line you're typing in. Decorative here. */
function FormatBar() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 flex items-center gap-0.5 rounded-lg bg-black p-1 whitespace-nowrap text-white shadow-[0_10px_24px_-8px_rgb(0_0_0/0.5)]"
    >
      <Bold className="m-1 size-3.5" />
      <Italic className="m-1 size-3.5" />
      <Link2 className="m-1 size-3.5" />
      <span className="px-1.5 font-sans text-[11px] text-white/55">Enter: new bullet</span>
    </span>
  );
}

const ON = "bg-white shadow-[0_0_0_1.5px_#000]";
const OFF = "hover:bg-black/[0.055] focus-visible:shadow-[0_0_0_1.5px_#000]";

/**
 * Text that turns into a text field where you click it, the way the studio's
 * page works. It commits on blur; Escape puts the old text back.
 */
function Editable({
  value,
  label,
  onCommit,
  onSplit,
  onRemove,
  autoEdit,
  onDone,
  bar,
  anno,
  className,
  wrapClassName,
}: {
  value: string;
  label: string;
  onCommit: (text: string) => void;
  /** Enter splits the text at the caret (bullets); without it Enter just finishes. */
  onSplit?: (before: string, after: string) => void;
  /** Called when the text is left empty; without it the old text comes back. */
  onRemove?: () => void;
  autoEdit?: boolean;
  /** Called whenever editing ends, saved or not. */
  onDone?: () => void;
  bar?: boolean;
  anno?: string;
  className?: string;
  wrapClassName?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [editing, setEditing] = useState(!!autoEdit);
  const clickAt = useRef<{ x: number; y: number } | null>(null);
  const caretAtStart = useRef(!!autoEdit);
  const skipCommit = useRef(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!editing || !el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel) return;
    let range: Range | null = null;
    const p = clickAt.current;
    clickAt.current = null;
    if (p) {
      const pos = document.caretPositionFromPoint?.(p.x, p.y);
      if (pos && el.contains(pos.offsetNode)) {
        range = document.createRange();
        range.setStart(pos.offsetNode, pos.offset);
      } else {
        const r = document.caretRangeFromPoint?.(p.x, p.y);
        if (r && el.contains(r.startContainer)) range = r;
      }
    }
    if (!range) {
      range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(caretAtStart.current);
    }
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }, [editing]);

  const caretOffset = (el: HTMLElement) => {
    const sel = window.getSelection();
    const text = el.textContent ?? "";
    if (!sel?.rangeCount || !el.contains(sel.anchorNode)) return text.length;
    const r = sel.getRangeAt(0);
    const pre = document.createRange();
    pre.selectNodeContents(el);
    pre.setEnd(r.startContainer, r.startOffset);
    return pre.toString().length;
  };

  return (
    <span className={cn("relative", wrapClassName)}>
      <span
        ref={ref}
        role="textbox"
        aria-label={label}
        tabIndex={0}
        data-anno={anno}
        contentEditable={editing ? "plaintext-only" : undefined}
        suppressContentEditableWarning
        spellCheck={false}
        onMouseDown={(e) => {
          if (editing) return;
          e.preventDefault();
          clickAt.current = { x: e.clientX, y: e.clientY };
          setEditing(true);
        }}
        onFocus={() => setEditing(true)}
        onKeyDown={(e) => {
          const el = e.currentTarget;
          if (e.key === "Escape") {
            el.textContent = value;
            el.blur();
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (!onSplit) return el.blur();
            const text = el.textContent ?? "";
            const at = caretOffset(el);
            skipCommit.current = true;
            onSplit(text.slice(0, at).trim(), text.slice(at).trim());
          }
        }}
        onBlur={(e) => {
          setEditing(false);
          onDone?.();
          if (skipCommit.current) return void (skipCommit.current = false);
          const text = (e.currentTarget.textContent ?? "").replace(/\s+/g, " ").trim();
          if (!text) {
            if (onRemove) onRemove();
            else e.currentTarget.textContent = value;
          } else if (text !== value) onCommit(text);
        }}
        className={cn("-mx-1 cursor-text rounded-[3px] px-1 outline-none", editing ? ON : OFF, className)}
      >
        {value}
      </span>
      {editing && bar && <FormatBar />}
    </span>
  );
}

/* ─── The page ──────────────────────────────────────────────────────────── */

type Line = { id: number; text: string };

const DEMO_ID = 4;
const DEMO_TEXT = "Shipped dark mode to all 5,000 users in two weeks";
const WEAK_OPENER = /^(was |were )?responsible for\b/i;

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-6 mb-2 border-b border-black pb-1 text-[10.5px] font-semibold tracking-[0.16em] uppercase sm:mt-7">{children}</h3>
  );
}

function Bullets({
  lines,
  onChange,
  typed,
  pinned,
  nextId,
}: {
  lines: Line[];
  onChange: (lines: Line[]) => void;
  /** The bullet being typed by the intro, if it's running. */
  typed?: string | null;
  pinned?: boolean;
  nextId: () => number;
}) {
  const [focusId, setFocusId] = useState<number | null>(null);
  return (
    <ul className="mt-1.5 flex flex-col gap-[3px]">
      {lines.map((l, i) => {
        const demo = l.id === DEMO_ID;
        const pin = pinned && WEAK_OPENER.test(l.text);
        return (
          <li key={l.id} className="relative flex gap-2.5">
            {pin && (
              <span
                data-anno="pin"
                role="img"
                aria-label="Check 1: start with an action verb instead of “Responsible for”"
                className="absolute top-[0.2em] -left-6 grid size-[17px] place-items-center rounded-full bg-black text-[10px] font-semibold text-white sm:-left-8"
              >
                1
              </span>
            )}
            <span aria-hidden data-anno={demo ? "demo" : undefined} className="mt-[0.62em] size-[4px] shrink-0 rounded-full bg-black" />
            {demo && typed != null ? (
              <span className="relative min-w-0 flex-1">
                <span className={cn("-mx-1 block rounded-[3px] px-1", ON)}>
                  {typed}
                  <span aria-hidden className="landing-caret ml-px inline-block h-[1.15em] w-[1.5px] translate-y-[0.2em] bg-black" />
                </span>
                <FormatBar />
              </span>
            ) : (
              <Editable
                key={`${l.id}:${l.text}`}
                value={l.text}
                label={`Bullet: ${l.text}`}
                bar
                autoEdit={focusId === l.id}
                onDone={() => setFocusId(null)}
                wrapClassName="min-w-0 flex-1"
                className={cn("block", pin && "underline decoration-black/35 decoration-dashed underline-offset-[3px]")}
                onCommit={(text) => onChange(lines.map((x) => (x.id === l.id ? { ...x, text } : x)))}
                onRemove={() => onChange(lines.filter((x) => x.id !== l.id))}
                onSplit={(before, after) => {
                  const id = nextId();
                  const head = before ? [{ ...l, text: before }] : [];
                  onChange([...lines.slice(0, i), ...head, { id, text: after }, ...lines.slice(i + 1)]);
                  setFocusId(id);
                }}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Row({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      {left}
      {right}
    </div>
  );
}

const ANNOTATIONS = [
  { id: "name", side: "right", title: "Nine templates", body: "Switch layouts whenever you like. Your words stay exactly as they are." },
  {
    id: "date",
    side: "right",
    title: "Every field is on the page",
    body: "Titles, dates and places edit in place. There’s no form to hunt through.",
  },
  {
    id: "demo",
    side: "left",
    title: "Click a line, type",
    body: "Enter starts a new bullet. Bold and italic act on real words and never leave stray marks.",
  },
  {
    id: "pin",
    side: "left",
    title: "Checks pinned to the line",
    body: "“Responsible for” is a weak opener. Rewrite this bullet and the pin goes away.",
  },
] as const;

type Geo = { pageL: number; pageR: number; pts: { id: string; side: "left" | "right"; x: number; y: number }[] };

/**
 * The hero: a resume page you can edit, with notes in the margins on what
 * each part of the studio does. The fifth bullet types itself on arrival.
 */
export function HeroPage() {
  const ids = useRef(100);
  const nextId = () => ids.current++;
  const [f, setF] = useState({
    name: "Alex Johnson",
    role: "Full-stack Software Engineer",
    contact: "alex.johnson@example.com · San Francisco, CA · github.com/alexjohnson",
    summary:
      "Final-year Computer Science student who builds full-stack web apps. Enjoys turning messy problems into clean, fast, well-tested software.",
    t1: "Software Engineering Intern",
    d1: "May 2025 – Present",
    c1: "Acme Corp",
    p1: "San Francisco, CA",
    t2: "Frontend Developer Intern",
    d2: "Jun 2024 – Aug 2024",
    c2: "Startup Labs",
    p2: "Remote",
    deg: "B.S. in Computer Science",
    dd: "2021 – 2025",
    school: "State University",
    gpa: "GPA 3.8 / 4.0",
    skills: "TypeScript, React, Node.js, Python, PostgreSQL, Redis, Docker",
  });
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const [acme, setAcme] = useState<Line[]>([
    { id: 1, text: "Built a real-time analytics dashboard in React and D3.js used by 5,000+ daily users" },
    { id: 2, text: "Cut average API response time by 35% with Redis caching on the busiest endpoints" },
    { id: 3, text: "Shipped 12 features with a 6-person agile team across two-week sprints" },
    { id: DEMO_ID, text: DEMO_TEXT },
  ]);
  const [labs, setLabs] = useState<Line[]>([
    { id: 11, text: "Responsible for building UI components for the design system" },
    { id: 12, text: "Migrated a legacy jQuery codebase to React, improving load time by 50%" },
  ]);

  // The intro: the last Acme bullet types itself, once.
  const [typed, setTyped] = useState<string | null>("");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setTyped(null);
    let i = 0;
    let t = window.setTimeout(function tick() {
      i++;
      setTyped(DEMO_TEXT.slice(0, i));
      t = i < DEMO_TEXT.length ? window.setTimeout(tick, 38 + Math.random() * 55) : window.setTimeout(() => setTyped(null), 1800);
    }, 1100);
    return () => window.clearTimeout(t);
  }, []);
  const stopIntro = () => setTyped(null);

  // Margin notes: measured from the page, so they follow it as it reflows.
  const stage = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const measure = useCallback(() => {
    const s = stage.current?.getBoundingClientRect();
    const p = page.current?.getBoundingClientRect();
    if (!s || !p || !page.current) return;
    const pts = ANNOTATIONS.flatMap((a) => {
      const el = page.current!.querySelector(`[data-anno="${a.id}"]`);
      if (!el) return [];
      const r = el.getBoundingClientRect();
      return [{ id: a.id, side: a.side, x: (a.side === "left" ? r.left - 7 : r.right + 7) - s.left, y: r.top + r.height / 2 - s.top }];
    });
    setGeo({ pageL: p.left - s.left, pageR: p.right - s.left, pts });
  }, []);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    if (page.current) ro.observe(page.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);
  const introDone = typed === null;
  useLayoutEffect(measure, [measure, f, acme, labs, introDone]);

  // Lay out each side's notes top to bottom without overlapping.
  const notes = (() => {
    if (!geo) return [];
    const out: { id: string; side: "left" | "right"; top: number; x: number; y: number; title: string; body: string }[] = [];
    for (const side of ["left", "right"] as const) {
      let floor = -Infinity;
      for (const p of geo.pts.filter((q) => q.side === side).sort((a, b) => a.y - b.y)) {
        const a = ANNOTATIONS.find((n) => n.id === p.id)!;
        const top = Math.max(p.y - 8, floor);
        floor = top + 96;
        out.push({ ...p, top, title: a.title, body: a.body });
      }
    }
    return out;
  })();
  const NOTE_W = 228;
  const GAP = 44;

  const field = (k: keyof typeof f, label: string, className?: string, anno?: string) => (
    <Editable key={`${k}:${f[k]}`} value={f[k]} label={label} onCommit={set(k)} className={className} anno={anno} />
  );

  return (
    <div ref={stage} className="relative">
      <article
        ref={page}
        aria-label="A sample resume. Click any line to edit it."
        onPointerDown={stopIntro}
        onKeyDown={stopIntro}
        className="relative mx-auto w-full max-w-[640px] rounded-[2px] bg-white px-7 py-9 font-[rs-inter,ui-sans-serif] text-[12.5px] leading-[1.5] text-[#111] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_40px_80px_-40px_rgb(0_0_0/0.4)] sm:px-14 sm:py-14 sm:text-[13px]"
      >
        <header className="flex flex-col items-center text-center">
          {field("name", "Name", "inline-block text-[26px] leading-tight font-semibold tracking-[-0.02em] sm:text-[32px]", "name")}
          {field("role", "Headline", "mt-0.5 inline-block text-[#555]")}
          {field("contact", "Contact details", "mt-1.5 inline-block text-[11.5px] text-[#555]")}
        </header>

        <Heading>Profile</Heading>
        {field("summary", "Summary", "block")}

        <Heading>Work experience</Heading>
        <Row left={field("t1", "Job title", "font-semibold")} right={field("d1", "Dates", "shrink-0 text-[#555] tabular-nums", "date")} />
        <Row left={field("c1", "Company", "italic text-[#555]")} right={field("p1", "Location", "text-[#555]")} />
        <Bullets lines={acme} onChange={setAcme} typed={typed} nextId={nextId} />

        <div className="mt-3.5">
          <Row left={field("t2", "Job title", "font-semibold")} right={field("d2", "Dates", "shrink-0 text-[#555] tabular-nums")} />
          <Row left={field("c2", "Company", "italic text-[#555]")} right={field("p2", "Location", "text-[#555]")} />
          <Bullets lines={labs} onChange={setLabs} pinned nextId={nextId} />
        </div>

        <Heading>Education</Heading>
        <Row left={field("deg", "Degree", "font-semibold")} right={field("dd", "Dates", "shrink-0 text-[#555] tabular-nums")} />
        <Row left={field("school", "School", "italic text-[#555]")} right={field("gpa", "Grade", "text-[#555]")} />

        <Heading>Skills</Heading>
        {field("skills", "Skills", "block")}
      </article>

      {/* Margin notes, on screens with room for them */}
      {geo && (
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
          <svg className="absolute inset-0 size-full overflow-visible">
            {notes.map((n) => {
              const ty = n.top + 8;
              const pts =
                n.side === "left"
                  ? [
                      [geo.pageL - GAP + 10, ty],
                      [geo.pageL - 18, ty],
                      [n.x, n.y],
                    ]
                  : [
                      [geo.pageR + GAP - 10, ty],
                      [geo.pageR + 18, ty],
                      [n.x, n.y],
                    ];
              return (
                <g key={n.id}>
                  <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#000" strokeWidth="1" />
                  <circle cx={n.x} cy={n.y} r="2.75" fill="#000" />
                </g>
              );
            })}
          </svg>
          {notes.map((n) => (
            <div
              key={n.id}
              className={cn("absolute", n.side === "left" ? "text-right" : "text-left")}
              style={{
                top: n.top,
                width: NOTE_W,
                left: n.side === "left" ? geo.pageL - GAP - NOTE_W : geo.pageR + GAP,
              }}
            >
              <div className="font-mono text-[11px] leading-4 tracking-[0.06em] text-black uppercase">{n.title}</div>
              <p className="mt-1 text-[13.5px] leading-[1.45] text-[#666]">{n.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
