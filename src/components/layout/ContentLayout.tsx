'use client';

import { ReactNode } from 'react';

interface ContentLayoutProps {
  children: ReactNode;
}

export function ContentLayout({ children }: ContentLayoutProps) {
  return (
    <div className="min-h-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl xl:max-w-7xl">
        <div className="relative overflow-hidden rounded-2.5xl border border-white/[0.06] bg-surface-card/60 shadow-card backdrop-blur-sm xl:rounded-3xl">
          {/* Accent line */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary-500/0 via-primary-500/40 to-primary-500/0 xl:w-1.5" />
          <div className="relative p-6 sm:p-8 lg:p-10">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
