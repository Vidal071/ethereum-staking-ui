'use client';

import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { useTokenBalance, useStakingBalance, useEarnedReward, useTotalStaked } from '@/hooks';
import { Spinner } from '@/components/ui/Spinner';
import { STAKING_TOKEN_SYMBOL, REWARD_TOKEN_SYMBOL } from '@/lib/constants';

export function BalanceCard() {
  const { balance: tokenBalance, isLoading: tokenLoading } = useTokenBalance();
  const { balance: stakedBalance, isLoading: stakedLoading } = useStakingBalance();
  const { earned, isLoading: earnedLoading } = useEarnedReward();
  const { totalStaked, isLoading: totalLoading } = useTotalStaked();

  const balanceRows: { label: string; value: React.ReactNode; loading: boolean; tip: string }[] = [
    {
      label: 'Wallet balance',
      value: `${(Number(tokenBalance) / 1e18).toFixed(4)} ${STAKING_TOKEN_SYMBOL}`,
      loading: tokenLoading,
      tip: 'Token yang masih ada di wallet Anda; bisa di-stake atau transfer.',
    },
    {
      label: 'Staked balance',
      value: `${(Number(stakedBalance) / 1e18).toFixed(4)} ${STAKING_TOKEN_SYMBOL}`,
      loading: stakedLoading,
      tip: 'Token yang sudah Anda setorkan ke kontrak staking; mendatangkan reward.',
    },
    {
      label: 'Earned reward',
      value: `${(Number(earned) / 1e18).toFixed(4)} ${REWARD_TOKEN_SYMBOL}`,
      loading: earnedLoading,
      tip: 'Reward yang sudah terkumpul dan bisa di-claim ke wallet.',
    },
    {
      label: 'Total staked (protocol)',
      value: `${(Number(totalStaked) / 1e18).toFixed(4)} ${STAKING_TOKEN_SYMBOL}`,
      loading: totalLoading,
      tip: 'Total semua token yang di-stake oleh seluruh pengguna (informatif).',
    },
  ];

  return (
    <Card>
      <CardHeader>Balances</CardHeader>
      <CardContent className="space-y-4">
        {balanceRows.slice(0, 3).map((row) => (
          <div key={row.label} className="flex justify-between text-sm">
            <span className="text-white/60" title={row.tip}>
              {row.label}
              <span className="ml-1 cursor-help text-white/40" title={row.tip}>ⓘ</span>
            </span>
            {row.loading ? (
              <Spinner size="sm" />
            ) : (
              <span className={`font-mono ${row.label === 'Earned reward' ? 'text-accent-success' : 'text-white'}`}>
                {row.value}
              </span>
            )}
          </div>
        ))}
        <div className="border-t border-white/10 pt-3">
          <div className="flex justify-between text-sm">
            <span className="text-white/60" title={balanceRows[3].tip}>
              {balanceRows[3].label}
              <span className="ml-1 cursor-help text-white/40" title={balanceRows[3].tip}>ⓘ</span>
            </span>
            {balanceRows[3].loading ? (
              <Spinner size="sm" />
            ) : (
              <span className="font-mono text-white">
                {balanceRows[3].value}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
