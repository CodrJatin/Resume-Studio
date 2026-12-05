"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bold, Italic, Link2 } from "lucide-react";

import { applyFormat, formatHint, formatState, type FormatAction, type FormatState } from "@/lib/resume/format";
import { useWorkspace, type InlineTarget } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { cn } from "@/lib/utils";
import type { PersonalInfo, ResumeData, ResumeItem } from "@/lib/types";

const MARKER = /^\s*(?:[-–•▪◦●*]\s+)/;

/** Description lines as the page shows them, mapped back to the raw lines they came from. */
function shownLines(desc: string | undefined) {
  const raw = (desc ?? "").split("\n");
  const at: number[] = [];
  raw.forEach((l, i) => l.replace(MARKER, "").trim() && at.push(i));
  return { raw, at };
}

type Kind = "line" | "text" | "summary";

function kindOf(t: InlineTarget): Kind {
  if (t.part?.startsWith("line:")) return "line";
  if (t.field === "summary") return "summary";
  return "text";
}

const lineNo = (t: InlineTarget) => Number(t.part!.slice(5));
const itemOf = (r: ResumeData, t: InlineTarget) => r.sections.find((s) => s.id === t.section)?.items.find((it) => it.id === t.item);
const markerOf = (line: string | undefined) => line?.match(MARKER)?.[0] ?? "";

/**
 * The raw description line a bullet target points at. The page skips blank
 * lines, so a bullet just started with Enter carries its raw line with it.
 */
function rawIndex(desc: string | undefined, t: InlineTarget): number | undefined {
  return t.raw ?? shownLines(desc).at[lineNo(t)];
}

function readValue(r: ResumeData, t: InlineTarget): string | null {
  if (t.field) return (r.personalInfo[t.field as keyof PersonalInfo] as string | undefined) ?? "";
  const item = itemOf(r, t);
  if (!item || !t.part) return null;
  if (t.part === "title" || t.part === "subtitle") return item[t.part] ?? "";
  const i = rawIndex(item.description, t);
  const line = i === undefined ? undefined : (item.description ?? "").split("\n")[i];
  return line === undefined ? "" : line.replace(MARKER, "");
}

function patchItem(r: ResumeData, t: InlineTarget, fn: (it: ResumeItem) => ResumeItem): ResumeData {
  return {
    ...r,
    sections: r.sections.map((s) => (s.id === t.section ? { ...s, items: s.items.map((it) => (it.id === t.item ? fn(it) : it)) } : s)),
  };
}

/** Change an entry's raw description lines in place. */
function patchLines(r: ResumeData, t: InlineTarget, fn: (raw: string[], desc: string | undefined) => void): ResumeData {
  return patchItem(r, t, (it) => {
    const raw = (it.description ?? "").split("\n");
    fn(raw, it.description);
    return { ...it, description: raw.join("\n") };
  });
}

function writeValue(r: ResumeData, t: InlineTarget, value: string): ResumeData {
  if (t.field) return { ...r, personalInfo: { ...r.personalInfo, [t.field]: value } };
  if (t.part === "title" || t.part === "subtitle") return patchItem(r, t, (it) => ({ ...it, [t.part!]: value }));
  return patchLines(r, t, (raw, desc) => {
    const i = rawIndex(desc, t);
    if (i === undefined || raw[i] === undefined) raw.push(value);
    else raw[i] = markerOf(raw[i]) + value;
  });
}

function findTarget(sheet: HTMLElement, t: InlineTarget): HTMLElement | null {
  if (t.field) return sheet.querySelector(`[data-field="${CSS.escape(t.field)}"]`);
  return sheet.querySelector(`[data-item="${CSS.escape(t.item!)}"] [data-part="${CSS.escape(t.part!)}"]`);
}

const STYLE_KEYS = ["fontFamily", "fontWeight", "fontStyle", "textTransform", "color", "textAlign"] as const;

/**
 * Typing on the page. A text box is laid over the exact piece of text, in its
 * own font and size, and every keystroke goes straight into the resume, so the
 * page reflows underneath as you type. Formatting stays as the same markers
 * the editor and PDF read. Enter in a bullet starts a new one; Escape undoes
 * what was typed.
 */
