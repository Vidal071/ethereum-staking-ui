'use client';

import { createConfig, http, WagmiProvider as WagmiProviderBase } from 'wagmi';
import { mainnet, sepolia } from 'wagmi/chains';
import { injected, walletConnect } from 'wagmi/connectors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';

// WalletConnect hanya diaktifkan jika project ID asli di-set (bukan placeholder).
// Tanpa ini, koneksi relay akan error "Connection interrupted while trying to subscribe".
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? '';
const useWalletConnect =
  process.env.NEXT_PUBLIC_DISABLE_WALLETCONNECT !== 'true' &&
  projectId.length > 0 &&
  projectId !== 'demo-project-id';

// Pakai window.ethereum dulu agar Phantom buka popup extension (bukan jendela hitam).
// Phantom set window.ethereum saat jadi default EVM; window.phantom.ethereum bisa buka blank window.
function getInjectedTarget() {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as { ethereum?: unknown; phantom?: { ethereum?: unknown } };
  const provider = w.ethereum ?? w.phantom?.ethereum;
  if (!provider) return undefined;
  const isPhantom = typeof w.phantom?.ethereum !== 'undefined';
  return {
    id: isPhantom ? 'phantom' : 'injected',
    name: isPhantom ? 'Phantom' : 'Browser Wallet',
    provider: provider as import('viem').EIP1193Provider,
  };
}

const config = createConfig({
  chains: [mainnet, sepolia],
  connectors: [
    injected({
      target: getInjectedTarget,
      unstable_shimAsyncInject: true,
    }),
    ...(useWalletConnect ? [walletConnect({ projectId })] : []),
  ],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
  ssr: true,
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      gcTime: 60_000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

export function WagmiProvider({ children }: { children: ReactNode }) {
  return (
    <WagmiProviderBase config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProviderBase>
  );
}

export { config };
