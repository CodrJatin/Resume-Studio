import { FONTS, FONT_STYLES, FONT_WEIGHTS, UNICODE_LATIN, UNICODE_LATIN_EXT, extFamilyName, familyName, fontFile } from "@/lib/resume/design";

/**
 * @font-face rules for the resume typefaces. Both subsets are declared under
 * the main family (the browser picks by unicode-range) and the latin-ext file
 * also gets its own family, mirroring how the PDF falls back.
 */
function css() {
  const rules: string[] = [];
  for (const f of FONTS) {
    for (const w of FONT_WEIGHTS) {
      for (const st of FONT_STYLES) {
        const face = (family: string, subset: "latin" | "latin-ext", range: string) =>
          `@font-face{font-family:"${family}";font-style:${st};font-weight:${w};font-display:swap;src:url(${fontFile(f, subset, w, st)}) format("woff2");unicode-range:${range}}`;
        rules.push(face(familyName(f.id), "latin", UNICODE_LATIN));
        rules.push(face(familyName(f.id), "latin-ext", UNICODE_LATIN_EXT));
        rules.push(face(extFamilyName(f.id), "latin-ext", UNICODE_LATIN_EXT));
      }
    }
  }
  return rules.join("\n");
}

export function ResumeFontFaces() {
  return <style id="resume-fonts" dangerouslySetInnerHTML={{ __html: css() }} />;
}
