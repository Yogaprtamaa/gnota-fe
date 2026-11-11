// components/ui/Alert.tsx
interface AlertProps {
  variant?: 'info' | 'warning' | 'danger' | 'success';
  title?: string;
  children: React.ReactNode;
}

export function Alert({ variant = 'info', title, children }: AlertProps) {
  const styles = {
    info: 'bg-[var(--color-sky-50,#eff7fc)] border-[var(--color-sky-400,#5fb2e4)] text-[var(--color-primary-900,#104470)]',
    warning: 'bg-amber-50 border-[var(--color-warning,#b26a00)] text-amber-900',
    danger: 'bg-red-50 border-[var(--color-danger,#c0392b)] text-red-900',
    success: 'bg-emerald-50 border-[var(--color-success,#1e7e4a)] text-emerald-900',
  };

  return (
    <div className={`p-4 rounded-md border-l-4 shadow-sm ${styles[variant]}`}>
      {title && <h4 className="font-bold text-sm mb-1">{title}</h4>}
      <div className="text-sm">{children}</div>
    </div>
  );
}