'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { Button } from '@/components/ui/Button';
import { formatAddress } from '@/lib/format';
import { defaultChainId } from '@/config/chains';
import { useToast } from '@/contexts/ToastContext';

const METAMASK_URL = 'https://metamask.io/download/';

function checkEthereum(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { ethereum?: unknown; phantom?: { ethereum?: unknown } };
  return typeof (w.phantom?.ethereum ?? w.ethereum) !== 'undefined';
}

function getErrorMessage(error: Error | null, connectorName?: string): string | null {
  if (!error?.message) return null;
  const msg = error.message;
  const isPhantom = connectorName === 'Phantom';
  if (msg.includes('Unexpected') || msg.includes('Injected') || msg.includes('No provider')) {
    if (isPhantom) {
      return 'Aktifkan Ethereum di Phantom: Settings → Active Networks → Ethereum, lalu refresh & coba lagi.';
    }
    return 'No wallet detected. Install MetaMask or enable your wallet extension.';
  }
  if (msg.includes('reject') || msg.includes('denied') || msg.includes('cancel')) {
    return 'Koneksi dibatalkan. Klik tombol wallet lagi lalu pilih "Connect" / "Connect wallet" di popup.';
  }
  return msg;
}

export function WalletButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending, error, reset: resetConnect, isSuccess: isConnectSuccess } = useConnect();
  const { disconnect } = useDisconnect();
  const { addToast } = useToast();
  const [hasInjectedProvider, setHasInjectedProvider] = useState<boolean | null>(null);
  const [mounted, setMounted] = useState(false);
  const prevConnected = useRef(false);
  const prevError = useRef<Error | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const recheckProvider = useCallback(() => {
    setHasInjectedProvider(checkEthereum());
    resetConnect();
  }, [resetConnect]);

  useEffect(() => {
    setHasInjectedProvider(checkEthereum());

    const t1 = setTimeout(() => setHasInjectedProvider(checkEthereum()), 800);
    const t2 = setTimeout(() => setHasInjectedProvider(checkEthereum()), 2000);

    const onInjected = () => setHasInjectedProvider(true);
    if (typeof window !== 'undefined') {
      window.addEventListener('ethereum#initialized', onInjected);
      try {
        (window as unknown as { ethereum?: { on?: (e: string, cb: () => void) => void } }).ethereum?.on?.('connect', onInjected);
      } catch {
        // ignore
      }
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (typeof window !== 'undefined') {
        window.removeEventListener('ethereum#initialized', onInjected);
      }
    };
  }, []);

  useEffect(() => {
    if (isConnectSuccess && isConnected && address && !prevConnected.current) {
      prevConnected.current = true;
      addToast({
        variant: 'success',
        title: 'Wallet terhubung',
        message: `Alamat: ${formatAddress(address)}`,
      });
    }
    if (!isConnected) prevConnected.current = false;
  }, [isConnected, isConnectSuccess, address, addToast]);

  useEffect(() => {
    if (error && error !== prevError.current) {
      prevError.current = error;
      const msg = getErrorMessage(error, connectors[0]?.name);
      addToast({
        variant: 'error',
        title: 'Gagal connect wallet',
        message: msg ?? error.message,
      });
    }
    if (!error) prevError.current = null;
  }, [error, connectors, addToast]);

  const handleDisconnect = useCallback(() => {
    disconnect();
    addToast({
      variant: 'info',
      title: 'Wallet putus',
      message: 'Anda bisa connect lagi kapan saja.',
    });
  }, [disconnect, addToast]);

  const copyAddress = useCallback(() => {
    if (!address) return;
    void navigator.clipboard.writeText(address);
    addToast({
      variant: 'success',
      title: 'Address disalin',
      message: 'Alamat wallet sudah disalin ke clipboard.',
      duration: 2500,
    });
  }, [address, addToast]);

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={copyAddress}
          className="hidden text-sm text-white/70 underline-offset-2 hover:underline sm:inline"
          title="Salin alamat"
        >
          {formatAddress(address)}
        </button>
        <Button variant="outline" size="sm" onClick={handleDisconnect}>
          Disconnect
        </Button>
      </div>
    );
  }

  const failedConnectorName = error ? connectors[0]?.name : undefined;
  const displayError = getErrorMessage(error, failedConnectorName);
  const readyConnectors = hasInjectedProvider === false
    ? connectors.filter((c) => c.id !== 'injected')
    : connectors;

  if (readyConnectors.length === 0 && hasInjectedProvider !== null) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="max-w-[220px] text-xs text-white/80">
          {displayError ?? 'No wallet detected.'}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={recheckProvider}
        >
          I have a wallet – Try again
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => window.open(METAMASK_URL, '_blank')}
        >
          Install MetaMask
        </Button>
      </div>
    );
  }

  if (connectors.length === 0) {
    return <span className="text-sm text-white/60">Loading wallets…</span>;
  }

  const handleConnect = (connector: (typeof connectors)[0]) => {
    resetConnect();
    connect({ connector, chainId: defaultChainId });
  };

  const list = hasInjectedProvider === null ? connectors : readyConnectors;
  const seenNames = new Set<string>();
  const uniqueConnectors = list.filter((c) => {
    const name = c.name ?? c.id;
    if (seenNames.has(name)) return false;
    seenNames.add(name);
    return true;
  });

  const hasPhantom = uniqueConnectors.some((c) => c.name === 'Phantom');

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        {displayError && (
          <span className="max-w-[220px] text-xs text-accent-error" title={error?.message}>
            {displayError}
          </span>
        )}
        {uniqueConnectors.map((connector) => (
          <Button
            key={connector.uid}
            variant="primary"
            size="sm"
            isLoading={isPending}
            onClick={() => handleConnect(connector)}
          >
            {mounted ? (connector.name === 'MetaMask' ? 'MetaMask' : connector.name) : 'Connect Wallet'}
          </Button>
        ))}
      </div>
      {mounted && hasPhantom && (
        <span className="max-w-[280px] text-[10px] text-white/50">
          Popup hitam? Set Phantom sebagai default: Settings → Preferences → Default App Wallet. Lalu klik ikon Phantom di toolbar untuk approve.
        </span>
      )}
    </div>
  );
}
