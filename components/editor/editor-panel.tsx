"use client";

import { useDeferredValue, useMemo } from "react";
import { LayoutTemplate, ListChecks, Palette, TextCursorInput } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkspace, type EditorTab } from "@/components/workspace/workspace-context";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { ResumeData } from "@/lib/types";
import { ContentTab } from "./content-tab";
import { DesignTab } from "./design-tab";
import { TemplatesTab } from "./templates-tab";
import { ReviewTab } from "./review-tab";
import { reviewResume } from "@/lib/resume/review";

const TABS = [
  { id: "content", label: "Content", icon: TextCursorInput },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "design", label: "Design", icon: Palette },
  { id: "review", label: "Review", icon: ListChecks },
] as const satisfies readonly { id: EditorTab; label: string; icon: unknown }[];

/** The four tabs beside the page. The document bar above them lives in DocHeader. */
export function EditorPanel({ resume }: { resume: ResumeData }) {
  const store = useResumeStore();
  const ws = useWorkspace();

  const onChange = store.updateActiveResume;
  const deferred = useDeferredValue(resume);
  const { pageCount } = ws;
  const toFix = useMemo(() => {
    const { counts } = reviewResume(deferred, pageCount);
    return counts.fix + counts.improve;
  }, [deferred, pageCount]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <Tabs value={ws.tab} onValueChange={(v) => ws.setTab(v as EditorTab)} className="flex min-h-0 flex-1 flex-col gap-0">
        <div className="@container shrink-0 border-b px-3 py-2.5 sm:px-4">
          <TabsList className="relative grid h-10! w-full grid-cols-4 gap-0 rounded-xl bg-muted p-1">
            {/* One pill slides under the active tab. */}
            <span
              aria-hidden
              className="absolute top-1 bottom-1 left-1 rounded-lg bg-background shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none dark:bg-input/60 dark:shadow-none dark:ring-1 dark:ring-white/10"
              style={{ width: "calc((100% - 0.5rem) / 4)", transform: `translateX(${TABS.findIndex((t) => t.id === ws.tab) * 100}%)` }}
            />
            {TABS.map((t) => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                aria-label={t.label}
                title={t.label}
                className="z-10 h-full gap-1.5 rounded-lg px-1 text-[13px] after:hidden data-active:bg-transparent data-active:shadow-none dark:data-active:border-transparent dark:data-active:bg-transparent"
              >
                <t.icon className="size-4" />
                <span className="hidden @[22rem]:inline">{t.label}</span>
                {t.id === "review" && toFix > 0 && (
                  <>
                    <span className="hidden h-4 min-w-4 place-items-center rounded-full bg-amber-500/15 px-1 text-[10px] font-semibold text-amber-700 tabular-nums @[22rem]:grid dark:text-amber-400" aria-label={`${toFix} suggestions`}>
                      {toFix}
                    </span>
                    <span aria-hidden className="-ml-2.5 -mt-3 size-1.5 rounded-full bg-amber-500 @[22rem]:hidden" />
                  </>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <TabsContent value="content" className="px-3 pt-4 pb-28 sm:px-4 md:pb-10">
            <ContentTab resume={resume} onChange={onChange} />
          </TabsContent>
          <TabsContent value="templates" className="px-3 pt-4 pb-28 sm:px-4 md:pb-10">
            <TemplatesTab resume={resume} onChange={onChange} />
          </TabsContent>
          <TabsContent value="design" className="px-3 pt-4 pb-28 sm:px-4 md:pb-10">
            <DesignTab resume={resume} onChange={onChange} />
          </TabsContent>
          <TabsContent value="review" className="px-3 pt-4 pb-28 sm:px-4 md:pb-10">
            <ReviewTab resume={resume} onChange={onChange} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
