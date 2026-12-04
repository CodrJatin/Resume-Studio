import { cn } from "@/lib/utils";
import type { ResumeData } from "@/lib/types";

type Template = ResumeData["template"];

const Line = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <span className={cn("block h-[3px] rounded-full bg-zinc-200", className)} style={style} />
);

/** A schematic drawing of a template's layout, tinted with the accent colour. */
export function TemplateThumb({ template, color, className }: { template: Template; color: string; className?: string }) {
  const accent = { backgroundColor: color };
  const soft = { backgroundColor: `color-mix(in oklab, ${color} 16%, white)` };

  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-[210/250] w-full overflow-hidden rounded-[5px] bg-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]",
        className
      )}
    >
      {template === "modern" || template === "creative" ? (
        <div className="flex h-full">
          <div className="flex w-[36%] flex-col gap-[6%] p-[9%]" style={template === "creative" ? accent : soft}>
            {template === "creative" && <span className="mx-auto mb-[4%] block aspect-square w-[45%] rounded-full bg-white/40" />}
            <Line className={template === "creative" ? "bg-white/80" : undefined} style={template === "modern" ? accent : undefined} />
            <Line className={cn("w-4/5", template === "creative" ? "bg-white/50" : "bg-white")} />
            <Line className={cn("w-3/5", template === "creative" ? "bg-white/50" : "bg-white")} />
          </div>
          <div className="flex flex-1 flex-col gap-[6%] p-[9%]">
            <Line className="h-[5px] w-3/4 bg-zinc-700" />
            <Line /><Line className="w-4/5" /><Line />
            <Line className="mt-[6%] w-2/5" style={accent} />
            <Line /><Line className="w-3/5" />
          </div>
        </div>
      ) : template === "professional" ? (
        <div className="flex h-full flex-col">
          <div className="flex h-[26%] flex-col justify-center gap-[10%] bg-zinc-900 px-[10%]">
            <Line className="h-[5px] w-1/2 bg-white" />
            <Line className="w-1/3 bg-white/40" />
          </div>
          <div className="flex flex-col gap-[6%] p-[10%]">
            <Line className="w-2/5" style={accent} />
            <Line /><Line className="w-4/5" />
            <Line className="mt-[6%] w-2/5" style={accent} />
            <Line /><Line className="w-3/5" />
          </div>
        </div>
      ) : template === "minimal" ? (
        <div className="flex h-full flex-col gap-[6%] p-[12%]">
          <Line className="h-[5px] w-1/2 bg-zinc-700" />
          <Line className="w-1/3" />
          <Line className="mt-[8%] w-1/4 bg-zinc-400" />
          <Line /><Line className="w-4/5" />
          <Line className="mt-[8%] w-1/4 bg-zinc-400" />
          <Line /><Line className="w-3/5" />
        </div>
      ) : template === "compact" ? (
        <div className="flex h-full flex-col gap-[4%] p-[9%]">
          <div className="flex items-center justify-between">
            <Line className="h-[4px] w-2/5 bg-zinc-700" />
            <Line className="w-1/4" />
          </div>
          <Line className="mt-[4%] w-1/3" style={accent} />
          {Array.from({ length: 4 }).map((_, i) => <Line key={i} className={i % 2 ? "w-4/5" : undefined} />)}
          <Line className="mt-[4%] w-1/3" style={accent} />
          {Array.from({ length: 4 }).map((_, i) => <Line key={i} className={i % 2 ? "w-3/5" : undefined} />)}
        </div>
      ) : (
        // classic
        <div className="flex h-full flex-col items-center gap-[6%] p-[10%]">
          <Line className="h-[5px] w-1/2 bg-zinc-800" />
          <Line className="w-3/4" />
          <span className="block h-px w-full bg-zinc-800" />
          <Line className="w-2/5 self-start" style={accent} />
          <Line /><Line className="w-4/5 self-start" />
          <Line className="mt-[4%] w-2/5 self-start" style={accent} />
          <Line /><Line className="w-3/5 self-start" />
        </div>
      )}
    </div>
  );
}

/** Tiny page icon used in the sidebar list. */
export function ResumeChip({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-8 w-6 shrink-0 flex-col gap-[2px] overflow-hidden rounded-[3px] bg-white px-[3px] py-1 shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_1px_2px_rgb(0_0_0/0.08)]",
        className
      )}
    >
      <span className="block h-[3px] w-[70%] rounded-full" style={{ backgroundColor: color }} />
      <span className="block h-[2px] rounded-full bg-zinc-300" />
      <span className="block h-[2px] w-4/5 rounded-full bg-zinc-300" />
      <span className="block h-[2px] rounded-full bg-zinc-300" />
      <span className="block h-[2px] w-3/5 rounded-full bg-zinc-300" />
    </span>
  );
}
