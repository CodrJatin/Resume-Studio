"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { ConfirmConfig } from "@/lib/hooks/use-confirm";

type ConfirmModalProps = Pick<
  ConfirmConfig,
  "isOpen" | "title" | "description" | "confirmText" | "cancelText" | "variant"
> & {
  onClose: () => void;
  onConfirm: () => void;
};

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
}: ConfirmModalProps) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="bg-background border border-border rounded-xl max-w-md w-full p-6 shadow-xl relative z-10 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1.5 pr-8">
          <h3 className="font-bold text-base text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
        </div>

        <div className="flex items-center justify-end gap-3 mt-2">
          <button onClick={onClose} className="btn-secondary py-2 px-4 text-xs font-bold">
            {cancelText}
          </button>
          <button
            onClick={() => { onConfirm(); onClose(); }}
            className={`text-xs font-bold px-4 py-2 rounded transition-all border ${
              variant === "danger"
                ? "bg-destructive text-white border-destructive hover:opacity-90"
                : "btn-primary"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
