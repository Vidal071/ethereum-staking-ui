'use client';

import { useToast } from '@/contexts/ToastContext';
import { Toast } from './Toast';

export function Toaster() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed right-4 top-4 z-[100] flex flex-col gap-3 sm:right-6 sm:top-6"
      aria-live="polite"
    >
      {toasts.map((item) => (
        <Toast key={item.id} item={item} onDismiss={removeToast} />
      ))}
    </div>
  );
}
