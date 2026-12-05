"use client";

import { useId, useRef, useState } from "react";
import { Bold, Italic, Link2, List } from "lucide-react";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { applyFormat, formatHint, formatState, type FormatAction, type FormatState } from "@/lib/resume/format";
import { cn } from "@/lib/utils";

type Action = FormatAction | "bullets";

const NO_FORMAT: FormatState = { target: null, bold: false, italic: false, link: false };

/** Split a pasted paragraph (or the selection) into one bullet per sentence. */
function splitBullets(el: HTMLTextAreaElement) {
  const { value, selectionStart: a, selectionEnd: b } = el;
  const sel = value.slice(a, b);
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
  /** What bold, italic and link would act on right now, and whether each is on. */
  const [fmt, setFmt] = useState<FormatState>(NO_FORMAT);
  const refresh = () => {
    const el = ref.current;
    if (el) setFmt(formatState(el.value, el.selectionStart, el.selectionEnd));
  };

  const format = (action: Action) => {
    const el = ref.current;
    if (!el) return;
    const next = action === "bullets" ? splitBullets(el) : applyFormat(el.value, el.selectionStart, el.selectionEnd, action);
    if (!next) return;
    onChange(next.value);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(next.start, next.end);
      refresh();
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
          className="-mb-0.5 flex items-center gap-0.5 opacity-0 transition-opacity group-focus-within/rt:opacity-100 pointer-coarse:opacity-100"
        >
          {TOOLS.filter((t) => bullets || t.action !== "bullets").map((t) => {
            const fa = t.action === "bullets" ? null : t.action;
            const idle = fa !== null && !fmt.target;
            const on = fa !== null && !!fmt.target && fmt[fa];
            const tip = idle ? formatHint(fa!) : on ? (fa === "link" ? "Remove link" : `Remove ${t.label.toLowerCase()}`) : t.label;
            return (
              <Tooltip key={t.action}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={t.label}
                    aria-pressed={fa === "bold" || fa === "italic" ? on : undefined}
                    aria-disabled={idle || undefined}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => !idle && format(t.action)}
                    className={cn(
                      "grid size-6 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 [&_svg]:size-3.5",
                      on && "bg-foreground/10 text-foreground",
                      idle && "cursor-default text-muted-foreground/40 hover:bg-transparent hover:text-muted-foreground/40"
                    )}
                  >
                    <t.icon />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-56">
                  {tip}
                  {t.keys && !idle && <span className="ml-1.5 text-muted-foreground/80">{t.keys}</span>}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
      <Textarea
        ref={ref}
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value);
          setFmt(formatState(e.target.value, e.target.selectionStart, e.target.selectionEnd));
        }}
        onSelect={refresh}
        onFocus={refresh}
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
