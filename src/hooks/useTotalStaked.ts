'use client';

import { useReadContract } from 'wagmi';
import { getStakingContractAddress } from '@/config/contracts';
import { stakingAbi } from '@/contracts/abis/staking';
import { useChainId } from './useChainId';

export function useTotalStaked() {
  const chainId = useChainId();
  const contractAddress = getStakingContractAddress(chainId);

  const { data: total, ...rest } = useReadContract({
    address: contractAddress,
    abi: stakingAbi,
    functionName: 'totalStaked',
    query: {
      enabled: !!contractAddress,
    },
  });

  return {
    totalStaked: total ?? 0n,
    formatted: total != null ? (Number(total) / 1e18).toFixed(4) : '0',
    ...rest,
  };
}
