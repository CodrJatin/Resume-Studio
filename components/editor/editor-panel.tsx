"use client";

import { useDeferredValue, useMemo } from "react";
import { ClipboardCopy, Copy, Download, LayoutTemplate, Ellipsis, FileDown, FileJson, FileText, Hash, Link2, ListChecks, Palette, Pencil, RotateCcw, TextCursorInput, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspace, type EditorTab } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { templateDef } from "@/lib/resume/design";
import { downloadJSON, slug } from "@/lib/backup";
import { ResumeData } from "@/lib/types";
import { ContentTab } from "./content-tab";
import { DesignTab } from "./design-tab";
import { TemplatesTab } from "./templates-tab";
import { HistoryControls } from "./history-controls";
import { ReviewTab } from "./review-tab";
import { reviewResume } from "@/lib/resume/review";
import { toJsonResume } from "@/lib/resume/json-resume";
import { downloadText, resumeAsText } from "@/lib/resume/plain-text";

export function EditorPanel({ resume }: { resume: ResumeData }) {
  const store = useResumeStore();
  const ws = useWorkspace();
  const { isMobile } = useSidebar();

  const onChange = store.updateActiveResume;
  const visible = resume.sections.filter((s) => s.enabled).length;
  const templateName = templateDef(resume.template).name;
  const deferred = useDeferredValue(resume);
  const { pageCount } = ws;
  const toFix = useMemo(() => {
    const { counts } = reviewResume(deferred, pageCount);
    return counts.fix + counts.improve;
  }, [deferred, pageCount]);

  const name = slug(resume.title);
  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(resumeAsText(resume, "plain"));
      toast.success("Copied as plain text", { description: "Ready to paste into an application form." });
    } catch {
      toast.error("Couldn’t reach the clipboard. Try Export → Plain text instead.");
    }
  };

  const focusTitle = () => {
    const el = document.getElementById("doc-title") as HTMLInputElement | null;
    el?.focus();
    el?.select();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
        {isMobile && <SidebarTrigger className="-ml-1 text-muted-foreground" />}
        <div className="flex min-w-0 flex-1 flex-col">
          <input
            id="doc-title"
            value={resume.title}
            onChange={(e) => onChange({ ...resume, title: e.target.value })}
            onBlur={(e) => !e.target.value.trim() && onChange({ ...resume, title: "Untitled resume" })}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            aria-label="Resume name"
            spellCheck={false}
            className="-ml-1.5 w-full truncate rounded-md bg-transparent px-1.5 py-0.5 text-[15px] font-semibold tracking-tight outline-none hover:bg-muted focus:bg-muted focus:ring-3 focus:ring-ring/30"
          />
          <span className="truncate text-xs text-muted-foreground">
            {templateName} template · {visible} section{visible === 1 ? "" : "s"} on page · edited {resume.updatedAt}
          </span>
        </div>
        <HistoryControls />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Resume actions" className="text-muted-foreground">
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onSelect={() => setTimeout(focusTitle, 0)}>
              <Pencil /> Rename
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => store.duplicateResume(resume.id)}>
              <Copy /> Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => ws.setShareOpen(true)}>
              <Link2 /> Share link…
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={copyText}>
              <ClipboardCopy /> Copy as plain text
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Download /> Export
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-56">
                <DropdownMenuItem onSelect={ws.downloadPdf}>
                  <FileDown /> PDF
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => downloadText(`${name}.md`, resumeAsText(resume, "markdown"), "text/markdown")}>
                  <Hash /> Markdown
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => downloadText(`${name}.txt`, resumeAsText(resume, "plain"))}>
                  <FileText /> Plain text
                </DropdownMenuItem>
                <DropdownMenuSeparator />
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
              </DropdownMenuSubContent>
            </DropdownMenuSub>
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
            <DropdownMenuSeparator />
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
      </header>

      <Tabs value={ws.tab} onValueChange={(v) => ws.setTab(v as EditorTab)} className="flex min-h-0 flex-1 flex-col gap-0">
        <div className="shrink-0 border-b px-3 sm:px-4">
          <TabsList variant="line" className="h-11 gap-2 p-0">
            <TabsTrigger value="content" className="px-1.5 after:bg-foreground">
              <TextCursorInput /> Content
            </TabsTrigger>
            <TabsTrigger value="templates" className="px-1.5 after:bg-foreground">
              <LayoutTemplate /> Templates
            </TabsTrigger>
            <TabsTrigger value="design" className="px-1.5 after:bg-foreground">
              <Palette /> Design
            </TabsTrigger>
            <TabsTrigger value="review" className="px-1.5 after:bg-foreground">
              <ListChecks /> Review
              {toFix > 0 && (
                <span className="ml-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-muted px-1 text-[10px] font-semibold tabular-nums text-muted-foreground" aria-label={`${toFix} suggestions`}>
                  {toFix}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <TabsContent value="content" className="px-3 pt-4 pb-28 sm:px-4 md:pb-10">
            <ContentTab resume={resume} onChange={onChange} />
          </TabsContent>
          <TabsContent value="templates" className="px-3 pt-4 pb-28 sm:px-4 md:pb-10">
            <TemplatesTab resume={resume} onChange={onChange} />
          </TabsContent>
          <TabsContent value="design" className="px-3 pt-4 pb-28 sm:px-4 md:pb-10">
            <DesignTab resume={resume} onChange={onChange} />
          </TabsContent>
          <TabsContent value="review" className="px-3 pt-4 pb-28 sm:px-4 md:pb-10">
            <ReviewTab resume={resume} onChange={onChange} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
