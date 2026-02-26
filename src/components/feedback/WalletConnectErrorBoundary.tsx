'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

const WALLETCONNECT_ERROR_MESSAGES = [
  'Connection interrupted while trying to subscribe',
  'Connection interrupted',
  'trying to subscribe',
];

function isWalletConnectError(message: string): boolean {
  return WALLETCONNECT_ERROR_MESSAGES.some((m) => message?.includes(m));
}

interface Props {
  children: ReactNode;
}

interface State {
  walletConnectSuppressed: boolean;
}

/**
 * Error Boundary yang menelan error WalletConnect (WebSocket terputus)
 * agar tidak muncul di React/Next.js error overlay.
 */
export class WalletConnectErrorBoundary extends Component<Props, State> {
  state: State = { walletConnectSuppressed: false };

  static getDerivedStateFromError(error: Error): Partial<State> | null {
    const msg = error?.message ?? '';
    if (isWalletConnectError(msg)) {
      return { walletConnectSuppressed: true };
    }
    throw error;
  }

  componentDidCatch(error: Error, _errorInfo: ErrorInfo): void {
    if (isWalletConnectError(error?.message ?? '')) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('[WalletConnect] Connection interrupted (suppressed):', error.message);
      }
    }
  }

  render(): ReactNode {
    return this.props.children;
  }
}
