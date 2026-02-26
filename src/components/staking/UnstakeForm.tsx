'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useUnstake, useStakingBalance, useChainId } from '@/hooks';
import { useAccount } from 'wagmi';
import { parseDisplayToWei } from '@/lib/format';
import { STAKING_TOKEN_SYMBOL } from '@/lib/constants';
import { useToast } from '@/contexts/ToastContext';
import { getExplorerTxUrl } from '@/config/chains';

export function UnstakeForm() {
  const { address } = useAccount();
  const chainId = useChainId();
  const { balance } = useStakingBalance();
  const { unstake, isPending, errorMessage, status, reset, txHash } = useUnstake();
  const { addToast } = useToast();
  const [amount, setAmount] = useState('');
  const lastStatusRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === lastStatusRef.current) return;
    lastStatusRef.current = status;
    if (status === 'confirming') {
      addToast({ variant: 'info', title: 'Mengirim unstake', message: 'Konfirmasi di wallet Anda.' });
    } else if (status === 'success' && txHash) {
      addToast({
        variant: 'success',
        title: 'Unstake berhasil',
        message: 'Token dikembalikan ke wallet.',
        txHash,
        explorerUrl: getExplorerTxUrl(chainId ?? 0, txHash),
      });
    } else if (status === 'error' && errorMessage) {
      addToast({ variant: 'error', title: 'Unstake gagal', message: errorMessage });
    }
  }, [status, txHash, errorMessage, chainId, addToast]);

  const handleMax = useCallback(() => {
    setAmount((Number(balance) / 1e18).toString());
  }, [balance]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      unstake(amount);
    },
    [unstake, amount]
  );

  const amountWei = parseDisplayToWei(amount);
  const insufficientBalance = amountWei > balance;
  const invalidAmount = amountWei <= 0n;

  if (!address) {
    return (
      <Card>
        <CardHeader>Unstake</CardHeader>
        <CardContent>
          <p className="text-sm text-white/60">Connect your wallet to unstake.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>Unstake {STAKING_TOKEN_SYMBOL}</CardHeader>
      <CardContent>
        <details className="mb-4 rounded-lg border border-white/10 bg-white/5">
          <summary className="cursor-pointer px-3 py-2 text-sm text-white/80">
            Bagaimana cara unstake? (alur)
          </summary>
          <ol className="list-inside list-decimal space-y-1 px-3 pb-3 pt-1 text-xs text-white/60">
            <li>Isi jumlah yang ingin ditarik lalu klik &quot;Unstake&quot;.</li>
            <li>Konfirmasi satu transaksi di wallet (tidak perlu approve lagi).</li>
            <li>Token kembali ke wallet; popup sukses muncul.</li>
          </ol>
        </details>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Amount"
            type="text"
            inputMode="decimal"
            placeholder="0.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            error={
              insufficientBalance
                ? 'Insufficient staked balance'
                : invalidAmount && amount !== ''
                  ? 'Enter a valid amount'
                  : undefined
            }
            hint={`Max: ${(Number(balance) / 1e18).toFixed(4)}`}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleMax}
            className="text-primary-400"
          >
            Max
          </Button>
          {errorMessage && (
            <p className="text-sm text-accent-error" role="alert">
              {errorMessage}
            </p>
          )}
          {status === 'success' && (
            <p className="text-sm text-accent-success">
              Unstaked successfully.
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
            type="submit"
            fullWidth
            variant="secondary"
            isLoading={isPending}
            disabled={invalidAmount || insufficientBalance || isPending}
          >
            {isPending ? 'Unstake...' : 'Unstake'}
          </Button>
          {status === 'success' && (
            <Button type="button" variant="outline" fullWidth onClick={reset}>
              Unstake again
            </Button>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
