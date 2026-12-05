import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { EditableEntry } from "./editable-entry";
import { ProductVideo } from "./product-video";
import { TemplatePicker, TemplateRibbon } from "./templates";

const GITHUB = "https://github.com/codrjatin/Resume-Studio";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** The app's two-pages mark, in fixed colours (the landing doesn't follow the app theme). */
function Mark({ className, dark }: { className?: string; dark?: boolean }) {
  const ground = dark ? "#f6f5f1" : "#141416";
  const paper = dark ? "#141416" : "#fff";
  return (
    <svg viewBox="0 0 28 28" aria-hidden className={className}>
      <rect width="28" height="28" rx="8" fill={ground} />
      <rect x="10" y="4.5" width="12.5" height="15.5" rx="2.25" fill={paper} opacity="0.38" />
      <rect x="5.5" y="8" width="12.5" height="15.5" rx="2.25" fill={paper} />
      <rect x="8" y="11" width="5" height="2" rx="1" fill="#0f766e" />
      <rect x="8" y="14.9" width="7.5" height="1.4" rx="0.7" fill={ground} opacity="0.32" />
      <rect x="8" y="18" width="5.5" height="1.4" rx="0.7" fill={ground} opacity="0.32" />
    </svg>
  );
}

const display = "font-[rs-garamond,'EB_Garamond',Georgia,serif] font-normal tracking-[-0.015em]";
const wrap = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";

function PrimaryLink({ href, children, inverse }: { href: string; children: React.ReactNode; inverse?: boolean }) {
  return (
    <Link
      href={href}
      className={
        "group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-teal-500/50 " +
        (inverse ? "bg-[#f6f5f1] text-[#141416] hover:bg-white" : "bg-[#141416] text-white hover:bg-[#0b3d3a]")
      }
    >
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  );
}

function SecondaryLink({ href, children, inverse }: { href: string; children: React.ReactNode; inverse?: boolean }) {
  return (
    <Link
      href={href}
      className={
        "inline-flex h-12 items-center rounded-full px-6 text-[15px] font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-teal-500/50 " +
        (inverse
          ? "text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.3)] hover:bg-white/10"
          : "text-[#141416] shadow-[inset_0_0_0_1px_rgb(20_20_22/0.2)] hover:bg-[#141416]/5")
      }
    >
      {children}
    </Link>
  );
}

