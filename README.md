# Resume Studio

## Overview

Resume Studio is a high-performance web application designed for crafting premium, ATS-optimized, and professionally styled resumes. It provides a real-time side-by-side editor, modular layout controls, custom color selectors, font configurations, and saves everything locally in your browser. No account or database required.

## Features

### Editing
* Edit on the page: click an entry, section or field to select it and the editor shows just that. Click its text again, or double-click, to type straight onto the page, with bold, italic and links; Enter starts a new bullet, Escape undoes.
* Selected entries and sections get a small toolbar to move, hide, duplicate or delete them. Hidden entries are listed on their section, ready to bring back.
* Preview shows the page exactly as it prints. On phones, the form editor and a preview switch take over.
* Sections for experience, education, projects, skills, certifications, languages, awards, publications, volunteering, interests and references, plus your own.
* Drag to reorder sections and entries. Hide a single entry without deleting it, or duplicate one as a starting point.
* Light formatting in bullets: `**bold**`, `*italic*` and `[links](https://…)`, with a small toolbar and Ctrl B / I / K.
* Header with headline, photo (for templates that show one) and any number of extra profile links.
* Undo and redo (Ctrl Z, Ctrl Shift Z) and named versions you can go back to (Ctrl S).

### Design
* Nine templates: Classic, Modern, Minimal, Professional, Creative, Compact, Executive, Timeline and Meridian, in their own tab with live previews of your own content.
* Seven embedded typefaces, text size, line height, spacing and margins, A4 or US Letter, any accent colour.
* Fit to 1 page: when content spills over, the page break shows on the page and one click finds the smallest change in spacing, line height, margins or size that brings it back.

### Review
* Checks: a score and a short list of fixes, each numbered on the page, such as missing contacts, weak openers ("Responsible for…"), bullets without numbers, long bullets, mixed date formats and page count. Each one takes you to the field, or fixes it in one click.
* Job match: paste a job posting to see which of its key terms your resume covers. Add missing ones to Skills in a click, and save a tailored copy for that role. Runs entirely in the browser.

### Sharing and files
* PDF download and print, rendered from the same templates as the preview, with the fonts embedded.
* Share link: the resume is compressed into the link itself (after the `#`), so nothing is uploaded. Recipients get a read-only page with PDF download and "Save a copy". Photos, hidden entries and job notes are left out.
* Export as Markdown, plain text, [JSON Resume](https://jsonresume.org/schema) or a Resume Studio file; copy as plain text for application forms.
* Import a backup, a single resume, a JSON Resume file, or a PDF made here: every PDF carries its resume as hidden data (no photo, hidden entries or job notes), so it opens again exactly as it was.
* Everything is stored in your browser. No account, no server, no tracking.

### Workspace
* Sidebar with every resume and a default profile to start new ones from (Ctrl B).
* Command menu (Ctrl K) for resumes and every action.
* Light, dark and system themes. Works on phones with an edit/preview switch.

## Tech Stack

* Core Framework: Next.js 16 (App Router, Turbopack)
* Language: TypeScript
* Persistence: Browser localStorage
* PDF Generation: @react-pdf/renderer, sharing one set of templates with the HTML preview
* Styling: Tailwind CSS v4 with shadcn/ui (Radix) components
* Icons: Lucide React
* State Management: React Context with custom hooks

## Project Structure

```
resume-studio/
├── app/
│   ├── layout.tsx        # Root layout: fonts, theme, store, toasts
│   ├── page.tsx          # The landing page
│   ├── studio/page.tsx   # The workspace
│   └── view/page.tsx     # Read-only viewer for share links
├── components/
│   ├── workspace/        # App shell: sidebar, command menu, dialogs, shared UI state
│   ├── editor/           # Content, Design and Review tabs, section cards, fields
│   ├── preview/          # Preview panel, zoom, page breaks, fit to one page
│   ├── resume/           # The templates, drawn by both the HTML preview and the PDF
│   ├── share/            # Shared-resume viewer
│   ├── landing/          # Landing page: product video, live template picker, editable sample
│   └── ui/               # shadcn/ui components
├── hooks/                # Shared React hooks
├── lib/
│   ├── resume/           # Design tokens, sections, view helpers, checks, keyword match,
│   │                     # JSON Resume, text export, share-link encoding
│   └── hooks/            # Resume store: localStorage, undo/redo, versions
├── public/fonts/         # Embedded typefaces (SIL Open Font License)
└── scripts/              # Font conversion helper
```

## Setup Guide

Follow these steps to set up and run the application locally.

### Prerequisites

* Node.js (version 18.0.0 or higher)
* npm, pnpm, or yarn package manager

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/codrjatin/Resume-Studio.git
   cd resume-studio
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open the application:
   Navigate to `http://localhost:3000` for the landing page, or straight to `http://localhost:3000/studio` for the app.

### Building for Production

Compile and optimize the application for production deployment:
```bash
npm run build
```

Start the built application locally:
```bash
npm run start
```
