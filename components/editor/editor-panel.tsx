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
        <div className="shrink-0 border-b px-3 sm:px-4">
          <TabsList variant="line" className="h-11 gap-2 p-0">
            <TabsTrigger value="content" className="px-1.5 after:bg-foreground">
              <TextCursorInput /> Content
            </TabsTrigger>
            <TabsTrigger value="templates" className="px-1.5 after:bg-foreground">
              <LayoutTemplate /> Templates
            </TabsTrigger>
            <TabsTrigger value="design" className="px-1.5 after:bg-foreground">
              <Palette /> Design
            </TabsTrigger>
            <TabsTrigger value="review" className="px-1.5 after:bg-foreground">
              <ListChecks /> Review
              {toFix > 0 && (
                <span className="ml-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-muted px-1 text-[10px] font-semibold tabular-nums text-muted-foreground" aria-label={`${toFix} suggestions`}>
                  {toFix}
                </span>
              )}
            </TabsTrigger>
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
