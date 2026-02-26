'use client';

import Link from 'next/link';
import { useAccount } from 'wagmi';
import { useTokenBalance, useStakingBalance, useEarnedReward, useTotalStaked } from '@/hooks';
import { Spinner } from '@/components/ui/Spinner';
import { STAKING_TOKEN_SYMBOL, REWARD_TOKEN_SYMBOL } from '@/lib/constants';

function StatCard({
  label,
  value,
  loading,
  variant = 'default',
}: {
  label: string;
  value: string;
  loading: boolean;
  variant?: 'default' | 'success';
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-surface-elevated/80 p-4 shadow-card transition-colors hover:border-white/[0.08]">
      <p className="text-xs font-medium uppercase tracking-wider text-white/50">{label}</p>
      {loading ? (
        <Spinner size="sm" className="mt-2" />
      ) : (
        <p className={`mt-1 truncate font-mono text-lg font-semibold ${variant === 'success' ? 'text-accent-success' : 'text-white'}`}>
          {value}
        </p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { isConnected } = useAccount();
  const { balance: tokenBalance, isLoading: tokenLoading } = useTokenBalance();
  const { balance: stakedBalance, isLoading: stakedLoading } = useStakingBalance();
  const { earned, isLoading: earnedLoading } = useEarnedReward();
  const { totalStaked, isLoading: totalLoading } = useTotalStaked();

  const isLoading = tokenLoading || stakedLoading || earnedLoading || totalLoading;

  return (
    <>
      {/* Hero */}
      <section className="opacity-0 animate-content-in pt-2 pb-8 sm:pt-4 sm:pb-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
            Dashboard
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-white/70 sm:text-base">
            {isConnected
              ? 'Ringkasan posisi staking dan aksi cepat.'
              : 'Hubungkan wallet untuk melihat balance dan mulai staking.'}
          </p>
          <div className="mt-4 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-500/20 bg-primary-500/10 px-3 py-1 text-xs text-primary-400 sm:text-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-400" />
              Sepolia
            </span>
          </div>
        </div>
      </section>

      {/* Stats row - only when connected */}
      {isConnected && (
        <section className="opacity-0 animate-content-in-delay-1 grid grid-cols-2 gap-3 pb-8 sm:grid-cols-4">
          <StatCard
            label="Wallet"
            value={`${(Number(tokenBalance) / 1e18).toFixed(2)} ${STAKING_TOKEN_SYMBOL}`}
            loading={tokenLoading}
          />
          <StatCard
            label="Staked"
            value={`${(Number(stakedBalance) / 1e18).toFixed(2)} ${STAKING_TOKEN_SYMBOL}`}
            loading={stakedLoading}
          />
          <StatCard
            label="Earned"
            value={`${(Number(earned) / 1e18).toFixed(2)} ${REWARD_TOKEN_SYMBOL}`}
            loading={earnedLoading}
            variant="success"
          />
          <StatCard
            label="Total (protocol)"
            value={`${(Number(totalStaked) / 1e18).toFixed(2)} ${STAKING_TOKEN_SYMBOL}`}
            loading={totalLoading}
          />
        </section>
      )}

      {/* Main actions */}
      <section className="grid gap-6 pb-8 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/staking"
          className="group opacity-0 animate-content-in-delay-1 flex flex-col rounded-2xl border border-primary-500/20 bg-primary-500/5 p-6 shadow-card transition-all hover:border-primary-500/40 hover:bg-primary-500/10 hover:shadow-card-hover"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/20 text-primary-400">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </span>
          <h2 className="mt-4 text-lg font-semibold text-white group-hover:text-primary-400">Staking</h2>
          <p className="mt-1 text-sm text-white/60">
            Stake token, unstake, dan claim reward dalam satu halaman.
          </p>
          <span className="mt-4 text-sm font-medium text-primary-400">Buka Staking →</span>
        </Link>

        <Link
          href="/activity"
          className="group opacity-0 animate-content-in-delay-2 flex flex-col rounded-2xl border border-white/[0.06] bg-surface-elevated/80 p-6 shadow-card transition-all hover:border-primary-500/30 hover:shadow-card-hover"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-white/80">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <h2 className="mt-4 text-lg font-semibold text-white group-hover:text-primary-400">Activity</h2>
          <p className="mt-1 text-sm text-white/60">
            Riwayat event staking, withdraw, dan claim reward.
          </p>
          <span className="mt-4 text-sm font-medium text-primary-400">Lihat Activity →</span>
        </Link>

        <Link
          href="/settings"
          className="group opacity-0 animate-content-in-delay-2 flex flex-col rounded-2xl border border-white/[0.06] bg-surface-elevated/80 p-6 shadow-card transition-all hover:border-white/[0.1] hover:shadow-card-hover sm:col-span-2 lg:col-span-1"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-white/80">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </span>
          <h2 className="mt-4 text-lg font-semibold text-white group-hover:text-white">Settings</h2>
          <p className="mt-1 text-sm text-white/60">
            Jaringan dan informasi aplikasi.
          </p>
          <span className="mt-4 text-sm font-medium text-white/70">Buka Settings →</span>
        </Link>
      </section>

      {/* Get started / CTA when not connected */}
      {!isConnected && (
        <section className="opacity-0 animate-content-in-delay-2 rounded-2xl border border-white/[0.06] bg-surface-elevated/50 p-6 sm:p-8">
          <h2 className="text-base font-semibold text-white">Cara mulai</h2>
          <ol className="mt-4 space-y-3 text-sm text-white/70">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-500/20 text-xs font-semibold text-primary-400">1</span>
              Hubungkan wallet (tombol di atas) — Phantom atau MetaMask.
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-500/20 text-xs font-semibold text-primary-400">2</span>
              Pastikan jaringan Sepolia; tukar jaringan jika perlu.
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-500/20 text-xs font-semibold text-primary-400">3</span>
              Buka <Link href="/staking" className="text-primary-400 hover:underline">Staking</Link> untuk stake token dan claim reward.
            </li>
          </ol>
        </section>
      )}
    </>
  );
}