export function InlineEditor({
  resume,
  sheetRef,
  stageRef,
}: {
  resume: ResumeData;
  sheetRef: React.RefObject<HTMLDivElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
}) {
  const ws = useWorkspace();
  const { updateActiveResume } = useResumeStore();
  const { inline, setInline, zoom } = ws;
  const ref = useRef<HTMLTextAreaElement>(null);
  const original = useRef<{ key: string; value: string } | null>(null);
  /** What bold, italic and link would act on, and whether each is on. */
  const [fmt, setFmt] = useState<FormatState | null>(null);
  const refreshFmt = () => {
    const el = ref.current;
    if (el) setFmt(formatState(el.value, el.selectionStart, el.selectionEnd));
  };
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number; css: React.CSSProperties } | null>(null);

  const value = inline ? readValue(resume, inline) : null;
  const key = inline ? `${inline.item ?? ""}|${inline.part ?? ""}|${inline.field ?? ""}|${inline.raw ?? ""}` : "";

  // Remember what was there when typing started, so Escape can put it back.
  useLayoutEffect(() => {
    if (!inline) original.current = null;
    else if (original.current?.key !== key) original.current = { key, value: readValue(resume, inline) ?? "" };
    // Only when a different piece of text opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Lay the box over the text it edits, in the same type.
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    const stage = stageRef.current;
    if (!inline || !sheet || !stage) {
      setBox(null);
      return;
    }
    let el = findTarget(sheet, inline);
    let below = false;
    // A brand-new empty bullet isn't on the page yet: sit under the one before it.
    if (!el && inline.part?.startsWith("line:")) {
      const prev = Number(inline.part.slice(5)) - 1;
      el = prev >= 0 ? findTarget(sheet, { ...inline, part: `line:${prev}` }) : null;
      below = true;
    }
    if (!el) {
      setBox(null);
      return;
    }
    const a = el.getBoundingClientRect();
    const b = stage.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const css: React.CSSProperties = Object.fromEntries(STYLE_KEYS.map((k) => [k, cs[k]]));
    css.fontSize = `${parseFloat(cs.fontSize) * zoom}px`;
    css.lineHeight = cs.lineHeight === "normal" ? 1.3 : `${parseFloat(cs.lineHeight) * zoom}px`;
    css.letterSpacing = cs.letterSpacing === "normal" ? undefined : `${parseFloat(cs.letterSpacing) * zoom}px`;
    // Sit on whatever the text sits on (a coloured sidebar or banner), so light text stays readable.
    // Templates often paint these as a layer behind the text, so look at what is under it, not its parents.
    for (const n of document.elementsFromPoint(a.left + Math.min(4, a.width / 2), a.top + a.height / 2)) {
      if (!sheet.contains(n)) continue;
      const bg = getComputedStyle(n).backgroundColor;
      if (bg && bg !== "transparent" && !/rgba\(.*,\s*0\)$/.test(bg)) {
        css.backgroundColor = bg;
        break;
      }
    }
    setBox({ x: a.left - b.left, y: below ? a.bottom - b.top : a.top - b.top, w: a.width, h: below ? 0 : a.height, css });
  }, [inline, resume, zoom, sheetRef, stageRef]);

  // Grow with the text.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
  }, [value, box]);

  // Focus and place the caret when a new piece of text opens.
  useEffect(() => {
    const el = ref.current;
    if (!el || !inline) return;
    el.focus({ preventScroll: true });
    const at = inline.caret === undefined || inline.caret === "end" ? el.value.length : inline.caret;
    el.setSelectionRange(at, at);
    // Only on opening: later re-renders must not move the caret.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, box !== null]);

  const close = useCallback(() => {
    if (!inline) return;
    // An emptied bullet goes away instead of leaving a blank line.
    if (kindOf(inline) === "line" && !(readValue(resume, inline) ?? "").trim()) {
      updateActiveResume(
        patchLines(resume, inline, (raw, desc) => {
          const i = rawIndex(desc, inline);
          if (i !== undefined && raw[i] !== undefined) raw.splice(i, 1);
        })
      );
    }
    setInline(null);
  }, [inline, resume, setInline, updateActiveResume]);

  // Leaving Edit mode, or selecting something else, ends typing.
  useEffect(() => {
    if (!inline) return;
    const sel = ws.selection;
    const same = inline.field ? sel?.field === inline.field : sel?.item === inline.item;
    if (!same) setInline(null);
  }, [ws.selection, inline, setInline]);

  if (!inline || value === null || !box) return null;
  const kind = kindOf(inline);

  const set = (v: string, caret?: number) => {
    updateActiveResume(writeValue(resume, inline, v));
    if (caret !== undefined) requestAnimationFrame(() => ref.current?.setSelectionRange(caret, caret));
  };

  const format = (action: FormatAction) => {
    const el = ref.current;
    if (!el) return;
    const next = applyFormat(el.value, el.selectionStart, el.selectionEnd, action);
    if (!next) return;
    set(next.value);
    requestAnimationFrame(() => {
      el.setSelectionRange(next.start, next.end);
      refreshFmt();
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.altKey && !e.shiftKey && kind !== "text") {
      const k = e.key.toLowerCase();
      const action = k === "b" ? "bold" : k === "i" ? "italic" : k === "k" ? "link" : null;
      if (action) {
        e.preventDefault();
        e.stopPropagation();
        format(action);
        return;
      }
    }
    if (mod) {
      // Keep app shortcuts (sidebar, command menu) from firing mid-word.
      if (["b", "k"].includes(e.key.toLowerCase())) e.stopPropagation();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (original.current) updateActiveResume(writeValue(resume, inline, original.current.value));
      setInline(null);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      close();
      return;
    }
    if (kind === "line") {
      const n = lineNo(inline);
      const desc = itemOf(resume, inline)?.description;
      const i = rawIndex(desc, inline);
      const { selectionStart: a, selectionEnd: b } = el;
      if (e.key === "Enter" && !e.shiftKey) {
        // Split the bullet at the caret; the new one may be blank, so remember its raw line.
        e.preventDefault();
        const v = el.value;
        let at = 0;
        updateActiveResume(
          patchLines(resume, inline, (raw) => {
            const k = i === undefined || raw[i] === undefined ? raw.push("") - 1 : i;
            const mark = markerOf(raw[k]);
            raw[k] = mark + v.slice(0, a);
            raw.splice(k + 1, 0, mark + v.slice(b));
            at = k + 1;
          })
        );
        setInline({ ...inline, part: `line:${n + 1}`, raw: at, caret: 0 });
        return;
      }
      const prevRaw = n > 0 ? shownLines(desc).at[n - 1] : undefined;
      if (e.key === "Backspace" && a === 0 && b === 0 && prevRaw !== undefined && i !== undefined) {
        // Join onto the bullet above.
        e.preventDefault();
        const raw = (desc ?? "").split("\n");
        const prev = raw[prevRaw].replace(MARKER, "");
        updateActiveResume(
          patchLines(resume, inline, (lines) => {
            lines[prevRaw] = markerOf(lines[prevRaw]) + prev + el.value;
            lines.splice(i, 1);
          })
        );
        setInline({ ...inline, part: `line:${n - 1}`, raw: prevRaw, caret: prev.length });
        return;
      }
    }
    if (e.key === "Enter" && !(kind === "summary" && e.shiftKey)) {
      e.preventDefault();
      close();
    }
  };

  const label =
    inline.field === "name" ? "Name" : inline.field === "headline" ? "Headline" : inline.field === "summary" ? "Summary" : kind === "line" ? "Bullet" : inline.part === "title" ? "Title" : "Subtitle";

  return (
    <div className="pointer-events-auto absolute z-20" style={{ left: box.x - 3, top: box.y - 2, width: Math.max(box.w, 80) + 6 }}>
      {kind !== "text" && (
        <div
          role="toolbar"
          aria-label="Format text"
          className="absolute bottom-full left-0 mb-1.5 flex items-center gap-0.5 rounded-lg bg-zinc-900 p-1 text-zinc-100 shadow-[0_8px_24px_-6px_rgb(0_0_0/0.35)] dark:bg-zinc-800 dark:ring-1 dark:ring-white/10"
        >
          {(
            [
              ["bold", Bold, "Bold (Ctrl B)"],
              ["italic", Italic, "Italic (Ctrl I)"],
              ["link", Link2, "Link (Ctrl K)"],
            ] as const
          ).map(([action, Icon, title]) => {
            const idle = !fmt?.target;
            const on = !idle && fmt![action];
            const tip = idle ? formatHint(action) : on ? (action === "link" ? "Remove link" : `Remove ${action}`) : title;
            return (
              <button
                key={action}
                type="button"
                aria-label={title}
                aria-pressed={action === "link" ? undefined : on}
                aria-disabled={idle || undefined}
                title={tip}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => !idle && format(action)}
                className={cn(
                  "grid size-7 place-items-center rounded-md outline-none hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-white/50 [&_svg]:size-4",
                  on && "bg-white/18 text-white",
                  idle && "cursor-default text-zinc-500 hover:bg-transparent"
                )}
              >
                <Icon />
              </button>
            );
          })}
          <span className="px-1.5 text-[11px] text-zinc-400">{kind === "line" ? "Enter: new bullet" : "Shift Enter: new line"}</span>
        </div>
      )}
      <textarea
        ref={ref}
        aria-label={label}
        value={value}
        rows={1}
        spellCheck
        onChange={(e) => {
          set(e.target.value);
          setFmt(formatState(e.target.value, e.target.selectionStart, e.target.selectionEnd));
        }}
        onSelect={refreshFmt}
        onFocus={refreshFmt}
        onKeyDown={onKeyDown}
        onBlur={close}
        onClick={(e) => e.stopPropagation()}
        className="block w-full resize-none overflow-hidden rounded-[3px] bg-white px-[3px] py-[2px] shadow-[0_0_0_2px_var(--paper-accent,#0d9488),0_4px_14px_-4px_rgb(0_0_0/0.25)] outline-none"
        style={{ ...box.css, minHeight: box.h + 4 }}
      />
    </div>
  );
}
