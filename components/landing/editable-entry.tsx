"use client";

import { useRef, useState } from "react";
import { Bold, Italic, Link2 } from "lucide-react";

const START = [
  "Built a real-time analytics dashboard in React and D3.js used by 5,000+ daily users",
  "Cut average API response time by 35% with Redis caching on the busiest endpoints",
  "Shipped 12 features with a 6-person agile team across two-week sprints",
];

/**
 * One entry from the sample resume, set like the Modern template, that works
 * the way the studio does: click a line to type into it, Enter for a new bullet.
 */
export function EditableEntry() {
  const [lines, setLines] = useState(START);
  const [active, setActive] = useState<number | null>(null);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const before = useRef("");

  const focusLine = (i: number, atEnd = true) =>
    requestAnimationFrame(() => {
      const el = refs.current[i];
      if (!el) return;
      el.focus();
      const sel = window.getSelection();
      sel?.selectAllChildren(el);
      if (atEnd) sel?.collapseToEnd();
      else sel?.collapseToStart();
    });

  const commit = (i: number) => {
    const text = refs.current[i]?.textContent?.trim() ?? "";
    setLines((ls) => (text ? ls.map((l, j) => (j === i ? text : l)) : ls.filter((_, j) => j !== i)));
  };

  return (
    <div className="relative rounded-[3px] bg-white px-7 pt-6 pb-7 font-[rs-inter,ui-sans-serif] text-[#1f2328] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_18px_40px_-22px_rgb(15_23_42/0.35)] sm:px-9">
      <h4 className="border-b-[1.5px] border-[#0f766e] pb-1 text-[12.5px] font-bold tracking-[0.09em] text-[#0f766e] uppercase">Work experience</h4>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <span className="text-[15px] font-bold">Software Engineering Intern</span>
        <span className="shrink-0 text-[12.5px] text-[#57606a] tabular-nums">May 2025 – Present</span>
      </div>
      <div className="flex items-baseline justify-between gap-4 text-[13px] text-[#57606a]">
        <span className="italic">Acme Corp</span>
        <span>San Francisco, CA</span>
      </div>

      <ul className="mt-2 flex flex-col gap-1 text-[13.5px] leading-[1.5]">
        {lines.map((line, i) => (
          <li key={`${i}-${line}`} className="relative flex gap-2 pl-0.5">
            <span aria-hidden className="mt-[0.62em] size-[4px] shrink-0 rounded-full bg-[#1f2328]" />
            {active === i && (
              <span
                aria-hidden
                className="absolute bottom-full left-3 mb-2 flex items-center gap-0.5 rounded-lg bg-[#18181b] p-1 text-zinc-100 shadow-[0_8px_20px_-6px_rgb(0_0_0/0.4)]"
              >
                <Bold className="m-1 size-3.5" />
                <Italic className="m-1 size-3.5" />
                <Link2 className="m-1 size-3.5" />
                <span className="px-1.5 font-sans text-[11px] text-zinc-400">Enter: new bullet</span>
              </span>
            )}
            <span
              ref={(el) => {
                refs.current[i] = el as HTMLLIElement | null;
              }}
              role="textbox"
              aria-label={`Bullet ${i + 1}`}
              tabIndex={0}
              contentEditable={active === i ? "plaintext-only" : false}
              suppressContentEditableWarning
              spellCheck={false}
              onMouseDown={() => {
                if (active === i) return;
                before.current = line;
                setActive(i);
                focusLine(i);
              }}
              onFocus={() => {
                if (active !== i) {
                  before.current = line;
                  setActive(i);
                }
              }}
              onBlur={() => {
                commit(i);
                setActive((a) => (a === i ? null : a));
              }}
              onKeyDown={(e) => {
                const el = e.currentTarget;
                if (e.key === "Escape") {
                  el.textContent = before.current;
                  el.blur();
                } else if (e.key === "Enter") {
                  // Split at the caret, like the studio.
                  e.preventDefault();
                  const sel = window.getSelection();
                  const at = sel && el.contains(sel.anchorNode) ? sel.anchorOffset : (el.textContent ?? "").length;
                  const text = el.textContent ?? "";
                  setLines((ls) => [...ls.slice(0, i), text.slice(0, at).trimEnd(), text.slice(at).trimStart(), ...ls.slice(i + 1)]);
                  setActive(i + 1);
                  before.current = "";
                  setTimeout(() => focusLine(i + 1, false), 0);
                }
              }}
              className={
                "-mx-1 min-w-8 flex-1 cursor-text rounded-[3px] px-1 outline-none " +
                (active === i ? "bg-white shadow-[0_0_0_2px_#0d9488]" : "hover:bg-[#0f766e]/8 focus-visible:shadow-[0_0_0_2px_#0d9488]")
              }
            >
              {line}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
