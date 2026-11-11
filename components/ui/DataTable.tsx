// components/ui/DataTable.tsx
interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  align?: 'left' | 'center' | 'right';
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = 'Tidak ada data yang tersedia.',
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="p-8 text-center bg-[var(--color-neutral-50,#f3f3f3)] border border-[var(--color-neutral-100,#e8e8e8)] rounded-lg">
        <p className="text-sm text-[var(--color-neutral-800,#444444)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-[var(--color-neutral-100,#e8e8e8)] rounded-lg shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[var(--color-neutral-100,#e8e8e8)] border-b border-gray-300">
            {columns.map((col, i) => (
              <th
                key={i}
                className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-900,#104470)] ${
                  col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                } ${col.className || ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-neutral-100,#e8e8e8)] bg-white">
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              className="hover:bg-[var(--color-primary-50,#eef3f9)] transition-colors"
            >
              {columns.map((col, i) => (
                <td
                  key={i}
                  className={`px-4 py-3 text-sm text-[var(--color-neutral-800,#444444)] ${
                    col.align === 'right'
                      ? 'text-right font-mono tabular-nums'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  }`}
                >
                  {typeof col.accessor === 'function'
                    ? col.accessor(row)
                    : (row[col.accessor] as React.ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}