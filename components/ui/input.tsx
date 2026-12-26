"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type InputProps = ComponentProps<"input"> & {
  label?: string;
  error?: string;
  helperText?: string;
};

export function Input({
  label,
  error,
  helperText,
  className,
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-primary-900"
        >
          {label}
        </label>
      ) : null}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(
          "h-11 w-full rounded-xl border bg-neutral-0 px-3 text-base text-neutral-800 transition-colors placeholder:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-neutral-50 sm:text-sm",
          error ? "border-danger" : "border-neutral-500 hover:border-primary-500",
          className,
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-neutral-600">{helperText}</p>
      ) : null}
    </div>
  );
}
