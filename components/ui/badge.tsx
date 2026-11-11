// TODO(DEV-B): implementasikan Badge. Gunakan tone dari lib/status.ts.
import type { ComponentProps } from "react";
import type { BadgeTone } from "@/types/domain";
import { cn } from "@/lib/utils";

export type BadgeProps = ComponentProps<"span"> & {
  tone?: BadgeTone;
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return <span data-tone={tone} className={cn(className)} {...props} />;
}
