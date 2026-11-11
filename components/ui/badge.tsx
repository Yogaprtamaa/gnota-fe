import type { ComponentProps } from "react";
import type { BadgeTone } from "@/types/domain";
import { cn } from "@/lib/utils";

const toneClasses: Record<BadgeTone, string> = {
  success: "border-success/20 bg-success/10 text-success",
  warning: "border-warning/20 bg-warning/10 text-warning",
  danger: "border-danger/20 bg-danger/10 text-danger",
  info: "border-sky-200 bg-sky-100 text-primary-900",
  neutral: "border-neutral-100 bg-neutral-100 text-neutral-800",
};

export type BadgeProps = ComponentProps<"span"> & {
  tone?: BadgeTone;
  size?: "sm" | "md";
};

export function Badge({
  className,
  tone = "neutral",
  size = "md",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
