"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, CopyPlus, FilePen, LayoutTemplate, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TemplatePreview } from "@/components/workspace/template-thumb";
import { useWorkspace } from "@/components/workspace/workspace-context";
import { luminance } from "@/lib/accent";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { MOCK_RESUME } from "@/lib/mock-data";
import { ACCENT_COLORS, TEMPLATES, templateDef } from "@/lib/resume/design";
import type { ResumeData, TemplateId } from "@/lib/types";
import { cn } from "@/lib/utils";

type Start = "example" | "empty" | "copy";

const STARTS: { id: Start; icon: React.ComponentType<{ className?: string }>; title: string; note: string }[] = [
  {
    id: "example",
    icon: Sparkles,
    title: "Example entries",
    note: "Your details, plus sample jobs and projects to rewrite in your words.",
  },
  { id: "empty", icon: FilePen, title: "Blank sections", note: "Your details, with empty Experience, Education, Projects and Skills." },
  { id: "copy", icon: CopyPlus, title: "Copy a resume", note: "Everything from one you already have, to tailor for another role." },
];

/** Choose how a new resume starts: content, layout, colour and name. */
export function NewResumeDialog() {
  const ws = useWorkspace();
  const store = useResumeStore();
  const open = ws.newResumeOpen;

  return (
    <Dialog open={open} onOpenChange={ws.setNewResumeOpen}>
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-3xl">
        {/* Remount per opening, so every new resume starts from fresh choices. */}
        {open && (
          <NewResumeForm
            resumes={store.resumes}
            active={store.activeResume}
            profile={store.userProfile}
            onCreate={(o) => {
              store.createNewResume(o);
              ws.setTab("content");
              ws.setNewResumeOpen(false);
            }}
            onCancel={() => ws.setNewResumeOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function NewResumeForm({
  resumes,
  active,
  profile,
  onCreate,
  onCancel,
}: {
  resumes: ResumeData[];
  active: ResumeData | null;
  profile: ReturnType<typeof useResumeStore>["userProfile"];
  onCreate: (o: Parameters<ReturnType<typeof useResumeStore>["createNewResume"]>[0]) => void;
  onCancel: () => void;
}) {
  const [start, setStart] = useState<Start>("example");
  const [copyOf, setCopyOf] = useState(active?.id ?? resumes[0]?.id ?? "");
  const source = start === "copy" ? resumes.find((r) => r.id === copyOf) : undefined;
  const [template, setTemplate] = useState<TemplateId | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [title, setTitle] = useState("");

  // Until you pick, layout and colour follow what you start from.
  const chosenTemplate = template ?? source?.template ?? MOCK_RESUME.template;
  const chosenColor = color ?? source?.themeColor ?? MOCK_RESUME.themeColor;
  const placeholder = source ? `${source.title} (copy)` : `Untitled resume ${resumes.length + 1}`;

  // What the thumbnails draw: the content you'll start with (example text for blank, so the layouts read).
  const sample = useMemo<ResumeData>(() => {
    const base = source ?? { ...MOCK_RESUME, personalInfo: { ...MOCK_RESUME.personalInfo, ...profile } };
    return { ...base, themeColor: chosenColor };
  }, [source, profile, chosenColor]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
      title: title.trim() || placeholder,
      start: start === "copy" && source ? { copyOf: source.id } : start === "copy" ? "example" : start,
      template: chosenTemplate,
      themeColor: chosenColor,
    });
  };

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col">
      <DialogHeader className="border-b px-6 pt-6 pb-4">
        <DialogTitle>New resume</DialogTitle>
        <DialogDescription>Choose what it starts with. Everything here can be changed later.</DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-6 px-6 py-5">
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-sm font-medium">Start with</legend>
          <div role="radiogroup" aria-label="Start with" className="grid gap-2 sm:grid-cols-3">
            {STARTS.map((s) => {
              const disabled = s.id === "copy" && resumes.length === 0;
              const on = start === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={disabled}
                  onClick={() => setStart(s.id)}
                  className={cn(
                    "relative flex flex-col items-start gap-1 rounded-xl border bg-card p-3 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
                    on ? "border-brand ring-3 ring-brand/15" : "hover:border-foreground/25",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-7 place-items-center rounded-lg",
                      on ? "bg-brand text-white" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <s.icon className="size-4" />
                  </span>
                  <span className="mt-1 text-[13px] font-medium">{s.title}</span>
                  <span className="text-xs leading-snug text-muted-foreground">{s.note}</span>
                  {on && <Check className="absolute top-3 right-3 size-4 text-brand" />}
                </button>
              );
            })}
          </div>
          {start === "copy" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="new-copy-of" className="text-xs text-muted-foreground">
                Resume to copy
              </Label>
              <select
                id="new-copy-of"
                value={copyOf}
                onChange={(e) => setCopyOf(e.target.value)}
                className="h-9 rounded-lg border bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} · {templateDef(r.template).name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-2.5 flex w-full items-center gap-2 text-sm font-medium">
            <LayoutTemplate className="size-4 text-muted-foreground" /> Layout
            <span className="ml-auto text-xs font-normal text-muted-foreground">{templateDef(chosenTemplate).name}</span>
          </legend>
          <LayoutStrip value={chosenTemplate} onChange={setTemplate} sample={sample} />
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-title" className="text-sm font-medium">
              Name
            </Label>
            <Input id="new-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={placeholder} autoComplete="off" />
            <span className="text-xs text-muted-foreground">Only you see this, e.g. the role or company it’s for.</span>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Accent</legend>
            <div role="radiogroup" aria-label="Accent colour" className="flex flex-wrap gap-2">
              {ACCENT_COLORS.map((c) => {
                const on = c.value.toLowerCase() === chosenColor.toLowerCase();
                return (
                  <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={c.name}
                    title={c.name}
                    onClick={() => setColor(c.value)}
                    className={cn(
                      "grid size-7 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] transition-transform outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50",
                      on && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                    )}
                    style={{ backgroundColor: c.value }}
                  >
                    {on && <Check className={cn("size-3.5", luminance(c.value) > 0.45 ? "text-black" : "text-white")} />}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </div>

      <DialogFooter className="border-t bg-muted/40 px-6 py-4">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Create resume</Button>
      </DialogFooter>
    </form>
  );
}

/**
 * The nine layouts in one row that scrolls inside the dialog: arrows and faded
 * edges show there's more, the wheel scrolls it sideways, and it snaps per card.
 */
function LayoutStrip({ value, onChange, sample }: { value: TemplateId; onChange: (id: TemplateId) => void; sample: ResumeData }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Start with the chosen layout in view.
    el.querySelector<HTMLElement>('[aria-checked="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // A plain mouse wheel scrolls the row sideways; trackpads already do.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
      const atEnd = (e.deltaY > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 1) || (e.deltaY < 0 && el.scrollLeft <= 0);
      if (atEnd) return;
      e.preventDefault();
      el.scrollBy({ left: e.deltaY });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", onWheel);
    };
  }, [measure]);

  const page = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const fade =
    edge.left && edge.right
      ? "linear-gradient(to right, transparent, #000 48px, #000 calc(100% - 48px), transparent)"
      : edge.right
        ? "linear-gradient(to right, #000 calc(100% - 48px), transparent)"
        : edge.left
          ? "linear-gradient(to right, transparent, #000 48px)"
          : undefined;

  return (
    <div className="relative min-w-0">
      <div
        ref={ref}
        role="radiogroup"
        aria-label="Layout"
        onScroll={measure}
        className="flex snap-x snap-mandatory scroll-px-1 gap-2.5 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        {TEMPLATES.map((t) => {
          const on = value === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`${t.name}, ${t.note}`}
              onClick={(e) => {
                onChange(t.id);
                e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
              }}
              className={cn(
                "flex w-32 shrink-0 snap-start flex-col rounded-lg border bg-card p-1.5 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                on ? "border-brand ring-3 ring-brand/15" : "hover:border-foreground/25",
              )}
            >
              <TemplatePreview resume={sample} template={t.id} />
              <span className="mt-1.5 truncate px-0.5 text-xs font-medium">{t.name}</span>
              <span className="truncate px-0.5 text-[11px] text-muted-foreground">{t.note}</span>
            </button>
          );
        })}
      </div>
      {(["left", "right"] as const).map((side) =>
        edge[side] ? (
          <Button
            key={side}
            type="button"
            variant="outline"
            size="icon-sm"
            tabIndex={-1}
            aria-label={side === "left" ? "Earlier layouts" : "More layouts"}
            onClick={() => page(side === "left" ? -1 : 1)}
            className={cn(
              "absolute top-[38%] -translate-y-1/2 rounded-full bg-background shadow-md",
              side === "left" ? "-left-2" : "-right-2",
            )}
          >
            {side === "left" ? <ChevronLeft /> : <ChevronRight />}
          </Button>
        ) : null,
      )}
    </div>
  );
}
