'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';

const DURATION_IN_MS = 180;
const DURATION_OUT_MS = 220;

export function PageTransitionOverlay() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle');
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    setPhase('in');
    setVisible(true);

    const tOut = setTimeout(() => {
      setPhase('out');
    }, DURATION_IN_MS);

    const tHide = setTimeout(() => {
      setVisible(false);
      setPhase('idle');
    }, DURATION_IN_MS + DURATION_OUT_MS);

    return () => {
      clearTimeout(tOut);
      clearTimeout(tHide);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[60] pointer-events-none"
      aria-hidden
    >
      <div
        className={`absolute inset-0 bg-surface/90 backdrop-blur-sm ${
          phase === 'in' ? 'animate-overlay-in' : 'animate-overlay-out'
        }`}
      />
      <div
        className={`absolute inset-0 flex items-center justify-center ${
          phase === 'in' ? 'animate-overlay-in' : 'animate-overlay-out'
        }`}
      >
        <span className="h-1.5 w-12 rounded-full bg-primary-500/40" />
      </div>
    </div>
  );
}
