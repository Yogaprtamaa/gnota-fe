// components/ui/StatCard.tsx
interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  badgeText?: string;
  badgeVariant?: 'success' | 'warning' | 'danger' | 'info';
}

export function StatCard({ title, value, subtitle, badgeText, badgeVariant = 'info' }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg border border-[var(--color-neutral-100,#e8e8e8)] p-5 shadow-sm hover:border-[var(--color-sky-200,#bfe0f4)] transition-all">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-500,#91999d)]">
          {title}
        </h3>
        {badgeText && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--color-primary-50,#eef3f9)] text-[var(--color-primary-700,#184c84)]">
            {badgeText}
          </span>
        )}
      </div>
      <div className="mt-2 text-2xl font-bold font-mono text-[var(--color-primary-900,#104470)] tabular-nums">
        {value}
      </div>
      {subtitle && <p className="mt-1 text-xs text-[var(--color-neutral-800,#444444)]">{subtitle}</p>}
    </div>
  );
}