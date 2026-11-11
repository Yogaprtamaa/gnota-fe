// TODO(DEV-B): implementasikan Select (state default, hover, focus, disabled, error).
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type SelectProps = ComponentProps<"select"> & {
  invalid?: boolean;
};

export function Select({ className, invalid, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(className)}
      {...props}
    />
  );
}
