'use client';

import Link from 'next/link';
import { StakingHistory } from '@/components/staking/StakingHistory';

export default function ActivityPage() {
  return (
    <>
      <section className="opacity-0 animate-content-in pt-2 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Activity</h1>
        <p className="mt-1 text-sm text-white/70">
          Staking events and transaction history.{' '}
          <Link href="/staking" className="text-primary-400 hover:underline">Stake tokens</Link>
        </p>
      </section>

      <section className="pb-8 opacity-0 animate-content-in-delay-1">
        <StakingHistory />
      </section>
    </>
  );
}
