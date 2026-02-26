'use client';

import { useAccount, useReadContract } from 'wagmi';
import { getStakingContractAddress } from '@/config/contracts';
import { stakingAbi } from '@/contracts/abis/staking';
import { useChainId } from './useChainId';

export function useStakingBalance() {
  const chainId = useChainId();
  const { address } = useAccount();
  const contractAddress = getStakingContractAddress(chainId);

  const { data: balance, ...rest } = useReadContract({
    address: contractAddress,
    abi: stakingAbi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddress,
    },
  });

  return {
    balance: balance ?? 0n,
    formatted: balance != null ? (Number(balance) / 1e18).toFixed(4) : '0',
    ...rest,
  };
}
