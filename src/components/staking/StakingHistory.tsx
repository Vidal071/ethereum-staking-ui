'use client';

import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { useAccount } from 'wagmi';
import { useStakingHistory } from '@/hooks';
import { Badge } from '@/components/ui/Badge';
import { formatWeiToDisplay } from '@/lib/format';
import { STAKING_TOKEN_SYMBOL, REWARD_TOKEN_SYMBOL } from '@/lib/constants';
import type { StakingEventType } from '@/hooks/useStakingHistory';

function eventLabel(type: StakingEventType): string {
  switch (type) {
    case 'Staked':
      return 'Staked';
    case 'Withdrawn':
      return 'Withdrawn';
    case 'RewardPaid':
      return 'Reward claimed';
    default:
      return type;
  }
}

function eventVariant(type: StakingEventType): 'success' | 'warning' | 'info' | 'neutral' {
  switch (type) {
    case 'Staked':
      return 'info';
    case 'Withdrawn':
      return 'warning';
    case 'RewardPaid':
      return 'success';
    default:
      return 'neutral';
  }
}

function eventSymbol(type: StakingEventType): string {
  return type === 'RewardPaid' ? REWARD_TOKEN_SYMBOL : STAKING_TOKEN_SYMBOL;
}

export function StakingHistory() {
  const { address } = useAccount();
  const { history, isLoading } = useStakingHistory();

  if (!address) {
    return (
      <Card>
        <CardHeader>Staking history</CardHeader>
        <CardContent>
          <p className="text-sm text-white/60">Connect your wallet to view history.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>Staking history</CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-white/60">Loading...</p>
        ) : history.length === 0 ? (
          <p className="text-sm text-white/60">No staking history yet. Stake to see events here.</p>
        ) : (
          <ul className="space-y-2">
            {history.map((entry, i) => (
              <li
                key={`${entry.txHash}-${i}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5 text-sm"
              >
                <Badge variant={eventVariant(entry.type)}>{eventLabel(entry.type)}</Badge>
                <span className="font-mono text-white">
                  {formatWeiToDisplay(entry.amount)} {eventSymbol(entry.type)}
                </span>
                {entry.txHash && (
                  <a
                    href={`https://sepolia.etherscan.io/tx/${entry.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-400 hover:underline"
                  >
                    View
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
