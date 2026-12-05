import type { Metadata } from "next";

import { Landing } from "@/components/landing/landing";

export const metadata: Metadata = {
  metadataBase: new URL("https://resume-studio-tds.vercel.app"),
  title: "Resume Studio: edit your resume right on the page",
  description:
    "A free resume editor for students and new grads. Click any line of your resume and type, switch between nine templates, fix what the checks point at, and download a PDF. No account, no server, no tracking.",
  openGraph: {
    title: "Resume Studio",
    description: "Edit your resume right on the page. Free, with no account.",
    images: [{ url: "/brag.jpg", width: 1920, height: 1080 }],
    videos: [{ url: "/brag.mp4", width: 1920, height: 1080 }],
  },
};

export default function Home() {
  return <Landing />;
}