/** Heading on the left, its paragraph on the right, over a hairline. */
function SectionHead({ id, title, children }: { id: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-5 border-t border-[#dcd9d1] pt-8 lg:grid-cols-12 lg:gap-12 lg:pt-10">
      <h2 id={id} className={`${display} text-[2.5rem] leading-[1.02] text-balance sm:text-[3.25rem] lg:col-span-6 lg:text-[3.75rem]`}>
        {title}
      </h2>
      <div className="max-w-[34rem] text-[17px] leading-[1.6] text-[#4a4c52] lg:col-span-5 lg:col-start-8 lg:pt-3">{children}</div>
    </div>
  );
}

/** A ruled list of points: a short title, then a line of detail. */
function Points({ items }: { items: { title: string; body: React.ReactNode }[] }) {
  return (
    <ul className="border-t border-[#dcd9d1]">
      {items.map((p) => (
        <li key={p.title} className="grid gap-1 border-b border-[#dcd9d1] py-4 sm:grid-cols-[minmax(0,13rem)_1fr] sm:gap-6">
          <span className="text-[15px] font-medium text-[#141416]">{p.title}</span>
          <span className="text-[15px] leading-[1.55] text-[#5b5d63]">{p.body}</span>
        </li>
      ))}
    </ul>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-[5px] bg-white px-1.5 py-0.5 font-sans text-[12.5px] font-medium text-[#141416] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12),0_1px_0_rgb(0_0_0/0.08)]">
      {children}
    </kbd>
  );
}

/** The review panel as the studio draws it, next to the line it's about. */
function ReviewDemo() {
  return (
    <div className="relative flex flex-col gap-4 rounded-[20px] bg-[#e8e5dd] p-4 sm:gap-0 sm:p-8">
      <div className="relative rounded-[3px] bg-white py-6 pr-6 pl-10 font-[rs-inter,ui-sans-serif] text-[#1f2328] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_18px_40px_-22px_rgb(15_23_42/0.35)] sm:pr-8 sm:pl-12">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-[14.5px] font-bold">Frontend Developer Intern</span>
          <span className="shrink-0 text-[12px] text-[#57606a] tabular-nums">Jun 2024 – Aug 2024</span>
        </div>
        <div className="text-[12.5px] text-[#57606a] italic">Startup Labs</div>
        <ul className="mt-2 flex flex-col gap-1 text-[13px] leading-[1.5]">
          <li className="relative flex gap-2">
            <span
              aria-label="Check 1"
              className="absolute top-[0.15em] -left-8 grid size-[18px] place-items-center rounded-full bg-[#d97706] text-[10.5px] font-semibold text-white sm:-left-9"
            >
              1
            </span>
            <span aria-hidden className="mt-[0.62em] size-[4px] shrink-0 rounded-full bg-[#1f2328]" />
            <span className="-mx-1 rounded-[3px] bg-[#fff1e6] px-1 shadow-[0_0_0_1.5px_#fdba74]">Responsible for building UI components for the design system</span>
          </li>
          <li className="flex gap-2">
            <span aria-hidden className="mt-[0.62em] size-[4px] shrink-0 rounded-full bg-[#1f2328]" />
            <span>Migrated a legacy jQuery codebase to React, improving load time by 50%</span>
          </li>
          <li className="flex gap-2">
            <span aria-hidden className="mt-[0.62em] size-[4px] shrink-0 rounded-full bg-[#1f2328]" />
            <span>Wrote unit tests with Jest, raising coverage to 90%</span>
          </li>
        </ul>
      </div>

      <div className="relative rounded-[14px] bg-white p-4 text-[#141416] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_24px_48px_-20px_rgb(15_23_42/0.4)] sm:-mt-6 sm:mr-[-0.5rem] sm:ml-auto sm:w-[23rem]">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 36 36" className="size-11 shrink-0 -rotate-90" aria-hidden>
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e5e7eb" strokeWidth="3" />
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#059669" strokeWidth="3" strokeDasharray="97.4" strokeDashoffset="9.7" strokeLinecap="round" />
          </svg>
          <div>
            <div className="text-[14px] font-semibold">90 · Excellent</div>
            <div className="text-[12.5px] text-[#6b6d73]">2 to improve, 15 of 16 checks passed</div>
          </div>
        </div>
        <div className="mt-4 flex gap-2.5 rounded-[10px] bg-[#fff7ed] p-3">
          <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[#d97706] text-[10.5px] font-semibold text-white">1</span>
          <div>
            <div className="text-[13.5px] font-medium">Start with an action verb instead of “Responsible for”</div>
            <div className="mt-0.5 text-[12.5px] leading-[1.45] text-[#6b6d73]">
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
    <div className="landing min-h-dvh bg-[#f6f5f1] text-[#141416] [color-scheme:light]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#141416] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-[#dcd9d1]/80 bg-[#f6f5f1]/90 backdrop-blur-md">
        <div className={`${wrap} flex h-16 items-center gap-3 sm:gap-6`}>
          <Link href="/" className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-teal-500/50">
            <Mark className="size-7" />
            <span className="text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap">Resume Studio</span>
          </Link>
          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    className="rounded-full px-3 py-2 text-[14px] text-[#5b5d63] outline-none hover:text-[#141416] focus-visible:ring-3 focus-visible:ring-teal-500/50"
                  >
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
              className="grid size-10 place-items-center rounded-full text-[#5b5d63] outline-none hover:bg-[#141416]/5 hover:text-[#141416] focus-visible:ring-3 focus-visible:ring-teal-500/50"
            >
              <GithubIcon className="size-5" />
            </a>
            <Link
              href="/studio"
              className="inline-flex h-10 items-center rounded-full bg-[#141416] px-4 text-[14px] font-medium whitespace-nowrap text-white outline-none hover:bg-[#0b3d3a] focus-visible:ring-3 focus-visible:ring-teal-500/50"
            >
              Open the studio
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero: the claim on the left, how to start on the right. */}
        <section className={`${wrap} grid gap-8 pt-14 pb-12 sm:pt-20 lg:grid-cols-12 lg:gap-12 lg:pt-24 lg:pb-16`}>
          <h1 className={`${display} text-[3.1rem] leading-[0.98] text-balance sm:text-[4.5rem] lg:col-span-7 lg:text-[5.75rem]`}>
            Your resume, written right <em className="italic">on the page.</em>
          </h1>
          <div className="flex flex-col justify-end gap-7 lg:col-span-5 lg:pb-3">
            <p className="max-w-[30rem] text-[18px] leading-[1.6] text-[#4a4c52]">
              A free resume builder for students and new grads. Click any line of your resume and type. Switch between nine templates, fix
              what the checks point at, and download a PDF that’s ready to send.
            </p>
            <div className="flex flex-wrap gap-3">
              <PrimaryLink href="/studio">Open the studio</PrimaryLink>
              <SecondaryLink href="/studio?new=1">Start a new resume</SecondaryLink>
            </div>
            <p className="text-[14px] text-[#6b6d73]">Free. No account. Saved in your browser.</p>
          </div>
        </section>

        {/* Stage: the tour, with every template drifting underneath. */}
        <section aria-label="Product tour" className="px-3 sm:px-5">
          <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[28px] bg-[radial-gradient(120%_90%_at_15%_0%,#14857b_0%,#0f5f58_38%,#0a3a36_100%)] px-4 pt-6 sm:px-10 sm:pt-12 lg:px-20 lg:pt-16">
            <div className="relative z-10 mx-auto max-w-[1080px]">
              <ProductVideo />
            </div>
            <div className="relative -mt-16 h-40 sm:-mt-20 sm:h-56">
              <div className="absolute inset-x-0 top-8 sm:top-10">
                <TemplateRibbon />
              </div>
            </div>
          </div>
          <p className={`${wrap} mt-3 text-[13px] text-[#6b6d73]`}>
            Twenty seconds in the real app. Music: Sascha Ende, ende.app (CC BY 4.0).
          </p>
        </section>

        {/* Editing */}
        <section aria-labelledby="editing" className={`${wrap} scroll-mt-20 pt-24 sm:pt-32`}>
          <SectionHead id="editing" title={<>Click a line. Type.</>}>
            <p>
              There’s no form beside a preview. The page is the editor: select an entry, click its text again and you’re typing in the layout
              you’ll send. Try it on the bullets below.
            </p>
          </SectionHead>
          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
            <div className="rounded-[20px] bg-[#e8e5dd] p-4 pt-16 sm:p-10 sm:pt-20 lg:col-span-7">
              <EditableEntry />
            </div>
            <div className="lg:col-span-5 lg:pt-2">
              <Points
                items={[
                  { title: "Enter for a new bullet", body: "The line splits where the cursor is, the way any editor works." },
                  {
                    title: "Formatting that behaves",
                    body: (
                      <>
                        <Kbd>Ctrl B</Kbd> <Kbd>Ctrl I</Kbd> <Kbd>Ctrl K</Kbd> act on the word under the cursor or what you selected, and never
                        leave stray asterisks behind.
                      </>
                    ),
                  },
                  { title: "A toolbar that follows you", body: "Move, hide, duplicate or delete the entry you picked. Moves that can’t happen are greyed out." },
                  { title: "Fit to one page", body: "One click tightens spacing and type until it fits, so you can cut instead of squeeze." },
                ]}
              />
            </div>
          </div>
        </section>

        {/* Templates */}
        <section aria-labelledby="templates" className={`${wrap} scroll-mt-20 pt-24 sm:pt-32`}>
          <SectionHead id="templates" title={<>Nine templates. The same words.</>}>
            <p>
              Write once, then try every layout. The sample below is a real resume rendered live in each template, the same way the studio does it.
            </p>
          </SectionHead>
          <div className="mt-10 lg:mt-14">
            <TemplatePicker />
          </div>
        </section>

        {/* Review */}
        <section aria-labelledby="review" className={`${wrap} scroll-mt-20 pt-24 sm:pt-32`}>
          <SectionHead id="review" title={<>Checks that point at the line.</>}>
            <p>
              The review reads your resume the way a recruiter skims it, and numbers what to fix right on the page, next to the line it’s about.
            </p>
          </SectionHead>
          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <ReviewDemo />
            </div>
            <div className="lg:col-span-5 lg:pt-2">
              <Points
                items={[
                  { title: "A score and a short list", body: "Weak openers, missing numbers, mixed date formats, a second page you didn’t need." },
                  { title: "Pinned to the page", body: "Each finding gets a number in the margin, next to its line. Click the number to open the fix." },
                  { title: "Job match", body: "Paste a posting to see which of its keywords your resume already covers, and which it doesn’t." },
                ]}
              />
            </div>
          </div>
        </section>

        {/* Privacy and the PDF */}
        <section aria-labelledby="private" className={`${wrap} scroll-mt-20 pt-24 pb-24 sm:pt-32 sm:pb-32`}>
          <SectionHead id="private" title={<>Yours, and only in your browser.</>}>
            <p>Your resume never leaves your machine unless you send it somewhere. When you’re done, you get files you can use anywhere.</p>
          </SectionHead>
          <dl className="mt-10 grid border-t border-[#dcd9d1] sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {[
              ["No account", "Open it and start. There’s nothing to sign up for."],
              ["No server", "Resumes are saved in your browser’s storage, and nowhere else."],
              ["No tracking", "No analytics and nothing watching what you write."],
              ["A real PDF", "Selectable, searchable text with the fonts embedded, in A4 or US Letter."],
              ["Plain copies", "Markdown, plain text and JSON Resume, for pasting into application forms."],
              ["Share by link", "The link carries the resume itself, so nothing is uploaded to share it."],
            ].map(([t, d]) => (
              <div key={t} className="border-b border-[#dcd9d1] py-6 sm:pr-10">
                <dt className={`${display} text-[1.75rem] leading-tight`}>{t}</dt>
                <dd className="mt-1.5 text-[15px] leading-[1.55] text-[#5b5d63]">{d}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Closing band */}
        <section aria-labelledby="start" className="bg-[#111114] text-white">
          <div className={`${wrap} grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:items-end`}>
            <h2 id="start" className={`${display} text-[2.75rem] leading-[1] text-balance sm:text-[4rem] lg:col-span-8 lg:text-[5rem]`}>
              Open it, click a line, <em className="italic text-[#5eead4]">start typing.</em>
            </h2>
            <div className="flex flex-col gap-5 lg:col-span-4 lg:items-end lg:pb-2">
              <div className="flex flex-wrap gap-3">
                <PrimaryLink href="/studio" inverse>
                  Open the studio
                </PrimaryLink>
                <SecondaryLink href="/studio?new=1" inverse>
                  Start a new resume
                </SecondaryLink>
              </div>
              <p className="text-[14px] text-white/60">Free. No account. Saved in your browser.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#111114] text-white/60">
        <div className={`${wrap} flex flex-col gap-4 border-t border-white/10 py-8 text-[13.5px] sm:flex-row sm:items-center`}>
          <span className="flex items-center gap-2.5 text-white">
            <Mark className="size-6" dark />
            Resume Studio
          </span>
          <a href={GITHUB} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-teal-400/50 sm:ml-auto">
            <GithubIcon className="size-4" />
            Source on GitHub
          </a>
          <span>Video music: Sascha Ende, ende.app (CC BY 4.0)</span>
        </div>
      </footer>
    </div>
  );
}
