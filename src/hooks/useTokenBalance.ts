'use client';

import { useAccount, useReadContract } from 'wagmi';
import { getStakingTokenAddress } from '@/config/contracts';
import { erc20Abi } from '@/contracts/abis/erc20';
import { useChainId } from './useChainId';

export function useTokenBalance() {
  const chainId = useChainId();
  const { address } = useAccount();
  const tokenAddress = getStakingTokenAddress(chainId);

  const { data: balance, ...rest } = useReadContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!tokenAddress,
    },
  });

  return {
    balance: balance ?? 0n,
    formatted: balance != null ? (Number(balance) / 1e18).toFixed(4) : '0',
    ...rest,
  };
}
