"use client";

import { useState } from "react";
import { History, Redo2, RotateCcw, Save, Trash2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useWorkspace } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
export function timeAgo(iso: string) {
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.35, "week"],
    [12, "month"],
    [Infinity, "year"],
  ];
  let v = s;
  for (const [size, unit] of steps) {
    if (Math.abs(v) < size) return unit === "second" ? "just now" : rtf.format(Math.round(v), unit);
    v /= size;
  }
  return "";
}

function IconTip({ label, keys, children }: { label: string; keys?: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="flex items-center gap-2">
        {label}
        {keys && <Kbd>{keys}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

/** Undo, redo and saved versions, in the editor header. */
export function HistoryControls() {
  const store = useResumeStore();
  const ws = useWorkspace();
  const [name, setName] = useState("");

  return (
    <div className="flex items-center">
      <IconTip label="Undo" keys="Ctrl Z">
        <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={store.undo} disabled={!store.canUndo} aria-label="Undo">
          <Undo2 />
        </Button>
      </IconTip>
      <IconTip label="Redo" keys="Ctrl Shift Z">
        <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={store.redo} disabled={!store.canRedo} aria-label="Redo">
          <Redo2 />
        </Button>
      </IconTip>

      <Popover open={ws.historyOpen} onOpenChange={ws.setHistoryOpen}>
        <IconTip label="Versions" keys="Ctrl S">
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative text-muted-foreground" aria-label="Versions">
              <History />
              {store.snapshots.length > 0 && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand" />}
            </Button>
          </PopoverTrigger>
        </IconTip>
        <PopoverContent align="end" className="w-80 p-0">
          <div className="border-b p-3.5">
            <h3 className="text-sm font-semibold">Versions</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">Save a copy before big changes, or keep one per job you apply to.</p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                store.saveSnapshot(name);
                setName("");
              }}
            >
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (optional)" aria-label="Version name" className="h-8" />
              <Button type="submit" size="sm" className="h-8 shrink-0">
                <Save /> Save
              </Button>
            </form>
          </div>
          {store.snapshots.length === 0 ? (
            <p className="px-3.5 py-6 text-center text-sm text-muted-foreground">No saved versions yet.</p>
          ) : (
            <ul className="max-h-72 overflow-y-auto p-1.5" aria-label="Saved versions">
              {store.snapshots.map((s) => (
                <li key={s.id} className="group flex items-center gap-2 rounded-lg py-1.5 pr-1 pl-2.5 hover:bg-muted">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      <time dateTime={s.createdAt} title={new Date(s.createdAt).toLocaleString()}>
                        {timeAgo(s.createdAt)}
                      </time>
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 opacity-70 group-hover:opacity-100 focus-visible:opacity-100"
                    onClick={() => {
                      store.restoreSnapshot(s.id);
                      ws.setHistoryOpen(false);
                    }}
                  >
                    <RotateCcw /> Restore
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${s.name}`}
                    className="text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive focus-visible:opacity-100"
                    onClick={() => store.deleteSnapshot(s.id)}
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
