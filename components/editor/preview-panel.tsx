"use client";

import { ResumeData } from "@/lib/types";
import { ResumePreview } from "@/components/resume-templates/templates";

const RESUME_WIDTH = 793;  // A4 width in px
const RESUME_HEIGHT = 1122; // A4 height in px

interface PreviewPanelProps {
  resume: ResumeData;
  zoom: number;
}

export function PreviewPanel({ resume, zoom }: PreviewPanelProps) {
  const scaledW = Math.round(RESUME_WIDTH * zoom);
  const scaledH = Math.round(RESUME_HEIGHT * zoom);

  return (
    <div className="w-full lg:w-[60%] shrink-0 lg:sticky lg:top-[260px] flex flex-col gap-4">

      {/* Preview canvas — always shows the full A4 width */}
      <div
        className="bg-slate-200 dark:bg-zinc-900/60 rounded-xl border border-border shadow-inner relative overflow-auto custom-scrollbar"
        style={{ minHeight: "520px", maxHeight: "82vh" }}
      >
        {/* Inner wrapper sized exactly to the scaled resume so scrollbars appear when needed */}
        <div
          className="relative flex items-start justify-center p-4"
          style={{ minWidth: scaledW + 32, minHeight: scaledH + 32 }}
        >
          <div
            className="bg-white text-slate-800 shadow-xl border border-slate-300 origin-top-left select-none shrink-0"
            style={{
              width: RESUME_WIDTH,
              minHeight: RESUME_HEIGHT,
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
            }}
          >
            <ResumePreview data={resume} />
          </div>
        </div>
      </div>
    </div>
  );
}

