import { Document, Font, pdf } from "@react-pdf/renderer";

import type { ResumeData } from "@/lib/types";
import { FONTS, FONT_STYLES, FONT_WEIGHTS, extFamilyName, familyName, fontFile } from "@/lib/resume/design";
import { pdfPrims } from "./pdf-prims";
import { PrimsProvider } from "./primitives";
import { ResumeDocumentBody } from "./templates";
import { embedResume } from "@/lib/resume/pdf-data";

let registered = false;

/** Register every face once: TTF builds of the fonts the preview uses. */
function registerFonts() {
  if (registered) return;
  registered = true;
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  for (const f of FONTS) {
    for (const [family, subset] of [
      [familyName(f.id), "latin"],
      [extFamilyName(f.id), "latin-ext"],
    ] as const) {
      Font.register({
        family,
        fonts: FONT_WEIGHTS.flatMap((fontWeight) =>
          FONT_STYLES.map((fontStyle) => ({ src: origin + fontFile(f, subset, fontWeight, fontStyle, "ttf"), fontWeight, fontStyle }))
        ),
      });
    }
  }
  // Never hyphenate words in a resume.
  Font.registerHyphenationCallback((word) => [word]);
}

export function ResumePdfDocument({ data }: { data: ResumeData }) {
  return (
    <Document title={data.personalInfo.name ? `${data.personalInfo.name} – Resume` : data.title} author={data.personalInfo.name} creator="Resume Studio" producer="Resume Studio">
      <PrimsProvider value={pdfPrims()}>
        <ResumeDocumentBody r={data} />
      </PrimsProvider>
    </Document>
  );
}

export async function renderPdf(data: ResumeData): Promise<Blob> {
  registerFonts();
  const blob = await pdf(<ResumePdfDocument data={data} />).toBlob();
  try {
    // Carry the resume inside the file so it can be imported again later.
    const bytes = await embedResume(await blob.arrayBuffer(), data);
    return new Blob([bytes as BlobPart], { type: "application/pdf" });
  } catch (e) {
    console.error("Couldn't embed resume data in the PDF", e);
    return blob;
  }
}
