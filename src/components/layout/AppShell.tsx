'use client';

import { useState } from 'react';
import Link from 'next/link';
import { WalletButton } from '@/components/wallet/WalletButton';
import { NetworkSwitch } from '@/components/wallet/NetworkSwitch';
import { Sidebar } from './Sidebar';
import { MobileDrawer } from './MobileDrawer';
import { ConnectionGuard } from '@/components/feedback/ConnectionGuard';
import { PageTransitionOverlay } from './PageTransitionOverlay';
import { ContentLayout } from './ContentLayout';
import { Footer } from './Footer';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Desktop sidebar - hidden on mobile */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-56 lg:flex-col">
        <Sidebar />
      </div>

      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-white/[0.06] bg-surface/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-xl p-2 text-white/80 hover:bg-white/[0.06] hover:text-white"
            aria-label="Buka menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <Link href="/" className="flex items-center gap-2 text-white hover:text-primary-400">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500/15 text-primary-400">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </span>
            <span className="font-semibold">Staking dApp</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <NetworkSwitch />
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
            <WalletButton />
          </div>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Main content - offset by sidebar width on desktop */}
      <div className="flex flex-1 flex-col lg:pl-56">
        <PageTransitionOverlay />
        <ConnectionGuard />
        <main className="flex flex-1 flex-col">
          <ContentLayout>{children}</ContentLayout>
        </main>
        <Footer />
      </div>
    </div>
  );
}
