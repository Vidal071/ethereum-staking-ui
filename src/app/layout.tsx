import type { Metadata } from 'next';
import Script from 'next/script';
import { WagmiProvider } from '@/lib/wagmi-config';
import { ToastProvider } from '@/contexts/ToastContext';
import { Toaster } from '@/components/ui/Toaster';
import { AppShell } from '@/components/layout/AppShell';
import { ConnectionGuard } from '@/components/feedback/ConnectionGuard';
import { WalletConnectErrorHandler } from '@/components/feedback/WalletConnectErrorHandler';
import { WalletConnectErrorBoundary } from '@/components/feedback/WalletConnectErrorBoundary';
import './globals.css';

const WC_ERROR_SCRIPT = `
(function() {
  var msg = 'Connection interrupted while trying to subscribe';
  function isWcErr(m) { return m && m.indexOf('Connection interrupted') !== -1; }
  window.addEventListener('error', function(e) {
    if (isWcErr(e.message)) { e.preventDefault(); e.stopPropagation(); return true; }
  }, true);
  window.addEventListener('unhandledrejection', function(e) {
    var m = (e.reason && e.reason.message) || String(e.reason || '');
    if (isWcErr(m)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
})();
`;

export const metadata: Metadata = {
  title: 'ethereum-staking-ui | Staking dApp on Ethereum',
  description: 'Stake tokens and earn rewards on Ethereum. Connect wallet, stake, unstake, claim.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-surface font-sans text-white antialiased">
        <Script id="wc-err-suppress" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: WC_ERROR_SCRIPT }} />
        <WagmiProvider>
          <ToastProvider>
            <WalletConnectErrorBoundary>
              <WalletConnectErrorHandler />
              <Toaster />
              <AppShell>{children}</AppShell>
            </WalletConnectErrorBoundary>
          </ToastProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
