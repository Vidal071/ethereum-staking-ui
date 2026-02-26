'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useStake, useTokenBalance, useChainId } from '@/hooks';
import { useAccount } from 'wagmi';
import { parseDisplayToWei } from '@/lib/format';
import { STAKING_TOKEN_SYMBOL } from '@/lib/constants';
import { useToast } from '@/contexts/ToastContext';
import { getExplorerTxUrl } from '@/config/chains';

export function StakeForm() {
  const { address } = useAccount();
  const chainId = useChainId();
  const { balance } = useTokenBalance();
  const { stake, isPending, errorMessage, status, reset, txHash } = useStake();
  const { addToast } = useToast();
  const [amount, setAmount] = useState('');
  const lastStatusRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === lastStatusRef.current) return;
    lastStatusRef.current = status;
    if (status === 'approve') {
      addToast({ variant: 'info', title: 'Meminta approve token', message: 'Konfirmasi di wallet Anda.' });
    } else if (status === 'stake') {
      addToast({ variant: 'info', title: 'Mengirim transaksi stake', message: 'Tunggu konfirmasi di wallet.' });
    } else if (status === 'success' && txHash) {
      addToast({
        variant: 'success',
        title: 'Stake berhasil',
        message: 'Token Anda sudah masuk ke staking.',
        txHash,
        explorerUrl: getExplorerTxUrl(chainId ?? 0, txHash),
      });
    } else if (status === 'error' && errorMessage) {
      addToast({ variant: 'error', title: 'Stake gagal', message: errorMessage });
    }
  }, [status, txHash, errorMessage, chainId, addToast]);

  const handleMax = useCallback(() => {
    setAmount((Number(balance) / 1e18).toString());
  }, [balance]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      stake(amount);
    },
    [stake, amount]
  );

  const amountWei = parseDisplayToWei(amount);
  const insufficientBalance = amountWei > balance;
  const invalidAmount = amountWei <= 0n;

  if (!address) {
    return (
      <Card>
        <CardHeader>Stake</CardHeader>
        <CardContent>
          <p className="text-sm text-white/60">Connect your wallet to stake tokens.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>Stake {STAKING_TOKEN_SYMBOL}</CardHeader>
      <CardContent>
        <details className="mb-4 rounded-lg border border-white/10 bg-white/5">
          <summary className="cursor-pointer px-3 py-2 text-sm text-white/80">
            Bagaimana cara stake? (alur)
          </summary>
          <ol className="list-inside list-decimal space-y-1 px-3 pb-3 pt-1 text-xs text-white/60">
            <li>Isi jumlah token lalu klik &quot;Stake&quot;.</li>
            <li>Wallet meminta <strong>approve</strong> (izin penggunaan token) — klik Confirm.</li>
            <li>Wallet meminta transaksi <strong>stake</strong> — klik Confirm lagi.</li>
            <li>Setelah terkonfirmasi, balance otomatis ter-update; popup sukses muncul.</li>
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
                ? 'Insufficient balance'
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
              Staked successfully.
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
            isLoading={isPending}
            disabled={invalidAmount || insufficientBalance || isPending}
          >
            {isPending ? (status === 'approve' ? 'Approve...' : 'Stake...') : 'Stake'}
          </Button>
          {status === 'success' && (
            <Button type="button" variant="outline" fullWidth onClick={reset}>
              Stake again
            </Button>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
