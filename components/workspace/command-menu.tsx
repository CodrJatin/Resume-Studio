"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import {
  Copy,
  Download,
  HardDriveDownload,
  LayoutList,
  LayoutTemplate,
  Monitor,
  Moon,
  Palette,
  PanelLeft,
  Plus,
  Printer,
  Scan,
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
import { TEMPLATE_OPTIONS } from "@/lib/constants";
import { downloadJSON } from "@/lib/backup";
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
    <CommandDialog open={commandOpen} onOpenChange={setCommandOpen} title="Command menu" description="Search resumes and actions">
      <Command>
        <CommandInput placeholder="Type a command or search resumes…" />
        <CommandList className="max-h-[min(420px,60vh)]">
          <CommandEmpty>Nothing matches. Try “pdf” or a resume name.</CommandEmpty>

          {store.resumes.length > 0 && (
            <CommandGroup heading="Resumes">
              {store.resumes.map((r) => (
                <CommandItem key={r.id} value={`resume ${r.title} ${r.id}`} onSelect={run(() => store.openResume(r.id))}>
                  <ResumeChip color={r.themeColor} className="h-5 w-4 py-0.5" />
                  <span className="truncate">{r.title}</span>
                  {r.id === active?.id && <CommandShortcut>Open</CommandShortcut>}
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem onSelect={run(store.createNewResume)}>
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
                <CommandItem onSelect={run(() => store.duplicateResume(active.id))}>
                  <Copy /> Duplicate this resume
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setAddSectionOpen(true))}>
                  <LayoutList /> Add a section
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setTab("content"))}>
                  <TextCursorInput /> Go to Content
                </CommandItem>
                <CommandItem onSelect={run(() => ws.setTab("design"))}>
                  <Palette /> Go to Design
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
                {TEMPLATE_OPTIONS.map((t) => (
                  <CommandItem
                    key={t.value}
                    value={`template ${t.label}`}
                    onSelect={run(() => store.updateActiveResume({ ...active, template: t.value }))}
                  >
                    <LayoutTemplate /> Use {t.label.split(" ")[0]} template
                    {active.template === t.value && <CommandShortcut>Current</CommandShortcut>}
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
