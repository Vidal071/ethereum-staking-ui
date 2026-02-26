'use client';

import { useCallback, useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { getStakingContractAddress } from '@/config/contracts';
import { stakingAbi } from '@/contracts/abis/staking';
import { useChainId } from './useChainId';
import { useQueryClient } from '@tanstack/react-query';
import { parseDisplayToWei } from '@/lib/format';
import { REFETCH_AFTER_WRITE_MS } from '@/lib/constants';

type UnstakeStatus = 'idle' | 'confirming' | 'success' | 'error';

export function useUnstake() {
  const chainId = useChainId();
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<UnstakeStatus>('idle');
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

  const unstake = useCallback(
    async (amountDisplay: string) => {
      if (!address) {
        setErrorMessage('Wallet not connected');
        setStatus('error');
        return;
      }
      const amount = parseDisplayToWei(amountDisplay);
      if (amount <= 0n) {
        setErrorMessage('Amount must be greater than 0');
        setStatus('error');
        return;
      }

      setErrorMessage(null);
      setStatus('confirming');

      try {
        const hash = await writeContract.writeContractAsync({
          address: stakingAddress,
          abi: stakingAbi,
          functionName: 'withdraw',
          args: [amount],
        });
        if (!hash) {
          setStatus('error');
          setErrorMessage('Unstake failed');
          return;
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Unstake failed';
        setStatus('error');
        setErrorMessage(msg.includes('User rejected') ? 'Transaction rejected' : msg);
        return;
      }
    },
    [address, stakingAddress, writeContract]
  );

  const isPending = writeContract.isPending || isConfirming;

  const reset = useCallback(() => {
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  return {
    unstake,
    status,
    errorMessage,
    isPending,
    reset,
    txHash: writeContract.data,
  };
}
