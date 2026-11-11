// TODO(DEV-B): implementasikan Checkbox (label, state checked/indeterminate, disabled, error).
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type CheckboxProps = ComponentProps<"input"> & {
  label?: string;
};

export function Checkbox({ className, type = "checkbox", ...props }: CheckboxProps) {
  return <input type={type} className={cn(className)} {...props} />;
}
