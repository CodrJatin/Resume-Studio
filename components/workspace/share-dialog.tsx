"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, EyeOff, History, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { shareUrl } from "@/lib/resume/share";
import { useWorkspace } from "./workspace-context";

/** Links this long can be cut off by some chat apps and email clients. */
const LONG = 8000;

export function ShareDialog() {
  const ws = useWorkspace();
  const { activeResume } = useResumeStore();
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const open = ws.shareOpen && !!activeResume;

  useEffect(() => {
    if (!open || !activeResume) return;
    let live = true;
    shareUrl(activeResume)
      .then((u) => live && setUrl(u))
      .catch(() => live && toast.error("This browser can’t create share links."));
    return () => {
      live = false;
    };
  }, [open, activeResume]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      inputRef.current?.select();
      document.execCommand("copy");
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        ws.setShareOpen(v);
        if (!v) {
          setCopied(false);
          setUrl("");
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share a link</DialogTitle>
          <DialogDescription>Anyone with this link can view “{activeResume?.title}” and download it as a PDF.</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          <Input
            ref={inputRef}
            readOnly
            value={url}
            aria-label="Share link"
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 font-mono text-xs"
            placeholder="Creating link…"
          />
          <Button onClick={copy} disabled={!url} className="w-24 shrink-0">
            {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <ul className="flex flex-col gap-2.5 text-[13px] text-muted-foreground">
          <li className="flex gap-2.5">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
            Nothing is uploaded. The resume travels inside the link itself, so only people you send it to can see it.
          </li>
          <li className="flex gap-2.5">
            <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden />
            Your photo, hidden entries and job notes are left out.
          </li>
          <li className="flex gap-2.5">
            <History className="mt-0.5 size-4 shrink-0" aria-hidden />
            It’s a snapshot. After you edit, share again to send the latest version.
          </li>
        </ul>
        {url.length > LONG && (
          <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-[13px] text-amber-800 dark:text-amber-300">
            This link is long ({Math.round(url.length / 1000)}k characters). Some apps may cut it off; sending the PDF is safer there.
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" asChild disabled={!url}>
            <a href={url || undefined} target="_blank" rel="noopener noreferrer">
              <ExternalLink /> Open
            </a>
          </Button>
          <Button variant="secondary" onClick={() => ws.setShareOpen(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
