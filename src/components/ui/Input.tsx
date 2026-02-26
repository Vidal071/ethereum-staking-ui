'use client';

import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = '', ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-white/80">{label}</label>
      )}
      <input
        ref={ref}
        className={[
          'w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-white placeholder:text-white/40',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50',
          error ? 'border-accent-error' : 'border-white/[0.08]',
          className,
        ].join(' ')}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm text-accent-error">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-sm text-white/50">{hint}</p>}
    </div>
  )
);

Input.displayName = 'Input';
