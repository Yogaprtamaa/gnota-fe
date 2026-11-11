// TODO(DEV-B): implementasikan Card (surface neutral-0, border neutral-100, padding konsisten).
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(className)} {...props} />;
}
