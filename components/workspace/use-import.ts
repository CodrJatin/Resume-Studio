"use client";

import { useCallback } from "react";
import { toast } from "sonner";

import { readJSONFile } from "@/lib/backup";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { fromJsonResume, isJsonResume } from "@/lib/resume/json-resume";
import { normalizeResume } from "@/lib/resume/normalize";
import { useWorkspace } from "./workspace-context";

/**
 * Bring a file in: a PDF made here, one resume (ours or JSON Resume) added next
 * to the others, or a full backup, which replaces them after a confirmation.
 */
export function useImportFile() {
  const store = useResumeStore();
  const ws = useWorkspace();
  const { addResume, importBackup, resumes } = store;
  const { askConfirm } = ws;
  return useCallback(
    async (file?: File) => {
      if (!file) return;
      try {
        if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
          const { readResumeFromPdf } = await import("@/lib/resume/pdf-data");
          const r = await readResumeFromPdf(file);
          addResume(r, `Imported “${r.title}”`);
          return;
        }
        const data = await readJSONFile(file);
        if (isJsonResume(data)) {
          const r = fromJsonResume(data);
          addResume(r, `Imported “${r.title}”`);
          return;
        }
        const single = !Array.isArray(data) && !Array.isArray((data as { resumes?: unknown })?.resumes) ? normalizeResume(data) : null;
        if (single) {
          addResume(single, `Imported “${single.title}”`);
          return;
        }
        askConfirm({
          title: "Restore from backup?",
          description: `Resumes in “${file.name}” will replace the ${resumes.length} resume${resumes.length === 1 ? "" : "s"} saved in this browser.`,
          confirmText: "Replace and restore",
          destructive: true,
          onConfirm: () => {
            try {
              const n = importBackup(data);
              toast.success(`Restored ${n} resume${n === 1 ? "" : "s"}`);
            } catch (e) {
              toast.error((e as Error).message);
            }
          },
        });
      } catch (e) {
        toast.error((e as Error).message);
      }
    },
    [addResume, importBackup, resumes.length, askConfirm]
  );
}
