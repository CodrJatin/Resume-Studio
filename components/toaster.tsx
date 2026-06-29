"use client";

import { Toaster as SonnerToaster } from "sonner";
import { useTheme } from "next-themes";

export function Toaster() {
  const { theme, resolvedTheme } = useTheme();
  
  // Resolve system theme dynamically so it's strictly light or dark
  const activeTheme = theme === "system" ? resolvedTheme : theme;

  return (
    <SonnerToaster
      richColors
      position="top-right"
      theme={activeTheme as "light" | "dark" | "system"}
      toastOptions={{
        classNames: {
          toast: "font-sans text-sm",
        },
      }}
    />
  );
}
