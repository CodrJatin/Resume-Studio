"use client";

import type { ResumeData } from "@/lib/types";
import { htmlPrims } from "./html-prims";
import { PrimsProvider } from "./primitives";
import { ResumeDocumentBody } from "./templates";

/** The resume as HTML, in points, with the same fonts and layout as the PDF. */
export function ResumeHtml({ data }: { data: ResumeData }) {
  return (
    <PrimsProvider value={htmlPrims}>
      <ResumeDocumentBody r={data} />
    </PrimsProvider>
  );
}
