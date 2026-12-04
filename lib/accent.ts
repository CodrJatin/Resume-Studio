/** Relative luminance (WCAG) of a #rrggbb colour, 0..1. Returns 0 for unparsable input. */
export function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v.trim());

/**
 * The app chrome borrows the open resume's accent. Colours that would vanish
 * against the current theme (near-black in dark mode, near-white in light mode)
 * fall back to the ink colour.
 */
export function chromeAccent(hex: string, dark: boolean): { brand: string; brandForeground: string } {
  const l = luminance(hex);
  const unusable = !isHex(hex) || (dark ? l < 0.035 : l > 0.7);
  if (unusable) {
    return { brand: "var(--foreground)", brandForeground: "var(--background)" };
  }
  return { brand: hex, brandForeground: l > 0.45 ? "#111114" : "#ffffff" };
}
