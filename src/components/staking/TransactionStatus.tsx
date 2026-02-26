'use client';

import { useTransactionStatus } from '@/hooks/useTransactionStatus';
import { Badge } from '@/components/ui/Badge';
import { formatTxHash } from '@/lib/format';

interface TransactionStatusProps {
  hash: `0x${string}` | undefined;
  label?: string;
  explorerBaseUrl?: string;
}

export function TransactionStatus({ hash, label = 'Transaction', explorerBaseUrl = 'https://sepolia.etherscan.io/tx' }: TransactionStatusProps) {
  const { phase, isLoading } = useTransactionStatus(hash);

  if (!hash) return null;

  const statusVariant = phase === 'success' ? 'success' : phase === 'reverted' ? 'error' : 'info';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant={statusVariant}>
        {phase === 'confirming' || isLoading ? 'Confirming...' : phase === 'success' ? 'Confirmed' : phase === 'reverted' ? 'Failed' : phase}
      </Badge>
      <a
        href={`${explorerBaseUrl}/${hash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-primary-400 hover:underline"
      >
        {formatTxHash(hash)}
      </a>
    </div>
  );
}
