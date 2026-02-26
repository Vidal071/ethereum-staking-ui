'use client';

import { useWaitForTransactionReceipt } from 'wagmi';

export type TxPhase = 'idle' | 'pending' | 'confirming' | 'success' | 'reverted' | 'error';

/**
 * Generic hook to track a transaction by hash.
 * Used by UI to show: Pending → Confirming → Success/Failed.
 */
export function useTransactionStatus(hash: `0x${string}` | undefined) {
  const { data: receipt, isLoading, isError, error } = useWaitForTransactionReceipt({
    hash,
  });

  const phase: TxPhase = !hash
    ? 'idle'
    : isLoading
      ? 'confirming'
      : isError
        ? 'reverted'
        : receipt?.status === 'success'
          ? 'success'
          : receipt?.status === 'reverted'
            ? 'reverted'
            : 'confirming';

  return {
    phase,
    receipt,
    isLoading,
    isError,
    error: error?.message ?? null,
  };
}
