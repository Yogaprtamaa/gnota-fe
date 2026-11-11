// components/ui/Badge.tsx
interface BadgeProps {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent';
  children: React.ReactNode;
  size?: 'sm' | 'md';
}

export function Badge({ variant = 'neutral', children, size = 'md' }: BadgeProps) {
  const variantStyles = {
    success: 'bg-emerald-100 text-[var(--color-success,#1e7e4a)] border-emerald-200',
    warning: 'bg-amber-100 text-[var(--color-warning,#b26a00)] border-amber-200',
    danger: 'bg-red-100 text-[var(--color-danger,#c0392b)] border-red-200',
    info: 'bg-[var(--color-sky-100,#dff0fa)] text-[var(--color-primary-900,#104470)] border-[var(--color-sky-200,#bfe0f4)]',
    neutral: 'bg-[var(--color-neutral-100,#e8e8e8)] text-[var(--color-neutral-800,#444444)] border-gray-300',
    accent: 'bg-amber-50 text-amber-900 border-[var(--color-accent-400,#f8c040)]',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-medium',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${variantStyles[variant]} ${sizeStyles[size]} transition-colors`}
    >
      {children}
    </span>
  );
}