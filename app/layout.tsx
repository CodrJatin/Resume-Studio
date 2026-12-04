import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { ResumeStoreProvider } from "@/lib/hooks/use-resume-store";
import { Toaster } from "@/components/toaster";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Resume Studio",
  description: "Build premium and ATS-friendly resumes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className={`${inter.className} min-h-full flex flex-col`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ResumeStoreProvider>
            {children}
          </ResumeStoreProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
