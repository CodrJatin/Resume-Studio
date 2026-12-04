import { cn } from "@/lib/utils";

/** The app logo: a page with a folded corner and an accent rule. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative grid size-7 shrink-0 place-items-center rounded-[7px] bg-foreground", className)}>
      <span
        className="absolute inset-x-[7px] top-[6px] bottom-[5px] bg-background"
        style={{ clipPath: "polygon(0 0, 65% 0, 100% 30%, 100% 100%, 0 100%)" }}
      />
      <span className="absolute inset-x-[9px] bottom-[9px] h-[2px] rounded-full bg-brand" />
    </span>
  );
}
