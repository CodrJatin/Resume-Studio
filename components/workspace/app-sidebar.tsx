"use client";

import { useRef } from "react";
import { useTheme } from "next-themes";
import {
  Copy,
  Ellipsis,
  FileJson,
  HardDriveDownload,
  HardDriveUpload,
  Monitor,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { templateDef } from "@/lib/resume/design";
import { downloadJSON, readJSONFile, slug } from "@/lib/backup";
import { fromJsonResume, isJsonResume } from "@/lib/resume/json-resume";
import { normalizeResume } from "@/lib/resume/normalize";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";
import { ResumeChip } from "./template-thumb";
import { useWorkspace } from "./workspace-context";

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

const templateLabel = (t: string) => templateDef(t).name;

export function AppSidebar() {
  const store = useResumeStore();
  const { resumes, activeResume } = store;
  const ws = useWorkspace();
  const { toggleSidebar, isMobile, setOpenMobile, state } = useSidebar();
  const { theme, setTheme } = useTheme();
  const fileRef = useRef<HTMLInputElement>(null);

  const closeMobile = () => isMobile && setOpenMobile(false);

  const openResume = (id: string) => {
    store.openResume(id);
    closeMobile();
  };

  const rename = (id: string) => {
    store.openResume(id);
    closeMobile();
    ws.setMobileView("edit");
    setTimeout(() => {
      const input = document.getElementById("doc-title") as HTMLInputElement | null;
      input?.focus();
      input?.select();
    }, 60);
  };

  const confirmDelete = (id: string, title: string) =>
    ws.askConfirm({
      title: "Delete this resume?",
      description: `“${title}” will be removed from this browser. Export a backup first if you might want it back.`,
      confirmText: "Delete resume",
      destructive: true,
      onConfirm: () => store.deleteResume(id),
    });

  const exportAll = () => {
    downloadJSON(`resume-studio-backup-${new Date().toLocaleDateString("en-CA")}`, store.exportBackup());
    toast.success(`Backed up ${resumes.length} resume${resumes.length === 1 ? "" : "s"}`);
  };

  const onImportFile = async (file?: File) => {
    if (!file) return;
    try {
      if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
        const { readResumeFromPdf } = await import("@/lib/resume/pdf-data");
        const r = await readResumeFromPdf(file);
        store.addResume(r, `Imported “${r.title}”`);
        return;
      }
      const data = await readJSONFile(file);
      // A single resume (ours or JSON Resume) is added next to the others; only a full backup replaces them.
      if (isJsonResume(data)) {
        const r = fromJsonResume(data);
        store.addResume(r, `Imported “${r.title}”`);
        return;
      }
      const single = !Array.isArray(data) && !Array.isArray((data as { resumes?: unknown })?.resumes) ? normalizeResume(data) : null;
      if (single) {
        store.addResume(single, `Imported “${single.title}”`);
        return;
      }
      ws.askConfirm({
        title: "Restore from backup?",
        description: `Resumes in “${file.name}” will replace the ${resumes.length} resume${resumes.length === 1 ? "" : "s"} saved in this browser.`,
        confirmText: "Replace and restore",
        destructive: true,
        onConfirm: () => {
          try {
            const n = store.importBackup(data);
            toast.success(`Restored ${n} resume${n === 1 ? "" : "s"}`);
          } catch (e) {
            toast.error((e as Error).message);
          }
        },
      });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  // next-themes only knows the stored theme after hydration
  const current = store.mounted ? theme ?? "system" : "";
  const ThemeIcon = current === "dark" ? Moon : current === "light" ? Sun : Monitor;
  const cycleTheme = () => setTheme(current === "light" ? "dark" : current === "dark" ? "system" : "light");

  return (
    <Sidebar
      variant="inset"
      collapsible="icon"
      onClick={(e) => {
        // Collapsed: a click on any empty part of the rail opens it again.
        if (state !== "collapsed" || isMobile) return;
        if ((e.target as HTMLElement).closest("button, a, input, [role='menuitem'], [role='radio']")) return;
        toggleSidebar();
      }}
    >
      <SidebarHeader className="gap-2">
        <div className="flex h-9 items-center gap-2.5 px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          {state === "collapsed" && !isMobile ? (
            // Collapsed: the logo doubles as the way back out.
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-label="Expand sidebar"
                  className="group/logo relative grid size-8 place-items-center rounded-lg outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <BrandMark className="transition-opacity group-hover/logo:opacity-0 group-focus-visible/logo:opacity-0" />
                  <PanelLeftOpen className="absolute size-4 text-foreground opacity-0 transition-opacity group-hover/logo:opacity-100 group-focus-visible/logo:opacity-100" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">
                Expand sidebar <span className="ml-1.5 text-muted-foreground/80">Ctrl B</span>
              </TooltipContent>
            </Tooltip>
          ) : (
            <BrandMark />
          )}
          <span className="truncate font-semibold tracking-tight group-data-[collapsible=icon]:hidden">Resume Studio</span>
          <Button
            variant="ghost"
            size="icon-sm"
            className="ml-auto text-muted-foreground group-data-[collapsible=icon]:hidden"
            onClick={toggleSidebar}
            aria-label="Collapse sidebar"
            title="Collapse sidebar (Ctrl B)"
          >
            <PanelLeftClose />
          </Button>
        </div>

        <SidebarMenu className="gap-1.5">
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="New resume"
              onClick={() => {
                store.createNewResume();
                ws.setTab("content");
                closeMobile();
              }}
              className="h-9 justify-center bg-primary font-medium group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:hidden text-primary-foreground hover:bg-primary/85 hover:text-primary-foreground active:bg-primary/85 active:text-primary-foreground"
            >
              <Plus />
              <span>New resume</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Search (Ctrl K)"
              onClick={() => ws.setCommandOpen(true)}
              className="h-9 border bg-background text-muted-foreground shadow-xs hover:text-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:hidden"
            >
              <Search />
              <span>Search or jump to…</span>
              <Kbd className="ml-auto group-data-[collapsible=icon]:hidden">Ctrl K</Kbd>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="justify-between">
            <span>Resumes</span>
            <span className="font-mono tabular-nums">{resumes.length}</span>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {resumes.map((r) => {
                const active = r.id === activeResume?.id;
                return (
                  <SidebarMenuItem key={r.id}>
                    <SidebarMenuButton
                      size="lg"
                      isActive={active}
                      tooltip={r.title}
                      onClick={() => openResume(r.id)}
                      className={cn(
                        "h-12 gap-2.5 px-2 group-data-[collapsible=icon]:justify-center",
                        active && "bg-background! shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)]"
                      )}
                    >
                      <ResumeChip color={r.themeColor} />
                      <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
                        <span className="truncate font-medium">{r.title}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {templateLabel(r.template)} · {r.updatedAt}
                        </span>
                      </span>
                    </SidebarMenuButton>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <SidebarMenuAction showOnHover className="top-3.5!" aria-label={`Actions for ${r.title}`}>
                          <Ellipsis />
                        </SidebarMenuAction>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side="right" align="start" className="w-48">
                        <DropdownMenuItem onSelect={() => rename(r.id)}>
                          <Pencil /> Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => store.duplicateResume(r.id)}>
                          <Copy /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => downloadJSON(slug(r.title), r)}>
                          <FileJson /> Export as JSON
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onSelect={() => confirmDelete(r.id, r.title)}>
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
            {resumes.length === 0 && (
              <p className="px-2 py-3 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                No resumes yet. Start one with New resume.
              </p>
            )}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Default profile"
                  onClick={() => {
                    ws.setProfileOpen(true);
                    closeMobile();
                  }}
                >
                  <UserRound />
                  <span>Default profile</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Export backup" onClick={exportAll} disabled={resumes.length === 0}>
                  <HardDriveDownload />
                  <span>Export backup</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Import a backup, a resume, a JSON Resume file, or a PDF made here" onClick={() => fileRef.current?.click()}>
                  <HardDriveUpload />
                  <span>Import</span>
                </SidebarMenuButton>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json,.json,application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => onImportFile(e.target.files?.[0])}
                />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-1.5 border-t border-sidebar-border pt-3">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={current}
          onValueChange={(v) => v && setTheme(v)}
          className="w-full bg-background group-data-[collapsible=icon]:hidden"
          aria-label="Theme"
        >
          <ToggleGroupItem value="light" className="flex-1 gap-1.5" aria-label="Light theme">
            <Sun /> Light
          </ToggleGroupItem>
          <ToggleGroupItem value="dark" className="flex-1 gap-1.5" aria-label="Dark theme">
            <Moon /> Dark
          </ToggleGroupItem>
          <ToggleGroupItem value="system" className="flex-1 gap-1.5" aria-label="Match system theme">
            <Monitor /> Auto
          </ToggleGroupItem>
        </ToggleGroup>
        <SidebarMenu>
          <SidebarMenuItem className="hidden group-data-[collapsible=icon]:block">
            <SidebarMenuButton tooltip="Change theme" onClick={cycleTheme}>
              <ThemeIcon />
              <span>Theme</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Source on GitHub" className="text-muted-foreground">
              <a href="https://github.com/codrjatin/Resume-Studio" target="_blank" rel="noopener noreferrer">
                <GithubIcon />
                <span>Source on GitHub</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
