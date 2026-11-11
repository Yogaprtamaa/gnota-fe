// TODO(DEV-B): implementasikan Input (state default, hover, focus, disabled, error).
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type InputProps = ComponentProps<"input"> & {
  invalid?: boolean;
};

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(className)}
      {...props}
    />
  );
}
