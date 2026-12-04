"use client";

import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useWorkspace, type ConfirmOptions } from "./workspace-context";

export function ConfirmDialog() {
  const { confirm, closeConfirm } = useWorkspace();
  // Keep showing the last request while the dialog animates out
  const [last, setLast] = useState<ConfirmOptions | null>(confirm);
  if (confirm && confirm !== last) setLast(confirm);
  const shown = confirm ?? last;

  return (
    <AlertDialog open={!!confirm} onOpenChange={(open) => !open && closeConfirm()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{shown?.title}</AlertDialogTitle>
          <AlertDialogDescription>{shown?.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={shown?.destructive ? "danger" : "default"}
            onClick={() => {
              confirm?.onConfirm();
              closeConfirm();
            }}
          >
            {shown?.confirmText ?? "Confirm"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
