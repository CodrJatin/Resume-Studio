# Resume Studio

*Build for the THE DEBUGGING SOCIETY recruitment task.*

## Overview

Resume Studio is a high-performance web application designed for crafting premium, ATS-optimized, and professionally styled resumes. It provides a real-time side-by-side editor, modular layout controls, custom color selectors, font configurations, and a robust offline-first architecture with seamless cloud synchronization.

## Features

* Real-time preview: Interactive side-by-side editing canvas showing visual changes instantly.
* Six customizable templates: Classic, Modern, Minimal, Professional, Creative, and Compact layouts.
* Flexible design system: Adjustable base font size, custom accent color picker, and multiple typography selections.
* Collapsible editing toolbar: Clean and spacious UI designed for focused editing.
* Intelligent auto-sync: Local-first editing using localStorage with automatic background cloud synchronization to Supabase when logged in, complete with rate limiting and debounce optimization.
* Portable documents: Export resumes to standard A4 PDF files using built-in React PDF components matching the preview layout.

## Tech Stack

* Core Framework: Next.js 16 (App Router, Turbopack)
* Language: TypeScript
* Database and Auth: Supabase
* PDF Generation: @react-pdf/renderer
* Styling: Tailwind CSS
* Icons: Lucide React
* State Management: React Context with custom hooks

## Project Structure

```
resume-studio/
├── app/                  # Next.js App Router directories
│   ├── (auth)/           # Authentication layout and login pages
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
│   ├── hooks/            # Context hooks (auth, confirmation dialogs)
│   ├── constants.ts      # Font options, accent colors, and template lists
│   ├── supabase.ts       # Supabase client configurations
│   ├── types.ts          # TypeScript type definitions
│   └── utils.ts          # Stylesheet and layout utility functions
├── public/               # Static assets
└── supabase/             # Supabase schema definitions and configuration scripts
    └── schema.sql        # Database schemas, migrations, and rules
```

## Setup Guide

Follow these steps to set up and run the application locally.

### Prerequisites

* Node.js (version 18.0.0 or higher)
* npm, pnpm, or yarn package manager
* A Supabase project (optional, fallback to offline mode is supported automatically)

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

3. Configure environment variables:
   Copy the sample environment file to create a local configuration:
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and populate it with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
   If these variables are omitted, the application will automatically fall back to local-only mock mode.

4. Initialize the Database (Optional):
   Execute the SQL statements located in `supabase/schema.sql` inside your Supabase SQL editor to initialize tables, active indexes, and row level security configurations.

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open the application:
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
