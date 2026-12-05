"use client";

import { useRef } from "react";
import { Copy, Ellipsis, FileJson, HardDriveUpload, Plus, Trash2, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { downloadJSON, slug } from "@/lib/backup";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { templateDef } from "@/lib/resume/design";
import { TemplatePreview } from "./template-thumb";
import { useImportFile } from "./use-import";
import { useWorkspace } from "./workspace-context";

/** The studio's front door: every resume in this browser, and a way to start another. */
export function HomeView() {
  const store = useResumeStore();
  const ws = useWorkspace();
  const { resumes, activeResume } = store;
  const n = resumes.length;
  const fileRef = useRef<HTMLInputElement>(null);
  const importFile = useImportFile();

  const confirmDelete = (id: string, title: string) =>
    ws.askConfirm({
      title: "Delete this resume?",
      description: `“${title}” will be removed from this browser. Export a backup first if you might want it back.`,
      confirmText: "Delete resume",
      destructive: true,
      onConfirm: () => store.deleteResume(id),
    });

  return (
    <div className="mat flex min-h-0 flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-3 md:hidden">
        <SidebarTrigger className="text-muted-foreground" />
        <span className="font-medium">Home</span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your resumes</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {n === 0 ? "Nothing here yet. Start one, or bring in a backup." : `${n} saved in this browser. Pick one to keep editing.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => ws.setProfileOpen(true)}>
                <UserRound /> Default profile
              </Button>
              <Button variant="outline" onClick={() => fileRef.current?.click()}>
                <HardDriveUpload /> Import
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json,application/pdf,.pdf"
                className="hidden"
                onChange={async (e) => {
                  const input = e.currentTarget;
                  await importFile(input.files?.[0]);
                  input.value = "";
                }}
              />
              <Button onClick={() => ws.setNewResumeOpen(true)}>
                <Plus /> New resume
              </Button>
            </div>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] sm:gap-x-6 sm:gap-y-8">
            <li>
              <button
                type="button"
                onClick={() => ws.setNewResumeOpen(true)}
                className="group flex w-full flex-col text-left outline-none"
              >
                <span className="grid aspect-[595/656] w-full place-items-center rounded-lg border border-dashed border-foreground/20 bg-background/60 text-muted-foreground transition-colors group-hover:border-foreground/40 group-hover:text-foreground group-focus-visible:ring-3 group-focus-visible:ring-ring/50">
                  <span className="flex flex-col items-center gap-2">
                    <span className="grid size-10 place-items-center rounded-full bg-foreground text-background">
                      <Plus className="size-5" />
                    </span>
                    <span className="text-sm font-medium">New resume</span>
                  </span>
                </span>
                <span className="mt-2.5 text-sm font-medium">Start fresh</span>
                <span className="text-xs text-muted-foreground">Example, blank or a copy</span>
              </button>
            </li>

            {resumes.map((r) => {
              const last = r.id === activeResume?.id && n > 1;
              return (
                <li key={r.id} className="group/card relative">
                  <button type="button" onClick={() => ws.openResume(r.id)} className="flex w-full flex-col text-left outline-none">
                    <span className="relative block rounded-lg shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] transition-shadow group-hover/card:shadow-[0_0_0_1px_var(--border),0_10px_24px_-10px_rgb(0_0_0/0.25)] group-has-[button:focus-visible]/card:ring-3 group-has-[button:focus-visible]/card:ring-ring/50">
                      <TemplatePreview resume={r} template={r.template} className="rounded-lg" />
                      {last && (
                        <span className="absolute top-2 left-2 rounded-full bg-foreground px-2 py-0.5 text-[11px] font-medium text-background">
                          Last opened
                        </span>
                      )}
                    </span>
                    <span className="mt-2.5 truncate pr-8 text-sm font-medium">{r.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {templateDef(r.template).name} · {r.updatedAt}
                    </span>
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Actions for ${r.title}`}
                        className="absolute right-0 bottom-3 text-muted-foreground"
                      >
                        <Ellipsis />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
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
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
