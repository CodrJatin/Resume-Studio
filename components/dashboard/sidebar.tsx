"use client";

import { User, FileText, Plus, LayoutDashboard } from "lucide-react";

interface SidebarProps {
  activeTab: "resumes" | "profile";
  onTabChange: (tab: "resumes" | "profile") => void;
  onCreateNew: () => void;
}

const tabs: { key: "resumes" | "profile"; label: string; Icon: React.ComponentType<React.SVGProps<SVGSVGElement>> }[] = [
  { key: "profile",  label: "Profile",  Icon: User },
  { key: "resumes",  label: "Resumes",  Icon: FileText },
];

export function DashboardSidebar({ activeTab, onTabChange, onCreateNew }: SidebarProps) {
  return (
    <aside className="md:col-span-1 bg-background border border-border rounded-2xl p-4 flex flex-col gap-5 shadow-sm">
      <div className="px-3 py-2.5 border-b border-border/55 pb-4 flex items-center gap-2.5">
        <LayoutDashboard className="h-5 w-5 text-foreground" />
        <h3 className="font-extrabold text-sm tracking-wider text-foreground uppercase">Dashboard</h3>
      </div>

      <nav className="flex flex-row md:flex-col gap-1 border-b md:border-b-0 border-border pb-1 md:pb-0">
        {tabs.map(({ key, label, Icon }) => (
          <button
            key={key}
            onClick={() => onTabChange(key)}
            className={`flex items-center justify-center md:justify-start gap-2.5 py-2.5 md:py-3 text-sm font-bold transition-all cursor-pointer flex-1 md:flex-none border-b-2 md:border-b-0 md:border-l-[3px] pr-0 md:pr-4 ${
              activeTab === key
                ? "border-foreground bg-foreground/10 text-foreground font-extrabold rounded-t-lg md:rounded-t-none md:rounded-l-none md:rounded-r-lg md:pl-[9px]"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-foreground/5 md:pl-[13px]"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>

      <button
        onClick={onCreateNew}
        className="btn-primary flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold md:mt-4 w-full cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        Create New
      </button>
    </aside>
  );
}
