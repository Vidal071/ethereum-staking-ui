'use client';

import { useAccount, useReadContract } from 'wagmi';
import { getStakingContractAddress } from '@/config/contracts';
import { stakingAbi } from '@/contracts/abis/staking';
import { useChainId } from './useChainId';

export function useEarnedReward() {
  const chainId = useChainId();
  const { address } = useAccount();
  const contractAddress = getStakingContractAddress(chainId);

  const { data: earned, ...rest } = useReadContract({
    address: contractAddress,
    abi: stakingAbi,
    functionName: 'earned',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddress,
    },
  });

  return {
    earned: earned ?? 0n,
    formatted: earned != null ? (Number(earned) / 1e18).toFixed(4) : '0',
    ...rest,
  };
}
