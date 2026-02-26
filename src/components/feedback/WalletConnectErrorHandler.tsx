'use client';

import { useEffect } from 'react';

function isWalletConnectSubscriptionError(message: string): boolean {
  if (!message || typeof message !== 'string') return false;
  return (
    message.includes('Connection interrupted while trying to subscribe') ||
    message.includes('Connection interrupted') ||
    message.includes('trying to subscribe')
  );
}

/**
 * Mencegah error WalletConnect (WebSocket subscribe terputus) muncul sebagai
 * "Unhandled Runtime Error". Terjadi saat disconnect, tab close, atau network putus.
 */
export function WalletConnectErrorHandler() {
  useEffect(() => {
    const handleError = (event: ErrorEvent): void => {
      const msg = event.message ?? '';
      if (isWalletConnectSubscriptionError(msg)) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
        if (process.env.NODE_ENV === 'development') {
          console.warn('[WalletConnect] Connection interrupted (expected on disconnect):', msg);
        }
        return;
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent): void => {
      const reason = event.reason;
      const msg =
        (reason instanceof Error ? reason.message : null) ?? String(reason ?? '');
      if (isWalletConnectSubscriptionError(msg)) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
        if (process.env.NODE_ENV === 'development') {
          console.warn('[WalletConnect] Connection interrupted (expected on disconnect):', msg);
        }
      }
    };

    // window.onerror: return true = suppress default (browser + overlay)
    const prevOnError = window.onerror;
    window.onerror = function (
      message: string | Event,
      source?: string,
      lineno?: number,
      colno?: number,
      error?: Error
    ): boolean {
      const msg = typeof message === 'string' ? message : error?.message ?? '';
      if (isWalletConnectSubscriptionError(msg)) {
        if (process.env.NODE_ENV === 'development') {
          console.warn('[WalletConnect] Connection interrupted (expected on disconnect):', msg);
        }
        return true;
      }
      if (prevOnError) {
        return prevOnError.call(window, message, source!, lineno!, colno!, error);
      }
      return false;
    };

    window.addEventListener('error', handleError, true);
    window.addEventListener('unhandledrejection', handleUnhandledRejection, true);

    return () => {
      window.onerror = prevOnError;
      window.removeEventListener('error', handleError, true);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection, true);
    };
  }, []);

  return null;
}
