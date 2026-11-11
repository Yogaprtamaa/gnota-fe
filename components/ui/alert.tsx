import type { ComponentProps } from "react";
import type { BadgeTone } from "@/types/domain";
import { cn } from "@/lib/utils";

const toneClasses: Record<Exclude<BadgeTone, "neutral">, string> = {
  info: "border-sky-400 bg-sky-50 text-primary-900",
  success: "border-success bg-success/10 text-success",
  warning: "border-warning bg-warning/10 text-warning",
  danger: "border-danger bg-danger/10 text-danger",
};

export type AlertProps = ComponentProps<"div"> & {
  tone?: Exclude<BadgeTone, "neutral">;
  title?: string;
};

export function Alert({
  className,
  tone = "info",
  title,
  children,
  ...props
}: AlertProps) {
  return (
    <div
      role="alert"
      className={cn("rounded-md border-l-4 px-4 py-3", toneClasses[tone], className)}
      {...props}
    >
      {title ? <p className="text-sm font-semibold">{title}</p> : null}
      <div className="text-sm">{children}</div>
    </div>
  );
}
