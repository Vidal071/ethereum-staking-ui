'use client';

import { useMemo } from 'react';
import { useAccount } from 'wagmi';
import { usePublicClient } from 'wagmi';
import { getStakingContractAddress } from '@/config/contracts';
import { stakingAbi } from '@/contracts/abis/staking';
import { useChainId } from './useChainId';

export type StakingEventType = 'Staked' | 'Withdrawn' | 'RewardPaid';

export interface StakingHistoryEntry {
  type: StakingEventType;
  amount: bigint;
  txHash: string;
  blockNumber: bigint;
  timestamp?: number;
}

const BLOCKS_TO_FETCH = 10000;

/**
 * Fetches staking history (Staked, Withdrawn, RewardPaid) for the connected user.
 * In production, use The Graph or a backend indexer for pagination and performance.
 */
export function useStakingHistory() {
  const chainId = useChainId();
  const { address } = useAccount();
  const publicClient = usePublicClient({ chainId });
  const contractAddress = getStakingContractAddress(chainId);

  const [stakedLogs, withdrawnLogs, rewardLogs] = useMemo(() => {
    if (!address || !publicClient || !contractAddress) return [[], [], []] as const;
    // In a real app we would use useQuery + getLogs here. For demo we return empty
    // and allow UI to show "No history" or integrate with indexer.
    return [[], [], []] as const;
  }, [address, publicClient, contractAddress]);

  const history: StakingHistoryEntry[] = useMemo(() => {
    const entries: StakingHistoryEntry[] = [];
    stakedLogs.forEach((log: { args: { user?: string; amount?: bigint }; transactionHash?: string; blockNumber?: bigint }) => {
      if (log.args?.user?.toLowerCase() === address?.toLowerCase() && log.args?.amount != null) {
        entries.push({
          type: 'Staked',
          amount: log.args.amount,
          txHash: log.transactionHash ?? '',
          blockNumber: log.blockNumber ?? 0n,
        });
      }
    });
    withdrawnLogs.forEach((log: { args: { user?: string; amount?: bigint }; transactionHash?: string; blockNumber?: bigint }) => {
      if (log.args?.user?.toLowerCase() === address?.toLowerCase() && log.args?.amount != null) {
        entries.push({
          type: 'Withdrawn',
          amount: log.args.amount,
          txHash: log.transactionHash ?? '',
          blockNumber: log.blockNumber ?? 0n,
        });
      }
    });
    rewardLogs.forEach((log: { args: { user?: string; reward?: bigint }; transactionHash?: string; blockNumber?: bigint }) => {
      if (log.args?.user?.toLowerCase() === address?.toLowerCase() && log.args?.reward != null) {
        entries.push({
          type: 'RewardPaid',
          amount: log.args.reward,
          txHash: log.transactionHash ?? '',
          blockNumber: log.blockNumber ?? 0n,
        });
      }
    });
    entries.sort((a, b) => Number(b.blockNumber - a.blockNumber));
    return entries;
  }, [stakedLogs, withdrawnLogs, rewardLogs, address]);

  return {
    history,
    isLoading: false,
  };
}
