"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Copy,
  Download,
  History,
  Redo2,
  Undo2,
  HardDriveDownload,
  LayoutList,
  LayoutTemplate,
  Link2,
  ClipboardCopy,
  ListChecks,
  Monitor,
  Moon,
  Palette,
  PanelLeft,
  Plus,
  Printer,
  Scan,
  Shrink,
  Sun,
  TextCursorInput,
  UserRound,
} from "lucide-react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useSidebar } from "@/components/ui/sidebar";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { TEMPLATES } from "@/lib/resume/design";
import { downloadJSON } from "@/lib/backup";
import { resumeAsText } from "@/lib/resume/plain-text";
import { ResumeChip } from "./template-thumb";
import { useWorkspace } from "./workspace-context";

export function CommandMenu() {
  const ws = useWorkspace();
  const store = useResumeStore();
  const { toggleSidebar } = useSidebar();
  const { setTheme } = useTheme();
  const { commandOpen, setCommandOpen } = ws;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commandOpen, setCommandOpen]);

  const run = (fn: () => void) => () => {
    setCommandOpen(false);
    fn();
  };

  const active = store.activeResume;

  return (
    <CommandDialog open={commandOpen} onOpenChange={setCommandOpen} title="Command menu" description="Search resumes and actions" className="top-[14vh] sm:max-w-2xl">
      <Command>
        <CommandInput placeholder="Type a command or search resumes…" />
        <CommandList className="max-h-[min(560px,64vh)] p-1.5">
          <CommandEmpty>Nothing matches. Try “pdf” or a resume name.</CommandEmpty>

          {store.resumes.length > 0 && (
            <CommandGroup heading="Resumes">
              {store.resumes.map((r) => (
                <CommandItem key={r.id} value={`resume ${r.title} ${r.id}`} onSelect={run(() => ws.openResume(r.id))}>
                  <ResumeChip color={r.themeColor} className="h-5 w-4 py-0.5" />
                  <span className="truncate">{r.title}</span>
                  {r.id === active?.id && <CommandShortcut>Open</CommandShortcut>}
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem onSelect={run(() => ws.setNewResumeOpen(true))}>
              <Plus /> New resume
            </CommandItem>
            {active && (
              <>
                <CommandItem onSelect={run(ws.downloadPdf)}>
                  <Download /> Download PDF
                </CommandItem>
                <CommandItem onSelect={run(ws.printResume)}>
                  <Printer /> Print
                  <CommandShortcut>Ctrl P</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setShareOpen(true))} keywords={["link", "send", "url"]}>
                  <Link2 /> Share link…
                </CommandItem>
                <CommandItem
                  keywords={["clipboard", "text", "paste", "form"]}
                  onSelect={run(() =>
                    navigator.clipboard
                      .writeText(resumeAsText(active, "plain"))
                      .then(() => toast.success("Copied as plain text"))
                      .catch(() => toast.error("Couldn’t reach the clipboard"))
                  )}
                >
                  <ClipboardCopy /> Copy as plain text
                </CommandItem>
                {store.canUndo && (
                  <CommandItem onSelect={run(store.undo)}>
                    <Undo2 /> Undo
                    <CommandShortcut>Ctrl Z</CommandShortcut>
                  </CommandItem>
                )}
                {store.canRedo && (
                  <CommandItem onSelect={run(store.redo)}>
                    <Redo2 /> Redo
                    <CommandShortcut>Ctrl Shift Z</CommandShortcut>
                  </CommandItem>
                )}
                <CommandItem onSelect={run(() => setTimeout(() => ws.setHistoryOpen(true), 50))}>
                  <History /> Versions…
                  <CommandShortcut>Ctrl S</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={run(() => store.duplicateResume(active.id))}>
                  <Copy /> Duplicate this resume
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setAddSectionOpen(true))}>
                  <LayoutList /> Add a section
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setTab("content"))}>
                  <TextCursorInput /> Go to Content
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setTab("templates"))}>
                  <LayoutTemplate /> Go to Templates
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setTab("design"))}>
                  <Palette /> Go to Design
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setTab("review"))} keywords={["check", "score", "ats", "job", "keywords", "tailor"]}>
                  <ListChecks /> Review resume and match a job
                </CommandItem>
                <CommandItem onSelect={run(ws.fitToPage)}>
                  <Shrink /> Fit content to one page
                </CommandItem>
                <CommandItem onSelect={run(ws.requestFit)}>
                  <Scan /> Fit page to width
                </CommandItem>
              </>
            )}
            <CommandItem onSelect={run(toggleSidebar)}>
              <PanelLeft /> Toggle sidebar
              <CommandShortcut>Ctrl B</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={run(() => ws.setProfileOpen(true))}>
              <UserRound /> Edit default profile
            </CommandItem>
            <CommandItem
              onSelect={run(() =>
                downloadJSON(`resume-studio-backup-${new Date().toLocaleDateString("en-CA")}`, store.exportBackup())
              )}
            >
              <HardDriveDownload /> Export backup
            </CommandItem>
          </CommandGroup>

          {active && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Templates">
                {TEMPLATES.map((t) => (
                  <CommandItem
                    key={t.id}
                    value={`template ${t.name} ${t.note}`}
                    onSelect={run(() => store.updateActiveResume({ ...active, template: t.id }))}
                  >
                    <LayoutTemplate /> Use {t.name} template
                    {active.template === t.id && <CommandShortcut>Current</CommandShortcut>}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          <CommandSeparator />
          <CommandGroup heading="Theme">
            <CommandItem onSelect={run(() => setTheme("light"))}>
              <Sun /> Light
            </CommandItem>
            <CommandItem onSelect={run(() => setTheme("dark"))}>
              <Moon /> Dark
            </CommandItem>
            <CommandItem onSelect={run(() => setTheme("system"))}>
              <Monitor /> Match system
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
