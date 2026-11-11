// TODO(DEV-B): implementasikan Button. Kontrak lengkap di docs/handoff-dev-b.md.
"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export function Button({
  className,
  loading,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(className)}
      disabled={disabled || loading}
      {...props}
    />
  );
}
