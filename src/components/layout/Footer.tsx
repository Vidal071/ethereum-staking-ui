'use client';

import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-surface-muted/50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 text-white/50">
            <span className="text-sm">Staking dApp</span>
            <span className="text-white/30">·</span>
            <span className="text-xs text-white/40">
              Decentralized staking on Ethereum. Use at your own risk. Always verify contract addresses.
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/" className="text-white/50 transition-colors hover:text-primary-400">
              Home
            </Link>
            <a
              href="https://ethereum.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/50 transition-colors hover:text-primary-400"
            >
              Ethereum
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
