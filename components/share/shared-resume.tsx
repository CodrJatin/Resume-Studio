"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CopyPlus, Download, LinkIcon, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ResumeHtml } from "@/components/resume/resume-html";
import { BrandMark } from "@/components/workspace/brand-mark";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { pagePx } from "@/lib/resume/design";
import { decodeShare } from "@/lib/resume/share";
import type { ResumeData } from "@/lib/types";

type State = { status: "loading" } | { status: "empty" } | { status: "error"; message: string } | { status: "ready"; resume: ResumeData };

const PAD = 16;

/** Read-only view of a resume carried in the link's #fragment. */
export function SharedResume() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const read = () => {
      const token = decodeURIComponent(location.hash.slice(1));
      if (!token) return setState({ status: "empty" });
      decodeShare(token)
        .then((resume) => setState({ status: "ready", resume }))
        .catch((e: Error) => setState({ status: "error", message: e.message }));
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const resume = state.status === "ready" ? state.resume : null;

  useEffect(() => {
    if (resume?.personalInfo.name) document.title = `${resume.personalInfo.name} · Resume`;
  }, [resume]);

  return (
    <div className="flex min-h-dvh flex-col bg-muted/40">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/65">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Link href="/" className="flex items-center gap-2 rounded-md text-sm font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <BrandMark />
            <span className="hidden sm:inline">Resume Studio</span>
          </Link>
          {resume && (
            <span className="min-w-0 truncate border-l pl-3 text-sm text-muted-foreground">
              {resume.personalInfo.name || resume.title}
              {resume.personalInfo.headline && <span className="hidden md:inline"> · {resume.personalInfo.headline}</span>}
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">{resume && <Actions resume={resume} />}</div>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        {state.status === "loading" && (
          <div className="grid flex-1 place-items-center text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" aria-label="Opening resume" />
          </div>
        )}
        {state.status === "ready" && <Sheet resume={state.resume} />}
        {(state.status === "empty" || state.status === "error") && (
          <div className="grid flex-1 place-items-center px-6">
            <div className="flex max-w-sm flex-col items-center gap-3 text-center">
              <span className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground">
                <LinkIcon className="size-5" />
              </span>
              <h1 className="text-base font-semibold">{state.status === "empty" ? "No resume in this link" : "Can’t open this resume"}</h1>
              <p className="text-sm text-muted-foreground">
                {state.status === "error" ? state.message : "Share links carry the resume after the # in the address. This one is empty."}
              </p>
              <Button asChild variant="outline" className="mt-1">
                <Link href="/studio">Open Resume Studio</Link>
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Actions({ resume }: { resume: ResumeData }) {
  const router = useRouter();
  const { addResume } = useResumeStore();
  const [busy, setBusy] = useState(false);

  const download = useCallback(async () => {
    setBusy(true);
    try {
      const { renderPdf } = await import("@/components/resume/pdf-document");
      const url = URL.createObjectURL(await renderPdf(resume));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(resume.personalInfo.name || resume.title).replace(/[^a-z0-9]+/gi, "_")}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error(e);
      toast.error("PDF generation failed. Try again.");
    } finally {
      setBusy(false);
    }
  }, [resume]);

  return (
    <>
      <Button variant="outline" size="sm" onClick={download} disabled={busy} aria-label="Download PDF">
        {busy ? <LoaderCircle className="animate-spin" /> : <Download />}
        <span className="hidden sm:inline">PDF</span>
      </Button>
      <Button
        size="sm"
        onClick={() => {
          const id = addResume(resume, "Saved to your resumes");
          router.push(`/studio?r=${encodeURIComponent(id)}`);
        }}
      >
        <CopyPlus /> Save a copy
      </Button>
    </>
  );
}

/** The page, scaled down to fit narrow screens. */
function Sheet({ resume }: { resume: ResumeData }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const { w, h } = pagePx(resume);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(h);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const sheet = sheetRef.current;
    if (!wrap || !sheet) return;
    const ro = new ResizeObserver(() => {
      setScale(Math.min(1.15, (wrap.clientWidth - PAD * 2) / w));
      setHeight(Math.max(h, sheet.scrollHeight));
    });
    ro.observe(wrap);
    ro.observe(sheet);
    return () => ro.disconnect();
  }, [w, h]);

  return (
    <div ref={wrapRef} className="flex justify-center py-6 sm:py-10" style={{ paddingInline: PAD }}>
      <div className="relative shrink-0" style={{ width: w * scale, height: height * scale }}>
        <div
          ref={sheetRef}
          className="paper absolute top-0 left-0 origin-top-left overflow-hidden rounded-[2px] bg-white text-slate-800 shadow-[0_1px_2px_rgb(0_0_0/0.08),0_14px_36px_-10px_rgb(0_0_0/0.28)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.05),0_18px_50px_-10px_rgb(0_0_0/0.8)]"
          style={{ width: w, minHeight: h, transform: `scale(${scale})`, "--paper-accent": resume.themeColor } as React.CSSProperties}
        >
          <ResumeHtml data={resume} />
        </div>
      </div>
    </div>
  );
}
