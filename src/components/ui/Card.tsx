'use client';

import { HTMLAttributes, forwardRef } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ variant = 'default', className = '', ...props }, ref) => (
    <div
      ref={ref}
      className={[
        'rounded-2xl border border-white/[0.06] bg-surface-card p-6 shadow-card transition-shadow duration-200',
        variant === 'elevated' ? 'bg-surface-elevated shadow-card-hover' : '',
        'hover:border-white/[0.08] hover:shadow-card-hover',
        className,
      ].join(' ')}
      {...props}
    />
  )
);

Card.displayName = 'Card';

export function CardHeader({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`mb-4 text-base font-semibold tracking-tight text-white sm:text-lg ${className}`}
      {...props}
    />
  );
}

export function CardContent({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props} />;
}
