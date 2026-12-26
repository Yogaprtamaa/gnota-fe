import {
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle,
} from "lucide-react";
import type { ComponentProps } from "react";
import type { BadgeTone } from "@/types/domain";
import { cn } from "@/lib/utils";

const toneStyles: Record<
  Exclude<BadgeTone, "neutral">,
  { wrapper: string; iconTile: string; title: string; icon: typeof Info }
> = {
  info: {
    wrapper: "border-sky-200 bg-sky-50 text-neutral-800",
    iconTile: "bg-sky-100 text-primary-700",
    title: "text-primary-900",
    icon: Info,
  },
  success: {
    wrapper: "border-success/25 bg-success/5 text-neutral-800",
    iconTile: "bg-success/10 text-success",
    title: "text-success",
    icon: CheckCircle2,
  },
  warning: {
    wrapper: "border-warning/30 bg-warning/5 text-neutral-800",
    iconTile: "bg-warning/15 text-warning",
    title: "text-primary-900",
    icon: AlertTriangle,
  },
  danger: {
    wrapper: "border-danger/30 bg-danger/5 text-neutral-800",
    iconTile: "bg-danger/10 text-danger",
    title: "text-danger",
    icon: XCircle,
  },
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
  const style = toneStyles[tone];
  const Icon = style.icon;

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-4 py-3.5",
        style.wrapper,
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl",
          style.iconTile,
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        {title ? (
          <p className={cn("text-sm font-semibold", style.title)}>{title}</p>
        ) : null}
        <div className="mt-0.5 text-sm leading-relaxed text-pretty">
          {children}
        </div>
      </div>
    </div>
  );
}
