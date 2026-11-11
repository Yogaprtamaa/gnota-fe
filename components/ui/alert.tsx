// TODO(DEV-B): implementasikan Alert (tone success/warning/danger/info, ikon, dismissible).
import type { ComponentProps } from "react";
import type { BadgeTone } from "@/types/domain";
import { cn } from "@/lib/utils";

export type AlertProps = ComponentProps<"div"> & {
  tone?: Exclude<BadgeTone, "neutral">;
};

export function Alert({ className, tone = "info", ...props }: AlertProps) {
  return <div role="alert" data-tone={tone} className={cn(className)} {...props} />;
}
