"use client";

import { Plus, Trash2, ExternalLink } from "lucide-react";
import { ResumeData } from "@/lib/types";

interface ResumeGridProps {
  resumes: ResumeData[];
  onCreateNew: () => void;
  onOpenResume: (resume: ResumeData) => void;
  onDeleteResume: (id: string, title: string, e: React.MouseEvent) => void;
}

function ResumeCard({
  resume,
  onOpen,
  onDelete,
}: {
  resume: ResumeData;
  onOpen: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  return (
    <div
      onClick={onOpen}
      className="bg-background border border-border rounded-xl hover:border-black dark:hover:border-white hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col min-h-[220px] relative overflow-hidden"
    >
      {/* Mock document preview */}
      <div className="bg-muted/30 h-28 flex items-center justify-center border-b border-border/50 relative">
        <div className="bg-slate-50 dark:bg-zinc-800 border border-border/80 shadow-xs rounded-sm w-12 h-16 p-2 flex flex-col gap-1 shrink-0 select-none">
          <div className="h-[2px] bg-slate-400 dark:bg-zinc-500 w-6 rounded-full" />
          <div className="h-[2px] bg-slate-300 dark:bg-zinc-600 w-8 rounded-full" />
          <div className="h-[2px] bg-slate-300 dark:bg-zinc-600 w-5 rounded-full" />
          <div className="h-[2px] bg-slate-300 dark:bg-zinc-600 w-7 rounded-full" />
        </div>

        <button
          onClick={onDelete}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-background border border-border hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shadow-xs"
          title="Delete Resume"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Card info */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <h4 className="font-bold text-xs text-foreground group-hover:text-black dark:group-hover:text-white transition-colors truncate">
            {resume.title}
          </h4>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] border border-border text-muted-foreground px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
              {resume.template === "minimal" ? "Minimalist" : resume.template}
            </span>
            <div
              className="h-2 w-2 rounded-full border border-white dark:border-zinc-950 shadow-inner"
              style={{ backgroundColor: resume.themeColor }}
            />
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] text-muted-foreground border-t border-border/30 pt-2 mt-auto">
          <span>Edited {resume.updatedAt}</span>
          <span className="text-black dark:text-white font-bold opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity">
            Edit <ExternalLink className="h-3 w-3" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function ResumeGrid({ resumes, onCreateNew, onOpenResume, onDeleteResume }: ResumeGridProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">My Resumes</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Manage and edit your saved documents.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Create new card */}
        <div
          onClick={onCreateNew}
          className="bg-background border border-dashed border-border hover:bg-muted/40 hover:border-black/50 dark:hover:border-white/30 rounded-xl p-5 hover:shadow-xs transition-all flex flex-col items-center justify-center gap-2.5 min-h-[220px] cursor-pointer group"
        >
          <div className="h-9 w-9 rounded-full bg-foreground/10 flex items-center justify-center text-foreground transition-colors border border-border group-hover:bg-foreground/20">
            <Plus className="h-4 w-4" />
          </div>
          <span className="text-xs font-bold text-muted-foreground group-hover:text-foreground uppercase tracking-wider">
            Create New
          </span>
        </div>

        {resumes.map((res) => (
          <ResumeCard
            key={res.id}
            resume={res}
            onOpen={() => onOpenResume(res)}
            onDelete={(e) => onDeleteResume(res.id, res.title, e)}
          />
        ))}
      </div>
    </div>
  );
}
