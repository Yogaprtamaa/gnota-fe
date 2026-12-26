"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  panelClassName?: string;
  closeButtonClassName?: string;
  children: ReactNode;
};

export function Modal({
  open,
  onClose,
  title,
  description,
  panelClassName,
  closeButtonClassName,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-neutral-900/40"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-[24px] border border-neutral-100 bg-neutral-0 shadow-lg",
          panelClassName,
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-neutral-100 px-5 py-4">
          <div className="min-w-0">
            {title ? (
              <h2 className="text-lg font-semibold leading-[1.3] text-primary-900">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-1 max-w-[52ch] text-sm leading-[1.5] text-pretty text-neutral-600">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "-mr-1 -mt-1 flex size-10 shrink-0 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
              closeButtonClassName,
            )}
            aria-label="Tutup dialog"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
