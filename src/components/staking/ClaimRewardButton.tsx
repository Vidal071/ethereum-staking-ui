'use client';

import { useEffect, useRef } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useClaimReward, useEarnedReward, useChainId } from '@/hooks';
import { useAccount } from 'wagmi';
import { REWARD_TOKEN_SYMBOL } from '@/lib/constants';
import { useToast } from '@/contexts/ToastContext';
import { getExplorerTxUrl } from '@/config/chains';

export function ClaimRewardButton() {
  const { address } = useAccount();
  const chainId = useChainId();
  const { earned } = useEarnedReward();
  const { claimReward, isPending, errorMessage, status, reset, txHash } = useClaimReward();
  const { addToast } = useToast();
  const lastStatusRef = useRef<string | null>(null);
  const hasReward = earned > 0n;

  useEffect(() => {
    if (status === lastStatusRef.current) return;
    lastStatusRef.current = status;
    if (status === 'confirming') {
      addToast({ variant: 'info', title: 'Mengirim claim reward', message: 'Konfirmasi di wallet Anda.' });
    } else if (status === 'success' && txHash) {
      addToast({
        variant: 'success',
        title: 'Reward berhasil di-claim',
        message: 'Token reward masuk ke wallet.',
        txHash,
        explorerUrl: getExplorerTxUrl(chainId ?? 0, txHash),
      });
    } else if (status === 'error' && errorMessage) {
      addToast({ variant: 'error', title: 'Claim gagal', message: errorMessage });
    }
  }, [status, txHash, errorMessage, chainId, addToast]);

  if (!address) {
    return (
      <Card>
        <CardHeader>Claim reward</CardHeader>
        <CardContent>
          <p className="text-sm text-white/60">Connect your wallet to claim rewards.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>Claim reward</CardHeader>
      <CardContent className="space-y-4">
        <details className="rounded-lg border border-white/10 bg-white/5">
          <summary className="cursor-pointer px-3 py-2 text-sm text-white/80">
            Apa itu claim reward? (alur)
          </summary>
          <p className="px-3 pb-3 pt-1 text-xs text-white/60">
            Reward terkumpul otomatis saat Anda staking. Klik &quot;Claim reward&quot; untuk mengirim reward ke wallet (satu transaksi). Setelah sukses, popup konfirmasi muncul.
          </p>
        </details>
        <p className="text-sm text-white/70">
          Available: <span className="font-mono text-accent-success">{(Number(earned) / 1e18).toFixed(4)} {REWARD_TOKEN_SYMBOL}</span>
        </p>
        {errorMessage && (
          <p className="text-sm text-accent-error" role="alert">
            {errorMessage}
          </p>
        )}
        {status === 'success' && (
          <p className="text-sm text-accent-success">
            Reward claimed.
            {txHash && (
              <a
                href={`https://sepolia.etherscan.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 underline"
              >
                View tx
              </a>
            )}
          </p>
        )}
        <Button
          fullWidth
          variant="primary"
          onClick={() => claimReward()}
          isLoading={isPending}
          disabled={!hasReward || isPending}
        >
          {isPending ? 'Claiming...' : 'Claim reward'}
        </Button>
        {status === 'success' && (
          <Button type="button" variant="outline" fullWidth onClick={reset}>
            Done
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
