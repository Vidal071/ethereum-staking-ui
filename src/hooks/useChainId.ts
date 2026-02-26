'use client';

import { useAccount } from 'wagmi';
import { defaultChainId } from '@/config/chains';

/**
 * Returns current chain ID from connected account, or default (e.g. Sepolia).
 */
export function useChainId(): number {
  const { chain } = useAccount();
  return chain?.id ?? defaultChainId;
}
