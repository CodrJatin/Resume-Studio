"use client";

import { useState } from "react";

export interface ConfirmConfig {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "primary";
  onConfirm: () => void;
}

const DEFAULT_CONFIG: ConfirmConfig = {
  isOpen: false,
  title: "",
  description: "",
  onConfirm: () => {},
};

/**
 * useConfirm — shared hook for the ConfirmModal component.
 * Eliminates the need to duplicate confirmConfig state + triggerConfirm
 * in every page that needs a confirmation dialog.
 *
 * Usage:
 *   const { confirmConfig, triggerConfirm, closeConfirm } = useConfirm();
 *   <ConfirmModal {...confirmConfig} onClose={closeConfirm} />
 */
export function useConfirm() {
  const [confirmConfig, setConfirmConfig] = useState<ConfirmConfig>(DEFAULT_CONFIG);

  const triggerConfirm = (options: Omit<ConfirmConfig, "isOpen">) => {
    setConfirmConfig({ isOpen: true, ...options });
  };

  const closeConfirm = () => {
    setConfirmConfig((prev) => ({ ...prev, isOpen: false }));
  };

  return { confirmConfig, triggerConfirm, closeConfirm };
}
