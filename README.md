# ethereum-staking-ui

Decentralized Staking dApp berbasis **Ethereum**, dibangun dengan **Next.js 14**, **TypeScript**, **Tailwind CSS**, **wagmi**, dan **viem**.

## Fitur

- Connect wallet (MetaMask & WalletConnect)
- Tampilan balance token & staked
- Stake token (approve + stake)
- Unstake token
- Claim reward
- Staking history (placeholder; siap integrasi indexer)
- Status transaksi (pending → confirming → success/failed)
- Network switch (wrong network handling)
- Error handling (insufficient balance, wrong network, rejected tx)
- Loading state & optimistic-style update setelah confirm

## Setup

```bash
npm install
cp .env.example .env.local
# Isi NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID dari https://cloud.walletconnect.com
```

Edit `src/config/contracts.ts` (atau gunakan env) untuk alamat **Staking contract** dan **Staking token** per chain.

## Menjalankan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```

## Dokumentasi Teknis

Dokumentasi arsitektur lengkap ada di **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**:

1. UI Layout & Design system  
2. System architecture (frontend, wallet, contract layer, state, events)  
3. User flow (connect, stake, claim, error)  
4. State management strategy  
5. Smart contract interaction (read/write, gas, lifecycle, events)  
6. Algoritma (reward, UI update, optimistic, retry, async confirmation)  
7. Edge case handling  
8. Security consideration  
9. Performance optimization  
10. Upgrade strategy (multi-chain, The Graph, analytics, modular contract)

Juga termasuk: folder structure, contoh component/hook, transaction lifecycle (tekstual), dan data flow dari user action sampai blockchain confirmation.

## Tech stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **wagmi** (wallet & contract hooks)
- **viem** (ABI, encoding, RPC)
- **TanStack Query** (cache, dipakai wagmi)

## Kontrak

ABI dan interface ada di `src/contracts/abis/`. Deploy kontrak staking yang mengimplementasikan:

- `balanceOf(address)`, `earned(address)`, `totalStaked()`
- `stake(uint256)`, `withdraw(uint256)`, `getReward()`
- Events: `Staked`, `Withdrawn`, `RewardPaid`

Sesuaikan ABI jika kontrak Anda berbeda.
