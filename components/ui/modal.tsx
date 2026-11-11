// TODO(DEV-B): implementasikan Modal (overlay, fokus terkunci, Esc, klik luar, judul, footer).
"use client";

import type { ReactNode } from "react";

export type ModalProps = {
  open: boolean;
  onClose?: () => void;
  title?: string;
  children: ReactNode;
};

export function Modal({ open, children }: ModalProps) {
  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true">
      {children}
    </div>
  );
}
