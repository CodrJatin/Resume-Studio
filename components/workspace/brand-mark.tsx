import { cn } from "@/lib/utils";

/**
 * The app logo: two stacked pages, the front one with a heading rule in the
 * current resume's accent colour (--brand follows it) and two lines of text.
 * Drawn as SVG so it stays crisp at any size.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden className={cn("size-7 shrink-0", className)}>
      <rect width="28" height="28" rx="8" className="fill-foreground" />
      <rect x="10" y="4.5" width="12.5" height="15.5" rx="2.25" className="fill-background" opacity="0.38" />
      <rect x="5.5" y="8" width="12.5" height="15.5" rx="2.25" className="fill-background" />
      <rect x="8" y="11" width="5" height="2" rx="1" className="fill-brand" />
      <rect x="8" y="14.9" width="7.5" height="1.4" rx="0.7" className="fill-foreground" opacity="0.32" />
      <rect x="8" y="18" width="5.5" height="1.4" rx="0.7" className="fill-foreground" opacity="0.32" />
    </svg>
  );
}
