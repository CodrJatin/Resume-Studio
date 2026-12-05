"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleAlert,
  CopyPlus,
  Lightbulb,
  ListChecks,
  Plus,
  Shrink,
  Target,
  TriangleAlert,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkspace, type ReviewView } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { matchKeywords } from "@/lib/resume/keywords";
import { pinnedIssues, reviewResume, scoreLabel, type Issue, type Severity } from "@/lib/resume/review";
import { newSection, sectionDef } from "@/lib/resume/sections";
import type { ResumeData, TargetJob } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Field } from "./fields";

const SEVERITY: Record<Severity, { label: string; icon: typeof CircleAlert; tone: string }> = {
  fix: { label: "Fix", icon: CircleAlert, tone: "text-destructive" },
  improve: { label: "Improve", icon: TriangleAlert, tone: "text-amber-600 dark:text-amber-400" },
  tip: { label: "Tips", icon: Lightbulb, tone: "text-sky-600 dark:text-sky-400" },
};

function scoreTone(score: number) {
  if (score >= 75) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 55) return "text-amber-600 dark:text-amber-400";
  return "text-destructive";
}

/** A ring gauge: the number carries the meaning, the ring is decoration. */
function Gauge({ value, className }: { value: number; className?: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className={cn("relative grid size-16 shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="5" className="stroke-muted" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          stroke="currentColor"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <span className="text-lg font-semibold tabular-nums text-foreground">{value}</span>
    </div>
  );
}

export function ReviewTab({ resume, onChange }: { resume: ResumeData; onChange: (r: ResumeData) => void }) {
  const ws = useWorkspace();
  return (
    <Tabs value={ws.reviewView} onValueChange={(v) => ws.setReviewView(v as ReviewView)} className="@container gap-4">
      <TabsList className="w-full">
        <TabsTrigger value="checks">
          <ListChecks /> Checks
        </TabsTrigger>
        <TabsTrigger value="job">
          <Target /> Job match
        </TabsTrigger>
      </TabsList>
      <TabsContent value="checks">
        <Checks resume={resume} onChange={onChange} />
      </TabsContent>
      <TabsContent value="job">
        <JobMatch resume={resume} onChange={onChange} />
      </TabsContent>
    </Tabs>
  );
}

/* ───────────────────────────── Checks ───────────────────────────── */

function Checks({ resume, onChange }: { resume: ResumeData; onChange: (r: ResumeData) => void }) {
  const ws = useWorkspace();
  const deferred = useDeferredValue(resume);
  const review = useMemo(() => reviewResume(deferred, ws.pageCount), [deferred, ws.pageCount]);
  const passed = review.checks.filter((c) => c.issues.length === 0);
  // The same numbers as the markers on the page (wide screens, Edit mode).
  const pins = useMemo(() => new Map(pinnedIssues(review).map((p) => [p.issue.id, p.n])), [review]);
  const showPins = ws.canvasMode === "edit";
  const groups = (["fix", "improve", "tip"] as Severity[]).map((s) => ({ s, items: review.issues.filter((i) => i.severity === s) })).filter((g) => g.items.length);

  const summary = [
    review.counts.fix && `${review.counts.fix} to fix`,
    review.counts.improve && `${review.counts.improve} to improve`,
    review.counts.tip && `${review.counts.tip} tip${review.counts.tip === 1 ? "" : "s"}`,
  ].filter(Boolean);

  const addSection = (issue: Issue) => {
    if (!issue.add) return;
    const s = newSection(issue.add);
    onChange({ ...resume, sections: [...resume.sections, s] });
    ws.jumpTo(s.id);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
        <Gauge value={review.score} className={scoreTone(review.score)} />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold tracking-tight">{scoreLabel(review.score)}</p>
          <p className="text-[13px] text-muted-foreground">
            {summary.length ? summary.join(" · ") : "Nothing to flag."} {passed.length} of {review.checks.length} checks passed.
          </p>
        </div>
      </div>

      {groups.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Check className="size-5" />
          </span>
          <p className="text-sm font-medium">Everything checks out</p>
          <p className="max-w-xs text-[13px] text-muted-foreground">Try Job match next to tune this resume for a specific posting.</p>
        </div>
      )}

      {groups.map(({ s, items }) => {
        const meta = SEVERITY[s];
        return (
          <section key={s} aria-labelledby={`sev-${s}`} className="flex flex-col gap-1.5">
            <h3 id={`sev-${s}`} className="flex items-center gap-1.5 px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {meta.label} <span className="tabular-nums">{items.length}</span>
            </h3>
            <ul className="flex flex-col divide-y overflow-hidden rounded-xl border bg-card">
              {items.map((issue) => (
                <li key={issue.id} data-issue={issue.id} className="transition-colors duration-300 data-[flash=true]:bg-amber-500/10">
                  <IssueRow
                    issue={issue}
                    n={showPins ? pins.get(issue.id) : undefined}
                    onOpen={() => issue.section && ws.jumpTo(issue.section, issue.target)}
                    onFit={ws.fitToPage}
                    fitting={ws.isFitting}
                    onAdd={() => addSection(issue)}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {passed.length > 0 && (
        <Collapsible className="group/passed">
          <CollapsibleTrigger className="flex w-full items-center gap-1.5 rounded-md px-1 py-1 text-xs font-medium tracking-wide text-muted-foreground uppercase outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
            Passed <span className="tabular-nums">{passed.length}</span>
            <ChevronDown className="ml-auto size-4 transition-transform group-data-[state=open]/passed:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-1.5 grid grid-cols-1 gap-x-4 gap-y-1.5 px-1 @md:grid-cols-2">
              {passed.map((c) => (
                <li key={c.id} className="flex items-center gap-2 text-[13px] text-muted-foreground">
                  <Check className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" /> {c.label}
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      )}

      <p className="px-1 text-xs text-muted-foreground">Checks run in your browser and are guidelines, not rules. Use your judgement.</p>
    </div>
  );
}

function IssueRow({ issue, n, onOpen, onFit, fitting, onAdd }: { issue: Issue; n?: number; onOpen: () => void; onFit: () => void; fitting: boolean; onAdd: () => void }) {
  const meta = SEVERITY[issue.severity];
  const Icon = meta.icon;
  const body = (
    <>
      {n !== undefined ? (
        <span className="mt-px hidden size-[18px] shrink-0 place-items-center rounded-full bg-amber-600 text-[10px] font-semibold text-white tabular-nums lg:grid" aria-label={`Marked ${n} on the page`}>
          {n}
        </span>
      ) : null}
      <Icon className={cn("mt-0.5 size-4 shrink-0", meta.tone, n !== undefined && "lg:hidden")} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] leading-snug font-medium">{issue.title}</span>
        {issue.detail && <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{issue.detail}</span>}
      </span>
    </>
  );

  if (issue.action === "fit" || issue.add)
    return (
      <div className="flex items-start gap-3 px-3.5 py-3">
        {body}
        {issue.action === "fit" ? (
          <Button size="sm" variant="outline" onClick={onFit} disabled={fitting} className="shrink-0">
            <Shrink /> {fitting ? "Fitting…" : "Fit to 1 page"}
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={onAdd} className="shrink-0">
            <Plus /> Add {sectionDef(issue.add!).label}
          </Button>
        )}
      </div>
    );

  if (!issue.section) return <div className="flex items-start gap-3 px-3.5 py-3">{body}</div>;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group/issue flex w-full items-start gap-3 px-3.5 py-3 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
    >
      {body}
      <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/issue:opacity-100 group-focus-visible/issue:opacity-100" aria-hidden />
      <span className="sr-only">Go to it in the editor</span>
    </button>
  );
}

/* ───────────────────────────── Job match ───────────────────────────── */

const EMPTY_JOB: TargetJob = { title: "", company: "", description: "" };

function JobMatch({ resume, onChange }: { resume: ResumeData; onChange: (r: ResumeData) => void }) {
  const store = useResumeStore();
  const job = resume.targetJob ?? EMPTY_JOB;
  const setJob = (patch: Partial<TargetJob>) => onChange({ ...resume, targetJob: { ...job, ...patch } });

  const jd = useDeferredValue(job.description);
  const deferred = useDeferredValue(resume);
  const report = useMemo(() => (jd.trim() ? matchKeywords(deferred, jd) : null), [deferred, jd]);
  const [showAll, setShowAll] = useState(false);

  const headline = resume.personalInfo.headline.trim();
  const titleMissing = job.title.trim() && !headline.toLowerCase().includes(job.title.trim().toLowerCase());

  /** Append a keyword to the skills list (creating one if needed). */
  const addSkill = (word: string) => {
    const idx = resume.sections.findIndex((s) => s.type === "skills");
    let sections = resume.sections;
    let target: string;
    if (idx === -1) {
      const s = newSection("skills");
      s.items[0].description = word;
      sections = [...sections, s];
      target = s.id;
    } else {
      const s = sections[idx];
      const items = s.items.length ? [...s.items] : newSection("skills").items;
      const last = items[items.length - 1];
      const desc = last.description?.trim() ?? "";
      items[items.length - 1] = { ...last, description: desc ? `${desc.replace(/[,\s]+$/, "")}, ${word}` : word, hidden: false };
      sections = sections.map((x, i) => (i === idx ? { ...s, enabled: true, items } : x));
      target = s.id;
    }
    onChange({ ...resume, sections });
    toast(`Added “${word}” to ${sections.find((s) => s.id === target)?.title ?? "Skills"}`, { action: { label: "Undo", onClick: store.undo } });
  };

  const saveCopy = () => {
    const name = job.company.trim() || job.title.trim();
    store.duplicateResume(resume.id, name ? `${resume.title} · ${name}` : `${resume.title} (tailored)`);
  };

  const missing = report?.keywords.filter((k) => !k.matched) ?? [];
  const found = report?.keywords.filter((k) => k.matched) ?? [];
  const LIMIT = 14;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        <Field label="Job title" placeholder="Senior Product Designer" value={job.title} onChange={(v) => setJob({ title: v })} />
        <Field label="Company" placeholder="Acme Inc." value={job.company} onChange={(v) => setJob({ company: v })} />
        <Field
          label="Job description"
          hint="paste the posting"
          multiline
          rows={7}
          wide
          className="@md:col-span-2 [&_textarea]:max-h-72"
          placeholder="Paste the full job posting here. It stays in your browser."
          value={job.description}
          onChange={(v) => setJob({ description: v })}
        />
      </div>

      {!report && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
            <Target className="size-5" />
          </span>
          <p className="text-sm font-medium">See how well you match a role</p>
          <p className="max-w-xs text-[13px] text-muted-foreground">Paste a posting to find the skills and terms it asks for that your resume doesn’t mention yet.</p>
        </div>
      )}

      {report && report.keywords.length === 0 && (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-[13px] text-muted-foreground">Not enough to go on yet. Paste the full posting, including requirements.</p>
      )}

      {report && report.keywords.length > 0 && (
        <>
          <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
            <Gauge value={report.score} className={scoreTone(report.score)} />
            <div className="min-w-0">
              <p className="text-[15px] font-semibold tracking-tight">{report.score >= 75 ? "Strong match" : report.score >= 50 ? "Partial match" : "Weak match"}</p>
              <p className="text-[13px] text-muted-foreground">
                Your resume mentions {report.matched} of the {report.keywords.length} terms this posting leans on.
              </p>
            </div>
          </div>

          {titleMissing && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/40 px-3.5 py-3">
              <Lightbulb className="size-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden />
              <p className="min-w-0 flex-1 text-[13px]">
                Your headline doesn’t say <span className="font-medium">“{job.title.trim()}”</span>. Matching the job title helps you get shortlisted.
              </p>
              <Button size="sm" variant="outline" onClick={() => onChange({ ...resume, personalInfo: { ...resume.personalInfo, headline: job.title.trim() } })}>
                Use as headline
              </Button>
            </div>
          )}

          {missing.length > 0 && (
            <section aria-labelledby="kw-missing" className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2 px-1">
                <h3 id="kw-missing" className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Missing <span className="tabular-nums">{missing.length}</span>
                </h3>
                <span className="text-xs text-muted-foreground">Click to add to Skills</span>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {(showAll ? missing : missing.slice(0, LIMIT)).map((k) => (
                  <li key={k.key}>
                    <button
                      type="button"
                      onClick={() => addSkill(k.label)}
                      aria-label={`Add ${k.label} to skills`}
                      className="group/kw inline-flex h-7 items-center gap-1 rounded-full border border-dashed border-foreground/25 pr-2.5 pl-2 text-[13px] outline-none transition-colors hover:border-solid hover:border-brand hover:bg-brand/5 focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <Plus className="size-3.5 text-muted-foreground group-hover/kw:text-brand" aria-hidden />
                      {k.label}
                    </button>
                  </li>
                ))}
                {!showAll && missing.length > LIMIT && (
                  <li>
                    <Button variant="ghost" size="sm" className="h-7 rounded-full text-muted-foreground" onClick={() => setShowAll(true)}>
                      +{missing.length - LIMIT} more
                    </Button>
                  </li>
                )}
              </ul>
              <p className="px-1 text-xs text-muted-foreground">Only add what you can back up. Better still, work these words into your bullet points.</p>
            </section>
          )}

          {found.length > 0 && (
            <section aria-labelledby="kw-found" className="flex flex-col gap-2">
              <h3 id="kw-found" className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                On your resume <span className="tabular-nums">{found.length}</span>
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {found.map((k) => (
                  <li key={k.key} className="inline-flex h-7 items-center gap-1 rounded-full bg-emerald-500/10 pr-2.5 pl-2 text-[13px] text-emerald-800 dark:text-emerald-300">
                    <Check className="size-3.5" aria-hidden /> {k.label}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {(job.description.trim() || job.title.trim()) && (
        <div className="flex flex-wrap items-center gap-2 border-t pt-4">
          <Button onClick={saveCopy}>
            <CopyPlus /> Save as tailored copy
          </Button>
          <Button variant="ghost" className="text-muted-foreground" onClick={() => onChange({ ...resume, targetJob: undefined })}>
            <X /> Clear
          </Button>
          <p className="basis-full text-xs text-muted-foreground">
            Makes a separate resume to edit for this role. This one stays as it is.
          </p>
        </div>
      )}
    </div>
  );
}
