'use client';

import { useCallback, useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { getStakingContractAddress, getStakingTokenAddress } from '@/config/contracts';
import { stakingAbi } from '@/contracts/abis/staking';
import { erc20Abi } from '@/contracts/abis/erc20';
import { useChainId } from './useChainId';
import { useQueryClient } from '@tanstack/react-query';
import { parseDisplayToWei } from '@/lib/format';
import { REFETCH_AFTER_WRITE_MS } from '@/lib/constants';

type StakeStatus = 'idle' | 'approve' | 'stake' | 'confirming' | 'success' | 'error';

export function useStake() {
  const chainId = useChainId();
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<StakeStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stakingAddress = getStakingContractAddress(chainId);
  const tokenAddress = getStakingTokenAddress(chainId);

  const writeStake = useWriteContract();
  const writeApprove = useWriteContract();

  const { isLoading: isConfirmingStake, isSuccess: isStakeConfirmed } = useWaitForTransactionReceipt({
    hash: writeStake.data,
  });
  const { isLoading: isConfirmingApprove } = useWaitForTransactionReceipt({
    hash: writeApprove.data,
  });

  const invalidateStakingQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['readContract'] });
  }, [queryClient]);

  useEffect(() => {
    if (writeStake.data && isStakeConfirmed && status === 'confirming') {
      setStatus('success');
      const t = setTimeout(invalidateStakingQueries, REFETCH_AFTER_WRITE_MS);
      return () => clearTimeout(t);
    }
  }, [writeStake.data, isStakeConfirmed, status, invalidateStakingQueries]);

  const stake = useCallback(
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
      setStatus('approve');

      try {
        const approveHash = await writeApprove.writeContractAsync({
          address: tokenAddress,
          abi: erc20Abi,
          functionName: 'approve',
          args: [stakingAddress, amount],
        });
        if (!approveHash) {
          setStatus('error');
          setErrorMessage('Approval failed');
          return;
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Approval failed';
        setStatus('error');
        setErrorMessage(msg.includes('User rejected') ? 'Transaction rejected' : msg);
        return;
      }

      setStatus('stake');
      try {
        const stakeHash = await writeStake.writeContractAsync({
          address: stakingAddress,
          abi: stakingAbi,
          functionName: 'stake',
          args: [amount],
        });
        if (!stakeHash) {
          setStatus('error');
          setErrorMessage('Stake failed');
          return;
        }
        setStatus('confirming');
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Stake failed';
        setStatus('error');
        setErrorMessage(msg.includes('User rejected') ? 'Transaction rejected' : msg);
        return;
      }
    },
    [
      address,
      stakingAddress,
      tokenAddress,
      writeApprove,
      writeStake,
    ]
  );

  const isPending =
    status === 'approve' ||
    status === 'stake' ||
    status === 'confirming' ||
    writeApprove.isPending ||
    writeStake.isPending ||
    isConfirmingApprove ||
    isConfirmingStake;

  const reset = useCallback(() => {
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  return {
    stake,
    status,
    errorMessage,
    isPending,
    reset,
    txHash: writeStake.data,
  };
}
