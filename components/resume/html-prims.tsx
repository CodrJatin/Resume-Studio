"use client";

import type { HL, Prims, Style } from "./primitives";
import { ICONS } from "./primitives";

const LENGTHS = new Set([
  "fontSize",
  "letterSpacing",
  "width",
  "height",
  "minWidth",
  "minHeight",
  "maxWidth",
  "maxHeight",
  "top",
  "left",
  "right",
  "bottom",
  "gap",
  "rowGap",
  "columnGap",
  "flexBasis",
  "padding",
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "margin",
  "marginTop",
  "marginBottom",
  "marginLeft",
  "marginRight",
  "borderWidth",
  "borderTopWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderRightWidth",
  "borderRadius",
]);

/** react-pdf style (points, RN shorthands) → CSS style. */
export function toCss(style?: Style): React.CSSProperties {
  if (!style) return {};
  const out: Record<string, string | number> = {};
  const put = (k: string, v: string | number) => {
    out[k] = typeof v === "number" && LENGTHS.has(k) ? `${v}pt` : v;
  };
  for (const [k, v] of Object.entries(style)) {
    if (v === undefined) continue;
    if (k === "fontFamily") {
      out.fontFamily = (Array.isArray(v) ? v : [String(v)]).map((f) => `"${f}"`).join(", ");
    } else if (k === "paddingHorizontal" || k === "marginHorizontal") {
      const base = k.startsWith("p") ? "padding" : "margin";
      put(`${base}Left`, v as number);
      put(`${base}Right`, v as number);
    } else if (k === "paddingVertical" || k === "marginVertical") {
      const base = k.startsWith("p") ? "padding" : "margin";
      put(`${base}Top`, v as number);
      put(`${base}Bottom`, v as number);
    } else if (!Array.isArray(v)) put(k, v);
  }
  return out as React.CSSProperties;
}

const hlAttrs = (hl?: HL) =>
  hl ? { "data-sec": hl.sec, "data-item": hl.item, "data-field": hl.field, "data-part": hl.part } : undefined;

const BOX_BASE: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  position: "relative",
  borderStyle: "solid",
  borderWidth: 0,
  minWidth: 0,
};

export const htmlPrims: Prims = {
  target: "html",
  Page: ({ size, style, children }) => (
    <div className="rs-page" style={{ ...BOX_BASE, width: `${size.w}pt`, minHeight: `${size.h}pt`, ...toCss(style) }}>
      {children}
    </div>
  ),
  Box: ({ style, hl, keep, onDark, children }) => (
    <div
      {...hlAttrs(hl)}
      className={onDark ? "rs-on-dark" : undefined}
      style={{ ...BOX_BASE, ...(keep ? { breakInside: "avoid" } : null), ...toCss(style) }}
    >
      {children}
    </div>
  ),
  Text: ({ style, hl, guard, children }) => (
    <div {...hlAttrs(hl)} style={{ ...(guard ? { breakAfter: "avoid" } : null), ...toCss(style) }}>
      {children}
    </div>
  ),
  Span: ({ style, children }) => <span style={toCss(style)}>{children}</span>,
  Link: ({ href, style, children }) =>
    href ? (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.preventDefault()} style={{ color: "inherit", textDecoration: "none", ...toCss(style) }}>
        {children}
      </a>
    ) : (
      <span style={toCss(style)}>{children}</span>
    ),
  // eslint-disable-next-line @next/next/no-img-element -- data: URLs, sized in points
  Img: ({ src, style }) => <img src={src} alt="" style={{ display: "block", objectFit: "cover", ...toCss(style) }} />,
  Icon: ({ name, size, color, style }) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ width: `${size}pt`, height: `${size}pt`, flexShrink: 0, ...toCss(style) }}
    >
      {ICONS[name].map((s, i) =>
        s.t === "path" ? (
          <path key={i} d={s.d} />
        ) : s.t === "circle" ? (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} />
        ) : (
          <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} />
        )
      )}
    </svg>
  ),
};
