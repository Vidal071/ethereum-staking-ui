'use client';

import { useEffect, useRef } from 'react';
import { useAccount } from 'wagmi';
import { useChainId } from '@/hooks';
import { NetworkSwitch } from '@/components/wallet/NetworkSwitch';
import { chainIdToName } from '@/config/chains';
import { useToast } from '@/contexts/ToastContext';


export function ConnectionGuard() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const isSupportedChain = chainId && chainIdToName[chainId];
  const { addToast } = useToast();
  const wrongNetworkToastShown = useRef(false);
  const prevSupported = useRef<boolean>(!!isSupportedChain);

  useEffect(() => {
    if (!isConnected || !address) return;
    const supported = !!isSupportedChain;
    if (!isSupportedChain) {
      if (!wrongNetworkToastShown.current) {
        wrongNetworkToastShown.current = true;
        addToast({
          variant: 'warning',
          title: 'Jaringan tidak didukung',
          message: 'Pilih "Switch to …" untuk pindah ke jaringan yang benar.',
        });
      }
    } else {
      wrongNetworkToastShown.current = false;
      if (prevSupported.current === false) {
        addToast({
          variant: 'success',
          title: 'Jaringan sudah sesuai',
          message: `Terhubung ke ${chainIdToName[chainId!] ?? 'jaringan yang didukung'}.`,
        });
      }
    }
    prevSupported.current = supported;
  }, [isConnected, address, isSupportedChain, chainId, addToast]);

  // Belum connect: biarkan Header yang handle (tombol Connect)
  if (!isConnected || !address) {
    return null;
  }

  // Wrong network: tampilkan banner agar user switch chain
  if (!isSupportedChain) {
    return (
      <div className="border-b border-accent-warning/20 bg-accent-warning/5 px-4 py-3 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 sm:justify-between">
          <p className="text-sm font-medium text-accent-warning">
            You are on an unsupported network. Please switch to continue.
          </p>
          <NetworkSwitch />
        </div>
      </div>
    );
  }

  return null;
}
