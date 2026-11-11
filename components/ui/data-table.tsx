import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  header: string;
  accessor: keyof T | ((row: T) => ReactNode);
  align?: "left" | "center" | "right";
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  caption?: string;
}

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = "Tidak ada data yang tersedia.",
  caption,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-neutral-100 bg-neutral-50 px-5 py-10 text-center">
        <p className="text-sm text-neutral-800">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-100">
      <table className="w-full border-collapse">
        {caption ? (
          <caption className="px-4 py-2 text-left text-xs text-neutral-600">
            {caption}
          </caption>
        ) : null}
        <thead>
          <tr className="border-b border-neutral-100 bg-neutral-100">
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn(
                  "px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-900",
                  alignClass[column.align ?? "left"],
                  column.className,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 bg-neutral-0">
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              className="transition-colors hover:bg-primary-50"
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={cn(
                    "px-4 py-3 text-sm text-neutral-800",
                    alignClass[column.align ?? "left"],
                    column.align === "right" && "tabular-nums",
                    column.className,
                  )}
                >
                  {typeof column.accessor === "function"
                    ? column.accessor(row)
                    : (row[column.accessor] as ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
