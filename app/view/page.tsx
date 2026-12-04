import type { Metadata } from "next";
import { SharedResume } from "@/components/share/shared-resume";

export const metadata: Metadata = {
  title: "Shared resume · Resume Studio",
  // The resume lives in the link's #fragment; there is nothing here for search engines.
  robots: { index: false, follow: false },
};

export default function ViewPage() {
  return <SharedResume />;
}
