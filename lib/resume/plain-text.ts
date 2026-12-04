import type { ResumeData } from "@/lib/types";
import { bulletLines, stripInline } from "./rich-text";
import { contacts, dateRange, tagGroups, visibleSections } from "./view";

/**
 * The resume as text: for pasting into application forms ("plain") or into
 * a README, a doc or an email ("markdown"). Follows what is on the page:
 * hidden entries and switched-off sections are left out.
 */
export function resumeAsText(r: ResumeData, format: "plain" | "markdown"): string {
  const md = format === "markdown";
  const inline = (t: string) => (md ? t.trim() : stripInline(t).trim());
  const p = r.personalInfo;
  const out: string[] = [];

  if (p.name.trim()) out.push(md ? `# ${p.name.trim()}` : p.name.trim().toUpperCase());
  if (p.headline.trim()) out.push(md ? `**${p.headline.trim()}**` : p.headline.trim());
  const c = contacts(p).map((x) => (md && x.href && x.kind !== "location" ? `[${x.text}](${x.href})` : x.text));
  if (c.length) out.push(c.join(md ? " · " : " | "));
  if (p.summary.trim()) out.push("", inline(p.summary));

  for (const s of visibleSections(r)) {
    out.push("", md ? `## ${s.title}` : s.title.toUpperCase(), ...(md ? [] : ["-".repeat(Math.min(40, s.title.length))]));

    if (s.kind === "tags") {
      for (const g of tagGroups(s)) {
        const tags = g.tags.map(inline).join(", ");
        out.push(g.label ? (md ? `- **${g.label}:** ${tags}` : `${g.label}: ${tags}`) : md ? `- ${tags}` : tags);
      }
      continue;
    }

    if (s.kind === "pairs") {
      out.push(s.items.map((it) => [it.title?.trim(), it.subtitle?.trim()].filter(Boolean).join(md ? " — " : " - ")).map((x) => (md ? `- ${x}` : x)).join(md ? "\n" : ", "));
      continue;
    }

    s.items.forEach((it, i) => {
      if (i > 0) out.push("");
      const head = [it.title?.trim(), it.subtitle?.trim()].filter(Boolean).join(md ? ", " : " | ");
      const meta = [it.location?.trim(), dateRange(it)].filter(Boolean).join(" | ");
      if (head) out.push(md ? `### ${head}` : head);
      if (meta) out.push(md ? `*${meta}*` : meta);
      if (it.url?.trim()) out.push(it.url.trim());
      for (const b of bulletLines(it.description)) out.push(`${md ? "-" : "•"} ${inline(b)}`);
    });
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

export function downloadText(filename: string, text: string, type = "text/plain") {
  const blob = new Blob([text], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
