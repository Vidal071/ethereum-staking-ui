'use client';

import Link from 'next/link';
import { WalletButton } from '@/components/wallet/WalletButton';
import { NetworkSwitch } from '@/components/wallet/NetworkSwitch';

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-surface/80 backdrop-blur-xl supports-[backdrop-filter]:bg-surface/70">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 py-3 text-white transition-colors hover:text-primary-400"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500/15 text-primary-400 ring-1 ring-primary-500/20 transition-colors group-hover:bg-primary-500/20 group-hover:ring-primary-500/30">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </span>
          <span className="text-lg font-semibold tracking-tight">Staking dApp</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <NetworkSwitch />
          <div className="flex items-center rounded-xl border border-white/[0.06] bg-white/[0.03] px-2 py-1.5 sm:px-3 sm:py-2">
            <WalletButton />
          </div>
        </div>
      </div>
    </header>
  );
}
