// components/ui/Input.tsx
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className="w-full space-y-1">
        {label && (
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-900,#104470)]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full px-3 py-2 text-sm bg-white border rounded transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-sky-400,#5fb2e4)] focus:ring-offset-1 ${
            error
              ? 'border-[var(--color-danger,#c0392b)]'
              : 'border-[var(--color-neutral-500,#91999d)] hover:border-[var(--color-primary-500,#286caf)]'
          } ${className}`}
          {...props}
        />
        {error ? (
          <p className="text-xs text-[var(--color-danger,#c0392b)]">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-[var(--color-neutral-500,#91999d)]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';