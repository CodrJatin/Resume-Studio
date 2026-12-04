# Resume Studio

*Build for the THE DEBUGGING SOCIETY recruitment task.*

## Overview

Resume Studio is a high-performance web application designed for crafting premium, ATS-optimized, and professionally styled resumes. It provides a real-time side-by-side editor, modular layout controls, custom color selectors, font configurations, and saves everything locally in your browser. No account or database required.

## Features

* Live preview: edit on the left, see the A4 page update on the right. Hover a section to light it up on the page; click a block on the page to jump to its fields.
* Sidebar workspace: every saved resume, your default profile, and backup export/import in one collapsible sidebar (Ctrl B).
* Command menu (Ctrl K): jump to any resume, switch template, download, print, change theme.
* Six templates: Classic, Modern, Minimal, Professional, Creative and Compact, picked from visual thumbnails in the Design tab.
* Design controls: accent colour (presets or any hex), typeface, text size and header alignment.
* Preview tools: zoom, fit to width, page-overflow warning, reset, print and PDF download.
* Local storage: resumes and your profile are saved in the browser. Export a JSON backup to move them or keep them safe. No sign-in needed.
* Portable documents: export resumes to A4 PDF files using React PDF components that match the preview layout.

## Tech Stack

* Core Framework: Next.js 16 (App Router, Turbopack)
* Language: TypeScript
* Persistence: Browser localStorage
* PDF Generation: @react-pdf/renderer
* Styling: Tailwind CSS v4 with shadcn/ui (Radix) components
* Icons: Lucide React
* State Management: React Context with custom hooks

## Project Structure

```
resume-studio/
├── app/                  # Next.js App Router (single workspace route)
│   ├── globals.css       # Theme tokens, print styles
│   ├── layout.tsx        # Root layout: fonts, theme, store, toasts
│   └── page.tsx          # Renders the workspace
├── components/
│   ├── workspace/        # App shell: sidebar, command menu, profile sheet, dialogs, shared UI state
│   ├── editor/           # Editor panel: Content and Design tabs, section cards, fields
│   ├── preview/          # Preview panel: header, zoom, A4 canvas
│   ├── resume-templates/ # The six resume layouts
│   ├── pdf/              # PDF documents matching the layouts
│   └── ui/               # shadcn/ui components
├── hooks/                # Shared React hooks
├── lib/                  # Store (localStorage), types, constants, accent and backup helpers
└── public/               # Static assets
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
   Navigate to `http://localhost:3000` inside your web browser.

### Building for Production

Compile and optimize the application for production deployment:
```bash
npm run build
```

Start the built application locally:
```bash
npm run start
```
