'use client';

import { useCallback, useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { getStakingContractAddress } from '@/config/contracts';
import { stakingAbi } from '@/contracts/abis/staking';
import { useChainId } from './useChainId';
import { useQueryClient } from '@tanstack/react-query';
import { REFETCH_AFTER_WRITE_MS } from '@/lib/constants';

type ClaimStatus = 'idle' | 'confirming' | 'success' | 'error';

export function useClaimReward() {
  const chainId = useChainId();
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ClaimStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stakingAddress = getStakingContractAddress(chainId);

  const writeContract = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: writeContract.data,
  });

  const invalidateStakingQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['readContract'] });
  }, [queryClient]);

  useEffect(() => {
    if (writeContract.data && isConfirmed && status === 'confirming') {
      setStatus('success');
      const t = setTimeout(invalidateStakingQueries, REFETCH_AFTER_WRITE_MS);
      return () => clearTimeout(t);
    }
  }, [writeContract.data, isConfirmed, status, invalidateStakingQueries]);

  const claimReward = useCallback(async () => {
    if (!address) {
      setErrorMessage('Wallet not connected');
      setStatus('error');
      return;
    }

    setErrorMessage(null);
    setStatus('confirming');

    try {
      const hash = await writeContract.writeContractAsync({
        address: stakingAddress,
        abi: stakingAbi,
        functionName: 'getReward',
        args: [],
      });
      if (!hash) {
        setStatus('error');
        setErrorMessage('Claim failed');
        return;
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Claim failed';
      setStatus('error');
      setErrorMessage(msg.includes('User rejected') ? 'Transaction rejected' : msg);
      return;
    }
  }, [address, stakingAddress, writeContract]);

  const isPending = writeContract.isPending || isConfirming;

  const reset = useCallback(() => {
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  return {
    claimReward,
    status,
    errorMessage,
    isPending,
    reset,
    txHash: writeContract.data,
  };
}
