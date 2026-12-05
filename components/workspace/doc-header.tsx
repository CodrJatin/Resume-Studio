"use client";

import { ChevronDown, ClipboardCopy, Copy, Download, Ellipsis, FileDown, FileJson, FileText, Hash, Link2, LoaderCircle, Pencil, Printer, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HistoryControls } from "@/components/editor/history-controls";
import { useWorkspace } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { templateDef } from "@/lib/resume/design";
import { downloadJSON, slug } from "@/lib/backup";
import { toJsonResume } from "@/lib/resume/json-resume";
import { downloadText, resumeAsText } from "@/lib/resume/plain-text";
import type { ResumeData } from "@/lib/types";

/** The document bar: name, history, and everything that sends the resume somewhere. */
export function DocHeader({ resume }: { resume: ResumeData }) {
  const store = useResumeStore();
  const ws = useWorkspace();
  const { isMobile } = useSidebar();
  const onChange = store.updateActiveResume;
  const name = slug(resume.title);
  const visible = resume.sections.filter((s) => s.enabled).length;

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(resumeAsText(resume, "plain"));
      toast.success("Copied as plain text", { description: "Ready to paste into an application form." });
    } catch {
      toast.error("Couldn’t reach the clipboard. Try Plain text from the download menu instead.");
    }
  };

  const focusTitle = () => {
    const el = document.getElementById("doc-title") as HTMLInputElement | null;
    el?.focus();
    el?.select();
  };

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-3 sm:px-4">
      {isMobile && <SidebarTrigger className="-ml-1 text-muted-foreground" />}
      <div className="flex min-w-20 flex-1 flex-col">
        <input
          id="doc-title"
          value={resume.title}
          onChange={(e) => onChange({ ...resume, title: e.target.value })}
          onBlur={(e) => !e.target.value.trim() && onChange({ ...resume, title: "Untitled resume" })}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          aria-label="Resume name"
          spellCheck={false}
          className="-ml-1.5 w-full max-w-md truncate rounded-md bg-transparent px-1.5 py-0.5 text-[15px] font-semibold tracking-tight outline-none hover:bg-muted focus:bg-muted focus:ring-3 focus:ring-ring/30"
        />
        <span className="truncate text-xs text-muted-foreground">
          {templateDef(resume.template).name} template · {visible} section{visible === 1 ? "" : "s"} on page · edited {resume.updatedAt}
        </span>
      </div>

      <HistoryControls />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Resume actions" className="text-muted-foreground">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onSelect={() => setTimeout(focusTitle, 0)}>
            <Pencil /> Rename
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => store.duplicateResume(resume.id)}>
            <Copy /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => ws.setShareOpen(true)} className="sm:hidden">
            <Link2 /> Share link…
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() =>
              ws.askConfirm({
                title: "Reset this resume?",
                description: `Every section in “${resume.title}” goes back to the sample content. Its name and design stay as they are.`,
                confirmText: "Reset content",
                destructive: true,
                onConfirm: () => store.resetResume(resume.id),
              })
            }
          >
            <RotateCcw /> Reset content
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() =>
              ws.askConfirm({
                title: "Delete this resume?",
                description: `“${resume.title}” will be removed from this browser. Export a backup first if you might want it back.`,
                confirmText: "Delete resume",
                destructive: true,
                onConfirm: () => store.deleteResume(resume.id),
              })
            }
          >
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <span aria-hidden className="mx-1 hidden h-5 w-px shrink-0 bg-border sm:block" />

      <Button variant="outline" onClick={() => ws.setShareOpen(true)} aria-label="Share link" className="hidden gap-1.5 sm:inline-flex">
        <Link2 />
        <span className="hidden md:inline">Share</span>
      </Button>

      <div className="flex shrink-0 items-stretch overflow-hidden rounded-lg bg-primary text-primary-foreground">
        <Button onClick={ws.downloadPdf} disabled={ws.isDownloading} className="gap-1.5 rounded-none">
          {ws.isDownloading ? <LoaderCircle className="animate-spin" /> : <Download />}
          <span className="hidden sm:inline">{ws.isDownloading ? "Generating…" : "Download PDF"}</span>
          <span className="sr-only sm:hidden">Download PDF</span>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button aria-label="More ways to export" className="w-8 rounded-none border-l border-primary-foreground/20 px-0">
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuItem onSelect={ws.downloadPdf}>
              <FileDown /> PDF
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={ws.printResume}>
              <Printer /> Print
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={copyText}>
              <ClipboardCopy /> Copy as plain text
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Other formats</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => downloadText(`${name}.md`, resumeAsText(resume, "markdown"), "text/markdown")}>
              <Hash /> Markdown
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => downloadText(`${name}.txt`, resumeAsText(resume, "plain"))}>
              <FileText /> Plain text
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => downloadJSON(`${name}.resume`, toJsonResume(resume))}>
              <FileJson />
              <span className="flex flex-col">
                JSON Resume
                <span className="text-xs text-muted-foreground">For jsonresume.org tools</span>
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => downloadJSON(name, resume)}>
              <FileJson />
              <span className="flex flex-col">
                Resume Studio file
                <span className="text-xs text-muted-foreground">Design included, to import later</span>
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
