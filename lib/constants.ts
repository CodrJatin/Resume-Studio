// Shared editor constants — colours and font options for the editor toolbar
// Extracted here so they can be imported without pulling in the full editor component

export const ACCENT_COLORS = [
  { name: "Black",   value: "#000000" },
  { name: "Indigo",  value: "#4f46e5" },
  { name: "Emerald", value: "#10b981" },
  { name: "Rose",    value: "#f43f5e" },
  { name: "Violet",  value: "#8b5cf6" },
  { name: "Amber",   value: "#f59e0b" },
  { name: "Slate",   value: "#475569" },
  { name: "Sky",     value: "#0ea5e9" },
] as const;

export const FONT_OPTIONS = [
  { name: "Sans-Serif", value: "font-sans" },
  { name: "Serif",      value: "font-serif" },
  { name: "Monospace",  value: "font-mono" },
] as const;

export const TEMPLATE_OPTIONS = [
  { label: "Classic (Academic)",    value: "classic" },
  { label: "Modern (Sidebar)",      value: "modern" },
  { label: "Minimalist (Elegant)",  value: "minimal" },
  { label: "Professional (Banner)", value: "professional" },
  { label: "Creative (Vibrant)",    value: "creative" },
  { label: "Compact (Dense)",       value: "compact" },
] as const;

export const FONT_SIZE_LABELS: Record<string, string> = {
  sm: "10pt",
  md: "12pt",
  lg: "14pt",
};
