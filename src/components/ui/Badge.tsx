'use client';

import { HTMLAttributes } from 'react';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  success: 'bg-accent-success/15 text-accent-success border-accent-success/25',
  warning: 'bg-accent-warning/15 text-accent-warning border-accent-warning/25',
  error: 'bg-accent-error/15 text-accent-error border-accent-error/25',
  info: 'bg-accent-info/15 text-accent-info border-accent-info/25',
  neutral: 'bg-white/[0.06] text-white/80 border-white/[0.1]',
};

export function Badge({ variant = 'neutral', className = '', ...props }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium',
        variantStyles[variant],
        className,
      ].join(' ')}
      {...props}
    />
  );
}
