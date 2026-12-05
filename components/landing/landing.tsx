import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bold, Italic, Link2 } from "lucide-react";

import { HeroPage } from "./hero-page";
import { TemplatePicker } from "./templates";

const GITHUB = "https://github.com/codrjatin/Resume-Studio";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** The app's two-pages mark, in black and white. */
function Mark({ className, inverse }: { className?: string; inverse?: boolean }) {
  const ground = inverse ? "#fff" : "#000";
  const paper = inverse ? "#000" : "#fff";
  return (
    <svg viewBox="0 0 28 28" aria-hidden className={className}>
      <rect width="28" height="28" rx="8" fill={ground} />
      <rect x="10" y="4.5" width="12.5" height="15.5" rx="2.25" fill={paper} opacity="0.38" />
      <rect x="5.5" y="8" width="12.5" height="15.5" rx="2.25" fill={paper} />
      <rect x="8" y="11" width="5" height="2" rx="1" fill={ground} />
      <rect x="8" y="14.9" width="7.5" height="1.4" rx="0.7" fill={ground} opacity="0.32" />
      <rect x="8" y="18" width="5.5" height="1.4" rx="0.7" fill={ground} opacity="0.32" />
    </svg>
  );
}

const wrap = "mx-auto w-full max-w-[1280px] px-5 sm:px-8";
const ring = "outline-none focus-visible:ring-3 focus-visible:ring-black/25";
const display = "font-semibold tracking-[-0.045em]";

function Button({
  href,
  children,
  variant = "solid",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "line" | "invert-line";
}) {
  const look = {
    solid: "bg-black text-white hover:bg-[#262626]",
    line: "text-black shadow-[inset_0_0_0_1px_rgb(0_0_0/0.22)] hover:bg-black/[0.04]",
    "invert-line": "text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.3)] hover:bg-white/10 focus-visible:ring-white/40",
  }[variant];
  return (
    <Link
      href={href}
      className={`group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium transition-colors ${ring} ${look}`}
    >
      {children}
      {variant === "solid" && (
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
      )}
    </Link>
  );
}

/** Heading on the left, its paragraph on the right, over a hairline. */
function SectionHead({ id, title, children, invert }: { id: string; title: React.ReactNode; children: React.ReactNode; invert?: boolean }) {
  return (
    <div className={`grid gap-5 border-t pt-8 lg:grid-cols-12 lg:gap-12 lg:pt-10 ${invert ? "border-white/15" : "border-black/12"}`}>
      <h2 id={id} className={`${display} text-[2.6rem] leading-[0.98] text-balance sm:text-[3.5rem] lg:col-span-7 lg:text-[4.25rem]`}>
        {title}
      </h2>
      <p className={`max-w-[32rem] text-[17px] leading-[1.6] lg:col-span-5 lg:pt-2 ${invert ? "text-white/60" : "text-[#555]"}`}>
        {children}
      </p>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-[5px] bg-white px-1.5 py-0.5 font-mono text-[12px] whitespace-nowrap text-black shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15),0_1px_0_rgb(0_0_0/0.1)]">
      {children}
    </kbd>
  );
}

