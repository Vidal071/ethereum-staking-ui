'use client';

import { useEffect } from 'react';
import type { ToastItem, ToastVariant } from '@/contexts/ToastContext';

interface ToastProps {
  item: ToastItem;
  onDismiss: (id: string) => void;
}

const variantStyles: Record<ToastVariant, string> = {
  success: 'border-accent-success/50 bg-accent-success/10 text-accent-success',
  error: 'border-accent-error/50 bg-accent-error/10 text-accent-error',
  warning: 'border-accent-warning/50 bg-accent-warning/10 text-accent-warning',
  info: 'border-primary-500/50 bg-primary-500/10 text-primary-400',
};

const icons: Record<ToastVariant, string> = {
  success: '✓',
  error: '✕',
  warning: '!',
  info: 'i',
};

export function Toast({ item, onDismiss }: ToastProps) {
  useEffect(() => {
    if (item.duration && item.duration > 0) {
      const t = setTimeout(() => onDismiss(item.id), item.duration);
      return () => clearTimeout(t);
    }
  }, [item.id, item.duration, onDismiss]);

  const style = variantStyles[item.variant] ?? variantStyles.info;
  const icon = icons[item.variant] ?? icons.info;

  return (
    <div
      role="alert"
      className={`flex w-full max-w-sm flex-col gap-1 rounded-2xl border px-4 py-3 shadow-card animate-fade-in ${style}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-current/20 text-sm font-bold">
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{item.title}</p>
            {item.message && (
              <p className="mt-0.5 text-sm opacity-90">{item.message}</p>
            )}
            {item.txHash && item.explorerUrl && (
              <a
                href={item.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-sm underline"
              >
                Lihat di Explorer
              </a>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          className="shrink-0 rounded p-1 opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current"
          aria-label="Tutup"
        >
          ×
        </button>
      </div>
    </div>
  );
}
