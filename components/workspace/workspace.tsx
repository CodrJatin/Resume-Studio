"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Eye, FilePlus2, HardDriveUpload, Pencil } from "lucide-react";

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EditorPanel } from "@/components/editor/editor-panel";
import { AddSectionDialog } from "@/components/editor/add-section-dialog";
import { PreviewPanel } from "@/components/preview/preview-panel";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { chromeAccent } from "@/lib/accent";
import { SectionType } from "@/lib/types";
import { newSection } from "@/lib/resume/sections";
import { AppSidebar } from "./app-sidebar";
import { BrandMark } from "./brand-mark";
import { CommandMenu } from "./command-menu";
import { ConfirmDialog } from "./confirm-dialog";
import { DocHeader } from "./doc-header";
import { ProfileSheet } from "./profile-sheet";
import { ShareDialog } from "./share-dialog";
import { NewResumeDialog } from "./new-resume-dialog";
import { WorkspaceProvider, useWorkspace, type MobileView } from "./workspace-context";

const WIDE_QUERY = "(min-width: 1024px)";
function useIsWide() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(WIDE_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(WIDE_QUERY).matches,
    () => true
  );
}

/** App-wide shortcuts: undo, redo, save a version. */
function Shortcuts() {
  const { undo, redo, activeResume } = useResumeStore();
  const ws = useWorkspace();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || !activeResume) return;
      // Leave dialogs (command menu, confirmations) to their own keys.
      if ((e.target as HTMLElement)?.closest?.("[role=dialog]")) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        redo();
      } else if (k === "s") {
        e.preventDefault();
        ws.setHistoryOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo, activeResume, ws]);
  return null;
}

/** /studio?new=1 (the landing page's "Start a new resume") opens the New resume dialog once. */
function NewFromLink() {
  const { mounted } = useResumeStore();
  const { setNewResumeOpen } = useWorkspace();
  useEffect(() => {
    if (!mounted) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("new") !== "1") return;
    url.searchParams.delete("new");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    setNewResumeOpen(true);
  }, [mounted, setNewResumeOpen]);
  return null;
}

/** The chrome borrows the open resume's accent colour. */
function AccentSync() {
  const { activeResume } = useResumeStore();
  const { resolvedTheme } = useTheme();
  const color = activeResume?.themeColor ?? "#000000";

  useEffect(() => {
    const { brand, brandForeground } = chromeAccent(color, resolvedTheme === "dark");
    const root = document.documentElement.style;
    root.setProperty("--brand", brand);
    root.setProperty("--brand-foreground", brandForeground);
  }, [color, resolvedTheme]);

  return null;
}

function EmptyState() {
  const ws = useWorkspace();
  return (
    <div className="mat flex flex-1 flex-col">
      <header className="flex h-14 items-center border-b bg-background px-3">
        <SidebarTrigger className="text-muted-foreground" />
      </header>
      <div className="grid flex-1 place-items-center p-6">
        <div className="flex max-w-sm flex-col items-center rounded-2xl border bg-background p-8 text-center shadow-sm">
          <BrandMark className="size-10" />
          <h1 className="mt-4 text-lg font-semibold tracking-tight">No resumes in this browser</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Start a new one from your default profile, or restore a backup from the sidebar.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button onClick={() => ws.setNewResumeOpen(true)}>
              <FilePlus2 /> New resume
            </Button>
            <Button variant="outline" onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}>
              <HardDriveUpload /> Import backup
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-1">
      <div className="flex w-full flex-col gap-3 p-4 lg:w-[44%]">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="mt-6 h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
      <div className="mat hidden flex-1 lg:block" />
    </div>
  );
}

function Studio() {
  const store = useResumeStore();
  const ws = useWorkspace();
  const wide = useIsWide();
  const resume = store.activeResume;

  const addSection = (type: SectionType, title?: string) => {
    if (!resume) return;
    const section = newSection(type, title);
    store.updateActiveResume({ ...resume, sections: [...resume.sections, section] });
    ws.jumpTo(section.id);
  };

  let body: React.ReactNode;
  if (!store.mounted) body = <LoadingState />;
  else if (!resume) body = <EmptyState />;
  else if (wide)
    body = (
      <div className="flex min-h-0 flex-1 flex-col">
        <DocHeader resume={resume} />
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
          <ResizablePanel defaultSize="62" minSize="40" className="min-w-0">
            <PreviewPanel resume={resume} editable />
          </ResizablePanel>
          <ResizableHandle className="w-px bg-border transition-colors hover:bg-brand data-[separator=active]:bg-brand after:w-2" />
          <ResizablePanel defaultSize="38" minSize="26" maxSize="52" className="min-w-0">
            <EditorPanel resume={resume} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    );
  else
    body = (
      <div className="relative flex min-h-0 flex-1 flex-col">
        <DocHeader resume={resume} />
        {ws.mobileView === "edit" ? <EditorPanel resume={resume} /> : <PreviewPanel resume={resume} editable={false} />}
        <ToggleGroup
          type="single"
          value={ws.mobileView}
          onValueChange={(v) => v && ws.setMobileView(v as MobileView)}
          className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-xl border bg-background p-1 shadow-lg"
          aria-label="Switch between editor and preview"
        >
          <ToggleGroupItem value="edit" className="h-9 gap-1.5 px-5 data-[state=on]:bg-foreground data-[state=on]:text-background">
            <Pencil /> Edit
          </ToggleGroupItem>
          <ToggleGroupItem value="preview" className="h-9 gap-1.5 px-5 data-[state=on]:bg-foreground data-[state=on]:text-background">
            <Eye /> Preview
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    );

  return (
    <>
      <AppSidebar />
      <SidebarInset className="min-h-0 overflow-hidden md:peer-data-[variant=inset]:shadow-[0_0_0_1px_var(--border),0_2px_10px_rgb(0_0_0/0.04)] h-svh md:h-[calc(100svh-1rem)]">
        {body}
      </SidebarInset>
      <CommandMenu />
      <ProfileSheet />
      <ConfirmDialog />
      <ShareDialog />
      <NewResumeDialog />
      <AddSectionDialog open={ws.addSectionOpen} onOpenChange={ws.setAddSectionOpen} existing={resume?.sections.map((s) => s.type) ?? []} onAdd={addSection} />
    </>
  );
}

export function Workspace() {
  return (
    <WorkspaceProvider>
      <SidebarProvider className="h-svh overflow-hidden">
        <AccentSync />
        <Shortcuts />
        <NewFromLink />
        <Studio />
      </SidebarProvider>
    </WorkspaceProvider>
  );
}
