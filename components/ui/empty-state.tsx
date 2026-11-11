import type { ReactNode } from "react";

export type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-neutral-100 bg-neutral-0 px-6 py-12 text-center">
      <p className="text-sm font-semibold text-primary-900">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm text-neutral-800">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
