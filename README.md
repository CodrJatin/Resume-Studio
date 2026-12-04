# Resume Studio

*Build for the THE DEBUGGING SOCIETY recruitment task.*

## Overview

Resume Studio is a high-performance web application designed for crafting premium, ATS-optimized, and professionally styled resumes. It provides a real-time side-by-side editor, modular layout controls, custom color selectors, font configurations, and saves everything locally in your browser. No account or database required.

## Features

* Real-time preview: Interactive side-by-side editing canvas showing visual changes instantly.
* Six customizable templates: Classic, Modern, Minimal, Professional, Creative, and Compact layouts.
* Flexible design system: Adjustable base font size, custom accent color picker, and multiple typography selections.
* Collapsible editing toolbar: Clean and spacious UI designed for focused editing.
* Local storage: Resumes and your profile are saved automatically in the browser's localStorage. No sign-in needed.
* Portable documents: Export resumes to standard A4 PDF files using built-in React PDF components matching the preview layout.

## Tech Stack

* Core Framework: Next.js 16 (App Router, Turbopack)
* Language: TypeScript
* Persistence: Browser localStorage
* PDF Generation: @react-pdf/renderer
* Styling: Tailwind CSS
* Icons: Lucide React
* State Management: React Context with custom hooks

## Project Structure

```
resume-studio/
├── app/                  # Next.js App Router directories
│   ├── (main)/           # Primary application viewports (dashboard)
│   ├── globals.css       # Core stylesheets and tailwind directives
│   └── layout.tsx        # Application root layout
├── components/           # Reusable application components
│   ├── dashboard/        # Dashboard layout, grids, and profile forms
│   ├── editor/           # Real-time editor inputs and PDF preview canvas
│   ├── resume-templates/ # Styling rules and elements for each resume layout
│   ├── pdf/              # PDF document compilers matching layouts
│   ├── theme-provider.tsx# Global light and dark theme context
│   └── toaster.tsx       # Dynamic toast notification components
├── lib/                  # Application utility modules
│   ├── hooks/            # Context hooks (localStorage resume store, confirmation dialogs)
│   ├── constants.ts      # Font options, accent colors, and template lists
│   ├── types.ts          # TypeScript type definitions
│   └── utils.ts          # Stylesheet and layout utility functions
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
