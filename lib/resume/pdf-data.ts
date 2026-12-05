import type { ResumeData } from "@/lib/types";
import { decodeShare, encodeShare } from "./share";

/**
 * Every PDF this app makes carries its resume as data, so it can be opened
 * again later with nothing lost to text extraction. The data sits in a custom
 * entry of the PDF's document-info dictionary, which readers don't display.
 * It's the same compact, compressed form a share link uses, and holds only
 * what is on the page: no photo, hidden entries or job notes.
 */
// The key holding the resume inside the PDF. Kept from the old name so earlier PDFs still open.
const KEY = "ResumeStudio";

export async function embedResume(pdf: ArrayBuffer, r: ResumeData): Promise<Uint8Array> {
  const { PDFDocument, PDFDict, PDFName, PDFString } = await import("pdf-lib");
  const doc = await PDFDocument.load(pdf, { updateMetadata: false });
  // pdf-lib writes these as proper Unicode; the renderer garbles anything past ASCII ("–", "ë").
  const name = r.personalInfo.name.trim();
  doc.setTitle(name ? `${name} – Resume` : r.title);
  if (name) doc.setAuthor(name);
  doc.setCreator("Resume Lib");
  const info = doc.context.lookup(doc.context.trailerInfo.Info, PDFDict);
  info.set(PDFName.of(KEY), PDFString.of(await encodeShare(r)));
  return doc.save({ useObjectStreams: false, updateFieldAppearances: false });
}

export async function readResumeFromPdf(file: Blob): Promise<ResumeData> {
  const { PDFDocument, PDFDict, PDFName, PDFString, PDFHexString } = await import("pdf-lib");
  let token: string | undefined;
  try {
    const doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false, ignoreEncryption: true });
    const ref = doc.context.trailerInfo.Info;
    const info = ref ? doc.context.lookupMaybe(ref, PDFDict) : undefined;
    const value = info?.get(PDFName.of(KEY));
    if (value instanceof PDFString || value instanceof PDFHexString) token = value.decodeText();
  } catch {
    throw new Error("That file couldn’t be read as a PDF.");
  }
  if (!token) {
    throw new Error("This PDF wasn’t made with Resume Lib, or was saved again by another app. Only Resume Lib PDFs can be opened for now.");
  }
  return decodeShare(token);
}
