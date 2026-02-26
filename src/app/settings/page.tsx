'use client';

import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { NetworkSwitch } from '@/components/wallet/NetworkSwitch';

export default function SettingsPage() {
  return (
    <>
      <section className="opacity-0 animate-content-in pt-2 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-white/70">Preferences and network.</p>
      </section>

      <section className="space-y-6 pb-8">
        <div className="opacity-0 animate-content-in-delay-1">
          <Card>
            <CardHeader>Network</CardHeader>
            <CardContent>
              <p className="mb-3 text-sm text-white/70">Switch to a supported chain to use the app.</p>
              <NetworkSwitch />
            </CardContent>
          </Card>
        </div>
        <div className="opacity-0 animate-content-in-delay-2">
          <Card>
            <CardHeader>About</CardHeader>
            <CardContent className="space-y-2 text-sm text-white/70">
              <p>Staking dApp — decentralized staking on Ethereum.</p>
              <p>Use at your own risk. Always verify contract addresses before interacting.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