/** Numbered facts in a ruled grid. */
function Facts({ items, stacked }: { items: { title: string; body: React.ReactNode }[]; stacked?: boolean }) {
  return (
    <dl className={`grid border-t border-black/12 ${stacked ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {items.map((p, i) => (
        <div key={p.title} className={`grid grid-cols-[2.5rem_1fr] border-b border-black/12 ${stacked ? "py-5" : "py-6 sm:pr-10"}`}>
          <span className="pt-[3px] font-mono text-[12px] text-[#999] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <dt className="text-[17px] font-medium tracking-[-0.01em]">{p.title}</dt>
            <dd className="mt-1.5 text-[15px] leading-[1.55] text-[#666]">{p.body}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

/** The review panel as the studio draws it, beside the line it points at. */
function ReviewDemo() {
  return (
    <div className="relative flex flex-col gap-4 rounded-[24px] bg-[#f2f2f2] p-4 sm:gap-0 sm:p-10">
      <div className="relative rounded-[2px] bg-white py-7 pr-6 pl-11 font-[rs-inter,ui-sans-serif] text-[13px] leading-[1.5] text-[#111] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_30px_60px_-30px_rgb(0_0_0/0.35)] sm:pr-10 sm:pl-14">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-semibold">Frontend Developer Intern</span>
          <span className="shrink-0 text-[#555] tabular-nums">Jun 2024 – Aug 2024</span>
        </div>
        <div className="text-[#555] italic">Startup Labs</div>
        <ul className="mt-1.5 flex flex-col gap-[3px]">
          <li className="relative flex gap-2.5">
            <span className="absolute top-[0.2em] -left-7 grid size-[17px] place-items-center rounded-full bg-black text-[10px] font-semibold text-white sm:-left-8">
              1
            </span>
            <span aria-hidden className="mt-[0.62em] size-[4px] shrink-0 rounded-full bg-black" />
            <span className="underline decoration-black/35 decoration-dashed underline-offset-[3px]">
              Responsible for building UI components for the design system
            </span>
          </li>
          <li className="flex gap-2.5">
            <span aria-hidden className="mt-[0.62em] size-[4px] shrink-0 rounded-full bg-black" />
            <span>Migrated a legacy jQuery codebase to React, improving load time by 50%</span>
          </li>
          <li className="flex gap-2.5">
            <span aria-hidden className="mt-[0.62em] size-[4px] shrink-0 rounded-full bg-black" />
            <span>Wrote unit tests with Jest, raising coverage to 90%</span>
          </li>
        </ul>
      </div>

      <div className="relative rounded-[16px] bg-white p-4 text-black shadow-[0_1px_2px_rgb(0_0_0/0.06),0_30px_60px_-24px_rgb(0_0_0/0.4)] sm:-mt-6 sm:mr-[-0.75rem] sm:ml-auto sm:w-[24rem]">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 36 36" className="size-11 shrink-0 -rotate-90" aria-hidden>
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e6e6e6" strokeWidth="3" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="#000"
              strokeWidth="3"
              strokeDasharray="97.4"
              strokeDashoffset="9.7"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <div className="text-[14px] font-semibold">90 · Excellent</div>
            <div className="text-[12.5px] text-[#777]">2 to improve, 15 of 16 checks passed</div>
          </div>
        </div>
        <div className="mt-4 flex gap-2.5 rounded-[10px] bg-[#f4f4f4] p-3">
          <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-black text-[10.5px] font-semibold text-white">
            1
          </span>
          <div>
            <div className="text-[13.5px] font-medium">Start with an action verb instead of “Responsible for”</div>
            <div className="mt-0.5 text-[12.5px] leading-[1.45] text-[#777]">
              In “Frontend Developer Intern”: say what you did, e.g. “Built…”, “Cut…”, “Led…”.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const NAV = [
  { href: "#editing", label: "Editing" },
  { href: "#templates", label: "Templates" },
  { href: "#review", label: "Review" },
  { href: "#private", label: "Privacy" },
];

export function Landing() {
  return (
    <div className="landing min-h-dvh bg-white text-black [color-scheme:light]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-black focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-black/10 bg-white/85 backdrop-blur-md">
        <div className={`${wrap} flex h-16 items-center gap-3 sm:gap-8`}>
          <Link href="/" className={`flex items-center gap-2.5 rounded-md ${ring}`}>
            <Mark className="size-7" />
            <span className="text-[15px] font-semibold tracking-[-0.015em] whitespace-nowrap">Resume Studio</span>
          </Link>
          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className={`rounded-full px-3 py-2 text-[14px] text-[#666] transition-colors hover:text-black ${ring}`}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <a
              href={GITHUB}
              target="_blank"
              rel="noreferrer"
              aria-label="Source on GitHub"
              className={`grid size-10 place-items-center rounded-full text-[#666] transition-colors hover:bg-black/5 hover:text-black ${ring}`}
            >
              <GithubIcon className="size-5" />
            </a>
            <Link
              href="/studio"
              className={`inline-flex h-10 items-center rounded-full bg-black px-4 text-[14px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#262626] ${ring}`}
            >
              Open the studio
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero: the headline is mid-edit, the way a line looks in the studio */}
        <section className={`${wrap} flex flex-col items-center pt-24 pb-4 text-center sm:pt-32 lg:pt-36`}>
          <h1 className={`${display} max-w-[13ch] text-[3.1rem] leading-[1] text-balance sm:text-[5rem] lg:text-[6.75rem]`}>
            Edit your{" "}
            <span className="relative isolate inline-block">
              <span aria-hidden className="absolute -inset-x-[0.05em] top-[0.1em] bottom-[0.02em] -z-10 rounded-[0.06em] bg-black/[0.08]" />
              resume
              <span
                aria-hidden
                className="absolute bottom-full left-1/2 mb-1.5 hidden -translate-x-1/2 sm:flex items-center gap-0.5 rounded-lg bg-black p-1 text-white shadow-[0_10px_24px_-8px_rgb(0_0_0/0.5)] sm:mb-2.5"
              >
                <span className="grid size-7 place-items-center rounded-md bg-white/20 sm:size-8">
                  <Bold className="size-3.5 sm:size-4" />
                </span>
                <span className="grid size-7 place-items-center sm:size-8">
                  <Italic className="size-3.5 sm:size-4" />
                </span>
                <span className="grid size-7 place-items-center sm:size-8">
                  <Link2 className="size-3.5 sm:size-4" />
                </span>
              </span>
            </span>{" "}
            where it’s read.
            <span aria-hidden className="landing-caret ml-[0.05em] inline-block h-[0.8em] w-[0.055em] translate-y-[0.06em] bg-black" />
          </h1>
          <p className="mt-7 max-w-[34rem] text-[18px] leading-[1.6] text-[#555] sm:mt-9">
            A free resume builder for students and new grads. Click any line on the page and type. What you see is the PDF you send.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/studio">Open the studio</Button>
            <Button href="/studio?new=1" variant="line">
              Start a new resume
            </Button>
          </div>
          <p className="mt-4 text-[14px] text-[#777]">Free. No account. Saved in your browser.</p>
        </section>

        {/* Editing */}
        <section aria-labelledby="editing" className={`${wrap} scroll-mt-20 pt-24 sm:pt-32`}>
          <SectionHead id="editing" title="No form beside a preview.">
            What you click is what you send. Select an entry, click its text again and you’re typing in the finished layout, with the
            spacing, fonts and page breaks already right.
          </SectionHead>
          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="rounded-[20px] bg-[#f2f2f2] px-2.5 py-5 sm:rounded-[24px] sm:px-10 sm:py-12">
                <HeroPage />
              </div>
              <p className="mt-3 text-[14px] text-[#777]">Try it: this page is editable. Click any line and type.</p>
            </div>
            <div className="lg:col-span-5">
              <Facts
                stacked
                items={[
                  {
                    title: "Enter for a new bullet",
                    body: "The line splits where the cursor is, the way any editor works.",
                  },
                  {
                    title: "Formatting that behaves",
                    body: (
                      <>
                        <Kbd>Ctrl B</Kbd> <Kbd>Ctrl I</Kbd> <Kbd>Ctrl K</Kbd> act on the word under the cursor or what you selected. No
                        stray asterisks.
                      </>
                    ),
                  },
                  {
                    title: "A toolbar that follows you",
                    body: "Move, hide, duplicate or delete the entry you picked. Moves that can’t happen are greyed out.",
                  },
                  {
                    title: "Fit to one page",
                    body: "One click tightens spacing and type until it fits, so you can cut instead of squeeze.",
                  },
                  {
                    title: "Versions and undo",
                    body: "Save a version before a big rewrite and go back to it whenever you like.",
                  },
                  {
                    title: "One resume per role",
                    body: "Copy a resume to tailor it for a posting, and keep the original as it was.",
                  },
                ]}
              />
            </div>
          </div>
        </section>

        {/* Templates */}
        <section aria-labelledby="templates" className="mt-28 scroll-mt-16 bg-black text-white sm:mt-36">
          <div className={`${wrap} py-20 sm:py-28`}>
            <SectionHead id="templates" title="Nine templates. The same words." invert>
              Write once, then try every layout. The page here is drawn by the studio’s own renderer, the same one that makes your PDF.
            </SectionHead>
            <div className="mt-12 lg:mt-16">
              <TemplatePicker />
            </div>
          </div>
        </section>

        {/* Review */}
        <section aria-labelledby="review" className={`${wrap} scroll-mt-20 pt-28 sm:pt-36`}>
          <SectionHead id="review" title="Checks that point at the line.">
            The review reads your resume the way a recruiter skims it, and numbers what to fix right on the page, next to the line it’s
            about.
          </SectionHead>
          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <ReviewDemo />
            </div>
            <ul className="border-t border-black/12 lg:col-span-5">
              {[
                ["A score and a short list", "Weak openers, missing numbers, mixed date formats, a second page you didn’t need."],
                ["Numbered on the page", "Each finding sits in the margin next to its line. Click the number to open the fix."],
                ["Job match", "Paste a posting to see which of its keywords your resume already covers, and which it doesn’t."],
              ].map(([t, d]) => (
                <li key={t} className="border-b border-black/12 py-5">
                  <div className="text-[17px] font-medium tracking-[-0.01em]">{t}</div>
                  <p className="mt-1 text-[15px] leading-[1.55] text-[#666]">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Privacy */}
        <section aria-labelledby="private" className={`${wrap} scroll-mt-20 pt-28 pb-28 sm:pt-36 sm:pb-36`}>
          <div className="border-t border-black/12 pt-8 lg:pt-10">
            <h2 id="private" className={`${display} text-[3rem] leading-[0.92] sm:text-[5.5rem] lg:text-[7.5rem]`}>
              No account.
              <br />
              No server.
              <br />
              <span className="text-[#b3b3b3]">No tracking.</span>
            </h2>
            <p className="mt-8 max-w-[36rem] text-[17px] leading-[1.6] text-[#555]">
              Your resume is saved in your browser and never leaves it unless you send it somewhere. When you’re done, you get files that
              work anywhere.
            </p>
          </div>
          <div className="mt-12">
            <Facts
              items={[
                {
                  title: "A real PDF",
                  body: "Selectable, searchable text with the fonts embedded, in A4 or US Letter.",
                },
                {
                  title: "Plain copies",
                  body: "Markdown, plain text and JSON Resume, for pasting into application forms.",
                },
                {
                  title: "Share by link",
                  body: "The link carries the resume itself, so nothing is uploaded to share it.",
                },
              ]}
            />
          </div>
        </section>

        {/* Closing */}
        <section aria-labelledby="start" className="bg-black text-white">
          <div className={`${wrap} pt-20 pb-16 sm:pt-28`}>
            <h2 id="start" className="sr-only">
              Get started
            </h2>
            <Link
              href="/studio"
              className="group flex items-end justify-between gap-6 border-b border-white/20 pb-8 outline-none focus-visible:border-white"
            >
              <span className={`${display} text-[3.2rem] leading-[0.92] sm:text-[6rem] lg:text-[8.5rem]`}>
                Open the
                <br />
                studio
              </span>
              <ArrowUpRight
                className="mb-2 size-12 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transition-none sm:size-20 lg:size-28"
                strokeWidth={1.25}
              />
            </Link>
            <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[15px] text-white/55">Free. No account. Saved in your browser.</p>
              <Button href="/studio?new=1" variant="invert-line">
                Start a new resume
              </Button>
            </div>
          </div>
          <footer className={wrap}>
            <div className="flex flex-col gap-4 border-t border-white/12 py-8 text-[14px] text-white/55 sm:flex-row sm:items-center">
              <span className="flex items-center gap-2.5 text-white">
                <Mark className="size-6" inverse />
                Resume Studio
              </span>
              <a
                href={GITHUB}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded outline-none transition-colors hover:text-white focus-visible:ring-3 focus-visible:ring-white/40 sm:ml-auto"
              >
                <GithubIcon className="size-4" />
                Source on GitHub
              </a>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
