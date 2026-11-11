// TODO(DEV-B): implementasikan Textarea (state default, hover, focus, disabled, error).
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = ComponentProps<"textarea"> & {
  invalid?: boolean;
};

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(className)}
      {...props}
    />
  );
}
