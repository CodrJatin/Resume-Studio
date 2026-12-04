import { Circle, Image, Link, Page, Path, Rect, Svg, Text, View } from "@react-pdf/renderer";
import type { Style as PdfStyle } from "@react-pdf/stylesheet";

import type { Prims, Style } from "./primitives";
import { ICONS } from "./primitives";

const s = (style?: Style) => (style ?? {}) as unknown as PdfStyle;

export function pdfPrims(): Prims {
  return {
    target: "pdf",
    Page: ({ size, style, children }) => (
      <Page size={[size.w, size.h]} style={s(style)} wrap>
        {children}
      </Page>
    ),
    Box: ({ style, fixed, keep, guard, children }) => (
      <View style={s(style)} fixed={fixed} wrap={keep ? false : undefined} minPresenceAhead={guard}>
        {children}
      </View>
    ),
    Text: ({ style, guard, children }) => (
      <Text style={s(style)} minPresenceAhead={guard}>
        {children}
      </Text>
    ),
    Span: ({ style, children }) => <Text style={s(style)}>{children}</Text>,
    Link: ({ href, style, children }) =>
      href ? (
        // Colour comes from the surrounding Text (react-pdf has no "inherit").
        <Link src={href} style={{ textDecoration: "none", ...s(style) } as PdfStyle}>
          {children}
        </Link>
      ) : (
        <Text style={s(style)}>{children}</Text>
      ),
    // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
    Img: ({ src, style }) => <Image src={src} style={{ objectFit: "cover", ...s(style) } as PdfStyle} />,
    Icon: ({ name, size: px, color, style }) => (
      <Svg viewBox="0 0 24 24" style={{ width: px, height: px, ...s(style) } as PdfStyle}>
        {ICONS[name].map((sh, i) =>
          sh.t === "path" ? (
            <Path key={i} d={sh.d} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : sh.t === "circle" ? (
            <Circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} stroke={color} strokeWidth={2} fill="none" />
          ) : (
            <Rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} rx={sh.rx} stroke={color} strokeWidth={2} fill="none" />
          )
        )}
      </Svg>
    ),
  };
}
