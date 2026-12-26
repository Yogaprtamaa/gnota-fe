import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

export type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-neutral-100 bg-neutral-0 px-6 py-12 text-center">
      <span className="mb-1 flex size-11 items-center justify-center rounded-2xl bg-neutral-50 text-neutral-600">
        <Inbox className="size-5" aria-hidden />
      </span>
      <p className="font-heading text-sm font-semibold text-balance text-primary-900">
        {title}
      </p>
      {description ? (
        <p className="max-w-sm text-sm text-pretty text-neutral-600">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
