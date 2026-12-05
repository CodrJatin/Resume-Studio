"use client";

import { useId, useRef } from "react";
import { Bold, Italic, Link2, List } from "lucide-react";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Action = "bold" | "italic" | "link" | "bullets";

/** Wrap or unwrap the selection in markers and keep a sensible selection. */
function apply(el: HTMLTextAreaElement, action: Action): { value: string; start: number; end: number; empty?: boolean } {
  const { value, selectionStart: a, selectionEnd: b } = el;
  const sel = value.slice(a, b);
  if (action === "bullets") {
    // Split a pasted paragraph into one bullet per sentence.
    const text = sel || value;
    const lines = text
      .replace(/\s*\n\s*/g, "\n")
      .split(/\n|(?<=[.!?])\s+(?=[A-Z0-9])/)
      .map((l) => l.replace(/^\s*[-–•*]\s+/, "").trim())
      .filter(Boolean)
      .join("\n");
    if (sel) return { value: value.slice(0, a) + lines + value.slice(b), start: a, end: a + lines.length };
    return { value: lines, start: 0, end: lines.length };
  }
  if (action === "link") {
    const label = sel || "link text";
    const out = `[${label}](https://)`;
    const urlStart = a + label.length + 3;
    return { value: value.slice(0, a) + out + value.slice(b), start: sel ? urlStart : a + 1, end: sel ? urlStart + 8 : a + 1 + label.length };
  }
  return toggleEmphasis(value, a, b, action === "bold" ? 2 : 1);
}

const run = (s: string, i: number, step: 1 | -1) => {
  let n = 0;
  while (s[step === 1 ? i + n : i - 1 - n] === "*") n++;
  return n;
};

/**
 * Bold is two asterisks, italic one, both is three. Count the asterisks
 * around the selection to know what is on, then add or remove just the
 * markers for the style being toggled. Never inserts placeholder words.
 */
export function toggleEmphasis(value: string, a: number, b: number, size: 1 | 2): { value: string; start: number; end: number; empty?: boolean } {
  // A selection that includes its own markers ("**word**") counts as the inner text.
  const lead = Math.min(run(value, a, 1), Math.max(0, b - a - 1));
  const trail = Math.min(run(value, b, -1), Math.max(0, b - a - lead - 1));
  const inside = Math.min(lead, trail);
  a += inside;
  b -= inside;

  const around = Math.min(run(value, a, -1), run(value, b, 1));
  const bold = around >= 2;
  const italic = around % 2 === 1;
  const on = size === 2 ? bold : italic;

  if (on) {
    const out = value.slice(0, a - size) + value.slice(a, b) + value.slice(b + size);
    return { value: out, start: a - size, end: b - size };
  }
  const mark = "*".repeat(size);
  const out = value.slice(0, a) + mark + value.slice(a, b) + mark + value.slice(b);
  return { value: out, start: a + size, end: b + size, empty: a === b };
}

const TOOLS: { action: Action; icon: React.ComponentType; label: string; keys?: string }[] = [
  { action: "bold", icon: Bold, label: "Bold", keys: "Ctrl B" },
  { action: "italic", icon: Italic, label: "Italic", keys: "Ctrl I" },
  { action: "link", icon: Link2, label: "Link", keys: "Ctrl K" },
  { action: "bullets", icon: List, label: "Split into bullets" },
];

/**
 * A textarea with a light formatting toolbar. Formatting is stored as plain
 * markers (**bold**, *italic*, [text](url)) that both the preview and PDF read.
 */
export function RichTextarea({
  label,
  hint,
  value,
  onChange,
  rows = 4,
  placeholder,
  hl,
  className,
  bullets = true,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  hl?: string;
  className?: string;
  bullets?: boolean;
}) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  /** Where an empty marker pair was just typed in, so it can be removed if nothing is written inside. */
  const pending = useRef<{ at: number; size: number } | null>(null);

  const format = (action: Action) => {
    const el = ref.current;
    if (!el) return;
    const next = apply(el, action);
    pending.current = next.empty ? { at: next.start, size: next.start - el.selectionStart } : null;
    onChange(next.value);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(next.start, next.end);
    });
  };

  return (
    <div data-hl={hl} className={cn("group/rt flex flex-col gap-1.5 sm:col-span-2", className)}>
      <div className="flex items-end justify-between gap-2">
        <Label htmlFor={id} className="text-[13px] font-medium">
          {label}
          {hint && <span className="font-normal text-muted-foreground">· {hint}</span>}
        </Label>
        <div
          role="toolbar"
          aria-label={`Format ${label.toLowerCase()}`}
          className="-mb-0.5 flex items-center gap-0.5 opacity-60 transition-opacity group-focus-within/rt:opacity-100 group-hover/rt:opacity-100"
        >
          {TOOLS.filter((t) => bullets || t.action !== "bullets").map((t) => (
            <Tooltip key={t.action}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={t.label}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => format(t.action)}
                  className="grid size-6 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 [&_svg]:size-3.5"
                >
                  <t.icon />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {t.label}
                {t.keys && <span className="ml-1.5 text-muted-foreground/80">{t.keys}</span>}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
      <Textarea
        ref={ref}
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={(e) => {
          // Leave no stray "**" or "*" behind when formatting was switched on but nothing typed.
          const p = pending.current;
          pending.current = null;
          const v = e.target.value;
          if (p && v.slice(p.at - p.size, p.at + p.size) === "*".repeat(p.size * 2)) onChange(v.slice(0, p.at - p.size) + v.slice(p.at + p.size));
        }}
        onKeyDown={(e) => {
          if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
          const k = e.key.toLowerCase();
          const action: Action | null = k === "b" ? "bold" : k === "i" ? "italic" : k === "k" ? "link" : null;
          if (!action) return;
          // Keep Ctrl B (sidebar) and Ctrl K (command menu) from firing while formatting.
          e.preventDefault();
          e.stopPropagation();
          format(action);
        }}
        className="min-h-0 resize-y leading-relaxed"
      />
    </div>
  );
}
