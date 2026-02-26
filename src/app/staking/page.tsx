'use client';

import Link from 'next/link';
import { BalanceCard } from '@/components/staking/BalanceCard';
import { StakeForm } from '@/components/staking/StakeForm';
import { UnstakeForm } from '@/components/staking/UnstakeForm';
import { ClaimRewardButton } from '@/components/staking/ClaimRewardButton';
import { StakingHistory } from '@/components/staking/StakingHistory';

export default function StakingPage() {
  return (
    <>
      <section className="opacity-0 animate-content-in pt-2 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Staking</h1>
        <p className="mt-1 text-sm text-white/70">
          Stake tokens, unstake, and claim rewards.{' '}
          <Link href="/activity" className="text-primary-400 hover:underline">View activity</Link>
        </p>
      </section>

      <section className="grid gap-8 pb-8 opacity-0 animate-content-in-delay-1 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <BalanceCard />
          <div className="grid gap-6 sm:grid-cols-2">
            <StakeForm />
            <UnstakeForm />
          </div>
          <ClaimRewardButton />
        </div>
        <div className="opacity-0 animate-content-in-delay-2 lg:col-span-5">
          <StakingHistory />
        </div>
      </section>
    </>
  );
}
