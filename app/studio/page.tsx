import type { Metadata } from "next";

import { Workspace } from "@/components/workspace/workspace";

export const metadata: Metadata = {
  title: "Studio · Resume Studio",
};

export default function StudioPage() {
  return <Workspace />;
}
