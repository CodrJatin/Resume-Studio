"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { 
  LayoutDashboard, 
  FileText, 
  Sun, 
  Moon, 
  Laptop, 
  User, 
  LogIn, 
  LogOut
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
    </svg>
  );
}

interface HeaderProps {
  isLoggedIn: boolean;
  onLoginToggle: () => void;
  userProfile?: { name: string; email: string };
}

export function Header({ isLoggedIn, onLoginToggle, userProfile }: HeaderProps) {
  const pathname = usePathname();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle click outside of profile dropdown
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownOpen && dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [dropdownOpen]);

  const isActive = (path: string) => pathname === path;

  // Cycle: light -> dark -> light
  const cycleTheme = () => {
    const current = theme === "system" ? resolvedTheme : theme;
    setTheme(current === "dark" ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background transition-colors duration-300">
      <div className="w-full max-w-full flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Branding */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="font-extrabold text-lg tracking-tight text-foreground leading-none">
            Resume Studio
          </span>
        </Link>

        {/* Center: Links */}
        <nav className="hidden sm:flex items-center gap-8 h-full">
          <Link
            href="/dashboard"
            className={cn(
              "relative flex items-center h-16 px-1 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 mt-[2px]",
              isActive("/dashboard")
                ? "border-foreground text-foreground font-extrabold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Dashboard
          </Link>
          <Link
            href="/"
            className={cn(
              "relative flex items-center h-16 px-1 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 mt-[2px]",
              isActive("/") || isActive("/editor")
                ? "border-foreground text-foreground font-extrabold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Editor
          </Link>
        </nav>

        {/* Right: Theme Toggle & Login/Profile */}
        <div className="flex items-center gap-3">
          
          {/* GitHub Repository Link */}
          <a
            href="https://github.com/codrjatin/Resume-Studio"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="GitHub Repository"
            title="GitHub Repository"
          >
            <GithubIcon className="h-4 w-4" />
          </a>

          {/* Theme Toggle Button */}
          <button
            onClick={cycleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="Toggle theme"
            title={`Theme: ${theme || "system"} (Click to cycle)`}
          >
            {mounted && (theme === "dark" || (theme === "system" && resolvedTheme === "dark")) ? (
              <Moon className="h-4 w-4 text-indigo-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
          </button>

          {/* User Auth Buttons / Profile Dropdown */}
          {isLoggedIn ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 h-9 px-3 rounded-lg border border-border/60 hover:bg-accent transition-colors cursor-pointer"
              >
                <div className="h-6 w-6 rounded-full bg-muted border border-border flex items-center justify-center text-foreground text-xs font-bold shadow-xs">
                  <User className="h-3.5 w-3.5" />
                </div>
                <span className="hidden md:inline text-sm font-medium">
                  {userProfile?.name || "User"}
                </span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl border border-border bg-popover p-2 shadow-lg ring-1 ring-black/5 focus:outline-none z-50">
                  <div className="px-3 py-2 border-b border-border/55">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {userProfile?.name || "User"}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {userProfile?.email || "user@resumestudio.com"}
                    </p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="flex w-full items-center gap-2.5 px-3 py-2 mt-1.5 text-left text-xs font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-muted-foreground" /> Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      onLoginToggle();
                      setDropdownOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 mt-1 text-left text-xs font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onLoginToggle}
              className="flex items-center gap-1.5 h-9 px-4 rounded bg-black dark:bg-white text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-zinc-200 text-xs font-bold transition-all cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Login</span>
            </button>
          )}

        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 h-16 bg-background border-t border-border flex items-center justify-around sm:hidden px-6 shadow-lg">
        <Link
          href="/dashboard"
          className={cn(
            "flex flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors",
            isActive("/dashboard")
              ? "text-foreground font-extrabold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <LayoutDashboard className="h-5 w-5" />
          Dashboard
        </Link>
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors",
            isActive("/") || isActive("/editor")
              ? "text-foreground font-extrabold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <FileText className="h-5 w-5" />
          Editor
        </Link>
      </div>
    </header>
  );
}
