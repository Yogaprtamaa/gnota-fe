"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type CheckboxProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
};

export function Checkbox({
  label,
  error,
  className,
  id,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <div className="space-y-1">
      <div className="flex items-start gap-2.5">
        <input
          id={checkboxId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          className={cn(
            "mt-0.5 size-4 shrink-0 accent-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2",
            className,
          )}
          {...props}
        />
        <label
          htmlFor={checkboxId}
          className="text-sm leading-5 text-neutral-800"
        >
          {label}
        </label>
      </div>
      {error ? <p className="pl-7 text-xs text-danger">{error}</p> : null}
    </div>
  );
}
