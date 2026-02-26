'use client';

import { useAccount, useSwitchChain } from 'wagmi';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { supportedChains, chainIdToName } from '@/config/chains';
import { useToast } from '@/contexts/ToastContext';

export function NetworkSwitch() {
  const { chain } = useAccount();
  const { switchChain, isPending } = useSwitchChain();
  const { addToast } = useToast();
  const currentChainId = chain?.id;
  const isSupported = currentChainId && chainIdToName[currentChainId];

  if (!currentChainId) return null;

  const handleSwitch = (targetChainId: number) => {
    addToast({
      variant: 'info',
      title: 'Meminta ganti jaringan',
      message: 'Konfirmasi di wallet Anda.',
    });
    switchChain({ chainId: targetChainId });
  };

  if (!isSupported) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="error">Wrong network</Badge>
        {supportedChains.map((c) => (
          <Button
            key={c.id}
            variant="outline"
            size="sm"
            isLoading={isPending}
            onClick={() => handleSwitch(c.id)}
          >
            Switch to {chainIdToName[c.id]}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <Badge variant="neutral">{chainIdToName[currentChainId] ?? `Chain ${currentChainId}`}</Badge>
  );
}
