import type { ResumeData } from "@/lib/types";
import { normalizeResume } from "./normalize";

/**
 * Share links carry the whole resume in the URL fragment, compressed. The
 * fragment never reaches a server, so nothing is uploaded or stored anywhere:
 * whoever has the link has the resume, and nobody else does.
 */

const PREFIX = "r1."; // format version, so links keep working if this changes

function toBase64Url(bytes: Uint8Array) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

/** What goes into a link: the design and visible content. No photo, no job notes, no hidden entries. */
export function shareable(r: ResumeData): ResumeData {
  const { photo: _photo, ...personalInfo } = r.personalInfo;
  void _photo;
  return {
    ...r,
    personalInfo,
    targetJob: undefined,
    sections: r.sections.filter((s) => s.enabled).map((s) => ({ ...s, items: s.items.filter((it) => !it.hidden) })),
  };
}

export async function encodeShare(r: ResumeData): Promise<string> {
  const json = JSON.stringify(shareable(r));
  const packed = await pipe(new TextEncoder().encode(json), new CompressionStream("deflate-raw"));
  return PREFIX + toBase64Url(packed);
}

export async function decodeShare(token: string): Promise<ResumeData> {
  if (!token.startsWith(PREFIX)) throw new Error("This link isn't a Resume Studio share link.");
  try {
    const bytes = await pipe(fromBase64Url(token.slice(PREFIX.length)), new DecompressionStream("deflate-raw"));
    const r = normalizeResume(JSON.parse(new TextDecoder().decode(bytes)));
    if (r) return r;
  } catch {
    // fall through
  }
  throw new Error("This link is incomplete or damaged. Ask for it to be sent again.");
}

export async function shareUrl(r: ResumeData) {
  return `${location.origin}/view#${await encodeShare(r)}`;
}
