import { ArrowUpRight, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { BadgeTone } from "@/types/domain";

export type StatCardProps = {
  title: string;
  value: string;
  hint?: string;
  badgeText?: string;
  badgeTone?: BadgeTone;
  featured?: boolean;
  href?: string;
};

const trendClasses: Record<BadgeTone, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-primary-500",
  neutral: "text-neutral-600",
};

export function StatCard({
  title,
  value,
  hint,
  badgeText,
  badgeTone = "info",
  featured = false,
  href,
}: StatCardProps) {
  const body = (
    <Card
      className={cn(
        "flex h-full flex-col justify-between p-5 sm:p-6",
        featured
          ? "border-primary-700 bg-primary-700"
          : "transition-colors hover:border-sky-200",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          className={cn(
            "pt-1 text-[13px] font-medium sm:text-sm",
            featured ? "text-sky-100" : "text-neutral-800",
          )}
        >
          {title}
        </h3>
        {href ? (
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full sm:size-9",
              featured
                ? "bg-neutral-0/15 text-neutral-0"
                : "bg-neutral-50 text-primary-900",
            )}
          >
            <ArrowUpRight className="size-4 sm:size-[18px]" aria-hidden />
          </span>
        ) : (
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full sm:size-9",
              featured
                ? "bg-neutral-0/15 text-neutral-0"
                : "bg-neutral-50 text-primary-900",
            )}
          >
            <ArrowUpRight className="size-4 sm:size-[18px]" aria-hidden />
          </span>
        )}
      </div>

      <div className="mt-4 sm:mt-6">
        <p
          className={cn(
            "font-heading text-[24px] font-semibold leading-none tracking-tight tabular-nums sm:text-[38px]",
            featured ? "text-neutral-0" : "text-primary-900",
          )}
        >
          {value}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {badgeText ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                featured
                  ? "bg-neutral-0/10 text-sky-100"
                  : "bg-neutral-50 text-neutral-800",
              )}
            >
              <TrendingUp
                className={cn(
                  "size-3.5",
                  featured ? "text-accent-400" : trendClasses[badgeTone],
                )}
                aria-hidden
              />
              {badgeText}
            </span>
          ) : null}
          {hint ? (
            <p
              className={cn(
                "text-xs",
                featured ? "text-sky-100" : "text-neutral-600",
              )}
            >
              {hint}
            </p>
          ) : null}
        </div>
      </div>
    </Card>
  );

  if (!href) return body;

  return (
    <Link
      href={href}
      className="block rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2"
    >
      {body}
    </Link>
  );
}
