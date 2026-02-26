# Staking dApp — Technical Architecture & Documentation

Dokumentasi teknis untuk **Decentralized Staking dApp** berbasis Next.js, TypeScript, Tailwind CSS, wagmi, dan viem. Dokumen ini menjelaskan struktur UI, arsitektur sistem, alur pengguna, state management, interaksi smart contract, algoritma, edge cases, keamanan, performa, dan strategi upgrade.

---

## 1. UI Layout & Design System

### 1.1 Design System

- **Warna**: 
  - `primary` (50–900): aksi utama, link, fokus.
  - `surface` (DEFAULT, card, elevated): background layer (dark theme).
  - `accent` (success, warning, error, info): status dan feedback.
- **Tipografi**: `font-sans` (system + Geist), `font-mono` untuk angka dan alamat.
- **Spacing**: skala Tailwind (4, 6, 8, …); komponen pakai `p-6`, `gap-4`, `space-y-4`.
- **Border radius**: `rounded-xl` / `rounded-2xl` untuk card dan input.
- **State visual**: loading (spinner), disabled (opacity 50%), error (border + teks merah).

### 1.2 Component Hierarchy

```
App (layout)
├── WagmiProvider
│   └── QueryClientProvider
│       └── Header (WalletButton, NetworkSwitch)
│       └── Main (page content)
│       │   ├── BalanceCard (token, staked, earned, totalStaked)
│       │   ├── StakeForm
│       │   ├── UnstakeForm
│       │   ├── ClaimRewardButton
│       │   └── StakingHistory
│       └── Footer
```

- **Layout**: `Header` (sticky) + `Main` (flex-1) + `Footer`.
- **Page**: grid 2 kolom (lg); kiri: BalanceCard + form Stake/Unstake + Claim; kanan: StakingHistory.

### 1.3 Folder Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout, WagmiProvider, Header/Footer
│   ├── page.tsx            # Home: balance, stake, unstake, claim, history
│   └── globals.css
├── components/
│   ├── ui/                  # Design system primitives
│   │   ├── Button.tsx
│   │   ├── Card.tsx (CardHeader, CardContent)
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   └── Spinner.tsx
│   ├── wallet/
│   │   ├── WalletButton.tsx   # Connect (MetaMask/WalletConnect) / Disconnect
│   │   └── NetworkSwitch.tsx  # Current chain badge / Wrong network + switch
│   ├── staking/
│   │   ├── BalanceCard.tsx
│   │   ├── StakeForm.tsx
│   │   ├── UnstakeForm.tsx
│   │   ├── ClaimRewardButton.tsx
│   │   ├── TransactionStatus.tsx
│   │   └── StakingHistory.tsx
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   └── feedback/
│       └── ConnectionGuard.tsx
├── config/
│   ├── chains.ts             # supportedChains, chainIdToName, defaultChainId
│   └── contracts.ts           # Staking + Token addresses per chain
├── contracts/
│   └── abis/
│       ├── staking.ts         # balanceOf, earned, totalStaked, stake, withdraw, getReward, events
│       └── erc20.ts           # balanceOf, allowance, approve, decimals, symbol
├── hooks/
│   ├── useChainId.ts
│   ├── useTokenBalance.ts
│   ├── useStakingBalance.ts
│   ├── useEarnedReward.ts
│   ├── useTotalStaked.ts
│   ├── useStake.ts
│   ├── useUnstake.ts
│   ├── useClaimReward.ts
│   ├── useStakingHistory.ts
│   ├── useTransactionStatus.ts
│   └── index.ts
└── lib/
    ├── wagmi-config.tsx      # createConfig, WagmiProvider, QueryClient
    ├── format.ts             # formatWeiToDisplay, parseDisplayToWei, formatAddress, formatTxHash
    └── constants.ts          # decimals, symbols, refetch/retry constants
```

### 1.4 Reusable Components

- **Button**: variant (primary, secondary, outline, ghost, danger), size (sm, md, lg), `isLoading`, `leftIcon`/`rightIcon`, `fullWidth`.
- **Card**: container dengan `variant` (default / elevated), border dan padding konsisten.
- **Input**: `label`, `error`, `hint`; styling konsisten dan a11y.
- **Badge**: status (success, warning, error, info, neutral).
- **Spinner**: size sm/md/lg untuk loading state.

### 1.5 Clean UI Layout Description

- Satu halaman utama: judul “Stake & Earn”, deskripsi singkat.
- Bagian kiri: kartu balance (wallet, staked, earned, total protocol); di bawahnya form Stake dan Unstake (grid 2 kolom di sm+); lalu tombol Claim reward.
- Bagian kanan: kartu Staking history (list event Staked/Withdrawn/RewardPaid dengan link explorer).
- Header: logo/title, network badge atau “Wrong network” + switch, tombol Connect/Disconnect + truncated address.
- Semua aksi (Stake, Unstake, Claim) menampilkan error inline dan success + link tx; tombol disabled saat `isPending` atau validasi gagal.

---

## 2. System Architecture

### 2.1 Frontend Layer

- **Next.js App Router**: `app/layout.tsx` (providers + layout), `app/page.tsx` (client component untuk staking).
- **React**: komponen fungsional; state lokal di form (amount); state transaksi dan contract di custom hooks (wagmi + React Query).

### 2.2 Wallet Layer

- **wagmi**: `createConfig` dengan chains (mainnet, sepolia), connectors (injected MetaMask, WalletConnect), transports (http).
- **WagmiProvider** membungkus app; **QueryClientProvider** untuk cache React Query (digunakan wagmi di bawah hood untuk read contract).
- **useAccount**: address, chain, isConnected.
- **useConnect**: connect({ connector }), isPending; **useDisconnect**: disconnect().
- **useSwitchChain**: switchChain({ chainId }) untuk wrong network.

### 2.3 Contract Interaction Layer

- **Read**: `useReadContract` (wagmi) dengan `address`, `abi`, `functionName`, `args`; enabled bila address/chain siap. Data di-cache oleh React Query (staleTime, gcTime di wagmi-config).
- **Write**: `useWriteContract` + `writeContractAsync`; hash dikirim ke `useWaitForTransactionReceipt` untuk status confirming → success/reverted.
- **Config**: `getStakingContractAddress(chainId)`, `getStakingTokenAddress(chainId)` dari `config/contracts.ts`; ABI dari `contracts/abis/`.

### 2.4 State Management Flow

- **Global (wagmi)**: account (address, chain), connection status; tidak perlu Context tambahan untuk wallet.
- **Contract read state**: di React Query (wagmi); key dari address + chainId + contract + function + args. Invalidation setelah write: `queryClient.invalidateQueries({ queryKey: ['readContract'] })` setelah tx confirmed.
- **Transaction pending state**: di hook (useStake, useUnstake, useClaimReward): status (idle → approve/stake/confirming → success/error), `isPending`, `txHash`.
- **Success/failure**: status `success` atau `error` + `errorMessage`; UI menampilkan pesan dan link explorer; reset lewat tombol “Stake again” / “Unstake again” / “Done”.

### 2.5 Event Listener Logic

- **On-chain events**: Staked, Withdrawn, RewardPaid. Untuk production, history sebaiknya dari indexer (The Graph) atau backend; di codebase saat ini `useStakingHistory` bisa diisi dengan `getLogs` (viem) atau API indexer.
- **UI update setelah write**: tidak bergantung pada subscription event real-time; mengandalkan invalidation query setelah receipt confirmed, sehingga `useReadContract` refetch balance/earned/totalStaked.

### 2.6 Data Flow Explanation

1. User connect wallet → wagmi set account/chain → komponen baca `useAccount()`, `useChainId()`.
2. User buka halaman → useTokenBalance, useStakingBalance, useEarnedReward, useTotalStaked dipanggil → useReadContract (wagmi) baca chain + address → RPC read → data di-cache, UI re-render.
3. User input amount dan klik Stake → useStake: validasi (balance, amount) → approve ERC20 → wait optional → stake() → wait receipt → on success: invalidateQueries + set status success; UI update balance setelah refetch.
4. Claim/Unstake: alur serupa (write → wait receipt → invalidate → status success/error).

---

## 3. User Flow (Step-by-Step)

### 3.1 Connect Wallet Flow

1. User buka dApp → Header menampilkan tombol “MetaMask” / “WalletConnect”.
2. Klik connector → wagmi memanggil connector (injected atau WalletConnect modal).
3. User approve di wallet → wallet mengembalikan account + chain → wagmi update `useAccount()`.
4. UI: tombol berubah jadi address (truncated) + “Disconnect”; NetworkSwitch menampilkan nama chain atau “Wrong network”.
5. Jika wrong network: NetworkSwitch menampilkan “Switch to Sepolia” (atau chain lain); user switch chain di wallet → chain id ter-update.

### 3.2 Stake Flow

1. User pastikan network benar dan wallet connected.
2. Input amount di StakeForm; optional klik “Max” (isi balance wallet).
3. Validasi: amount > 0, amount ≤ wallet balance; jika tidak, tombol Stake disabled dan error ditampilkan.
4. Klik Stake → useStake: set status “approve” → writeContractAsync(approve) → user confirm di wallet.
5. Setelah approve sukses → writeContractAsync(stake, amount) → user confirm lagi → status “confirming”.
6. useWaitForTransactionReceipt dapat receipt → status “success” → useEffect invalidateQueries + set status success; UI tampil “Staked successfully” + link tx; BalanceCard refetch menampilkan staked balance baru.
7. Jika user reject atau tx revert: status “error”, errorMessage ditampilkan; tombol tetap enabled untuk retry.

### 3.3 Claim Reward Flow

1. User pastikan ada earned reward (earned > 0).
2. Klik “Claim reward” → useClaimReward: writeContractAsync(getReward) → user confirm.
3. Wait receipt → success → invalidateQueries; earned jadi 0, UI update.
4. Error path: reject/revert → errorMessage ditampilkan.

### 3.4 Error Case Flow

- **Insufficient balance**: validasi di form (amountWei > balance); tombol disabled, pesan “Insufficient balance”.
- **Wrong network**: NetworkSwitch tampil “Wrong network” + tombol switch; form bisa tampil pesan “Connect wallet” atau tetap tampil dengan disabled sampai network benar (tergantung UX).
- **Rejected transaction**: catch di writeContractAsync; error message berisi “User rejected” → tampil “Transaction rejected”.
- **Contract revert**: useWaitForTransactionReceipt dapat receipt status ‘reverted’ atau throw; status error, pesan dari RPC/viem.
- **RPC failure**: useReadContract/useWriteContract akan retry (React Query); user bisa lihat error dari wagmi/viem di UI jika di-expose.

---

## 4. State Management Strategy

- **Global state**: Hanya wagmi (account, chain); tidak ada global store tambahan untuk staking.
- **Contract read state**: Disimpan di React Query (wagmi internal); key berdasarkan config read contract; re-render saat data berubah setelah refetch.
- **Transaction pending state**: Lokal di useStake/useUnstake/useClaimReward (useState: status, errorMessage); isPending dari useWriteContract + useWaitForTransactionReceipt; mencegah double submit dengan disabled button saat isPending.
- **Success/failure state**: status dan errorMessage di hook; UI conditional render (success message + reset button, error message).
- **Re-render control**: Hanya komponen yang memakai hook yang re-render saat query invalidation atau state hook berubah; balance/earned di-cache sampai invalidate setelah write.

---

## 5. Smart Contract Interaction Logic

### 5.1 Read Function Flow

1. Hook (e.g. useTokenBalance) memanggil useReadContract dengan address, abi, functionName, args (e.g. [userAddress]).
2. wagmi menentukan chain dari config/account; request dikirim ke transport (http RPC).
3. Hasil di-cache oleh React Query; query key mencakup chainId, address, contract, function, args.
4. enabled: false jika address/contract belum siap → tidak ada request.

### 5.2 Write Function Flow

1. User trigger aksi → hook memanggil writeContractAsync({ address, abi, functionName, args }).
2. wagmi/viem membangun tx, connector (MetaMask/WalletConnect) meminta sign.
3. Setelah user sign, tx dikirim ke network; hook menyimpan hash (writeContract.data).
4. useWaitForTransactionReceipt({ hash }) polling receipt; saat receipt ada: status success/reverted.
5. Hook (useEffect) pada receipt success: invalidateQueries, set status success.

### 5.3 Gas Estimation

- viem/wagmi secara default mengestimasi gas saat send transaction; wallet (MetaMask) juga menampilkan estimasi. Untuk custom gas bisa pass `gas`/`maxFeePerGas` di writeContractAsync (tidak dilakukan di contoh agar sederhana).

### 5.4 Transaction Lifecycle (Textual)

- **Idle**: Tidak ada tx; form siap.
- **Pending (signing)**: writeContractAsync menunggu wallet; isPending true.
- **Submitted**: Hash tersedia; useWaitForTransactionReceipt mulai polling.
- **Confirming**: Receipt belum ada; UI “Confirming...” atau spinner.
- **Confirmed**: Receipt.status === 'success' → success; invalidation + refetch read state.
- **Reverted**: Receipt.status === 'reverted' atau error → tampilkan error, reset bisa lewat tombol.

### 5.5 Handling Contract Events

- Untuk tampilan real-time, bisa pakai contract event subscription (viem watchContractEvent) dan update lokal atau trigger refetch; production lebih umum pakai indexer (The Graph) dan query API. Saat ini UI mengandalkan refetch setelah write.

---

## 6. Algorithmic Explanation

### 6.1 How Staking Reward is Calculated

- Perhitungan reward ada di smart contract (biasanya reward rate * time * balance, atau formula lain). Frontend hanya membaca `earned(address)`; tidak menghitung reward di client. UI menampilkan `earned` yang sudah diformat (decimals).

### 6.2 How UI Updates After Event Emission

- Setelah tx confirmed, hook memanggil `queryClient.invalidateQueries({ queryKey: ['readContract'] })` sehingga semua useReadContract yang relevan refetch. Data balance/earned/totalStaked ter-update; React re-render komponen yang memakai hook tersebut.

### 6.3 How Optimistic UI Works

- Pola yang bisa dipakai: sebelum receipt, tampilkan “estimated” balance (e.g. staked + amount) di UI; setelah receipt, ganti dengan data refetch. Di codebase saat ini tidak ada optimistic update eksplisit; UI menunggu refetch setelah success untuk menghindari inkonsistensi.

### 6.4 How Retry Logic Works

- React Query (di wagmi) retry on failure (defaultOptions.queries.retry: 2); read contract yang gagal (RPC error) akan di-retry. Write tidak di-retry otomatis; user harus klik lagi.

### 6.5 Handling Async Blockchain Confirmation

- useWaitForTransactionReceipt melakukan polling sampai receipt tersedia atau timeout. Hook menunggu receipt lalu jalankan useEffect (invalidate + set success); loading state (isPending/isConfirming) mencegah double submit dan memberi feedback “Confirming...”.

---

## 7. Edge Case Handling

- **Wallet disconnect**: useAccount().address jadi undefined; komponen yang guard `if (!address)` menampilkan “Connect wallet”; balance/earned query disabled (enabled: !!address).
- **Network mismatch**: NetworkSwitch deteksi chain id tidak di supportedChains; tampil “Wrong network” + tombol switch; form tetap bisa disabled atau tampil pesan.
- **Contract revert**: Ditangkap di useWaitForTransactionReceipt (status reverted) atau exception dari write; status error, errorMessage ditampilkan.
- **RPC failure**: Read: retry oleh React Query; bisa tampilkan error state dari useReadContract.isError. Write: gagal sebelum broadcast; error dari writeContractAsync ditampilkan.
- **Double submit prevention**: Tombol submit disabled saat isPending (writeContract.isPending || isConfirming); state status tidak reset sampai user klik “Stake again” / “Unstake again”.

---

## 8. Security Considerations

- **Frontend validation**: Validasi amount > 0, amount ≤ balance sebelum panggil contract; mencegah tx yang pasti gagal dan menghemat gas konseptual; contract tetap harus validasi.
- **Duplicate transaction**: Hanya satu tx per aksi karena button disabled saat isPending; tidak ada queue multiple stake dalam satu flow.
- **Safe number handling**: Amount di input string; konversi ke wei pakai parseDisplayToWei (string manipulation + BigInt); tampilan pakai formatWeiToDisplay untuk hindari precision loss; tidak pakai Number untuk nilai wei besar.
- **Race condition**: Invalidation setelah receipt; refetch async. Tidak ada shared mutable state yang di-update bersamaan; state transaksi per hook instance.

---

## 9. Performance Optimization

- **Memoization**: Komponen bisa dibungkus React.memo jika diperlukan; callback di form pakai useCallback di hook (stake, unstake, claimReward, reset).
- **Caching contract reads**: React Query (wagmi) cache read; staleTime 10_000 ms, gcTime 60_000 ms mengurangi refetch tidak perlu.
- **Minimizing re-render**: Hanya komponen yang subscribe ke hook/query yang re-render; balance/earned terpusat di BalanceCard dan form.
- **Batched contract reads**: Beberapa useReadContract bisa digabung dengan multicall (viem readContract multicall) jika ingin satu RPC round-trip; saat ini per-call terpisah tetap acceptable untuk 4–5 read.

---

## 10. Upgrade Strategy

- **Multi-chain**: Tambah chain di wagmi config dan di config/chains.ts; tambah entry di config/contracts.ts per chainId; NetworkSwitch dan useChainId sudah chain-agnostic.
- **Indexing (The Graph)**: Subgraph index events Staked/Withdrawn/RewardPaid; frontend panggil subgraph API atau use GraphQL client; useStakingHistory ganti dari getLogs ke query subgraph (pagination, filter by user).
- **Analytics**: Tambah event tracking (e.g. segment, mixpanel) pada connect, stake, unstake, claim; log tx hash dan amount (privacy policy permitting).
- **Modularizing contract layer**: Pisah ABI dan address ke package atau repo terpisah; frontend import dari @project/contracts; versioning ABI per deployment.

---

## Folder Structure (Complete)

```
Web3UI/
├── docs/
│   └── ARCHITECTURE.md
├── public/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Badge.tsx
│   │   │   └── Spinner.tsx
│   │   ├── wallet/
│   │   │   ├── WalletButton.tsx
│   │   │   └── NetworkSwitch.tsx
│   │   ├── staking/
│   │   │   ├── BalanceCard.tsx
│   │   │   ├── StakeForm.tsx
│   │   │   ├── UnstakeForm.tsx
│   │   │   ├── ClaimRewardButton.tsx
│   │   │   ├── TransactionStatus.tsx
│   │   │   └── StakingHistory.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Footer.tsx
│   │   └── feedback/
│   │       └── ConnectionGuard.tsx
│   ├── config/
│   │   ├── chains.ts
│   │   └── contracts.ts
│   ├── contracts/
│   │   └── abis/
│   │       ├── staking.ts
│   │       └── erc20.ts
│   ├── hooks/
│   │   ├── useChainId.ts
│   │   ├── useTokenBalance.ts
│   │   ├── useStakingBalance.ts
│   │   ├── useEarnedReward.ts
│   │   ├── useTotalStaked.ts
│   │   ├── useStake.ts
│   │   ├── useUnstake.ts
│   │   ├── useClaimReward.ts
│   │   ├── useStakingHistory.ts
│   │   ├── useTransactionStatus.ts
│   │   └── index.ts
│   └── lib/
│       ├── wagmi-config.tsx
│       ├── format.ts
│       └── constants.ts
├── .env.example
├── .eslintrc.json
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── next-env.d.ts
```

---

## Contoh Component Code

### Button (design system)

```tsx
// src/components/ui/Button.tsx (excerpt)
<button
  disabled={disabled || isLoading}
  className={[
    'inline-flex items-center justify-center gap-2 font-medium transition-colors',
    variantStyles[variant],
    sizeStyles[size],
    fullWidth ? 'w-full' : '',
  ].join(' ')}
  {...props}
>
  {isLoading ? <span className="h-4 w-4 animate-spin ..." /> : leftIcon}
  {children}
  {!isLoading && rightIcon}
</button>
```

### StakeForm (usage of useStake)

- State lokal: `amount` (string).
- useStake(): stake(amount), isPending, errorMessage, status, reset, txHash.
- Validasi: parseDisplayToWei(amount) vs balance; invalidAmount, insufficientBalance.
- Submit: e.preventDefault(); stake(amount); tombol disabled jika invalidAmount || insufficientBalance || isPending.
- Success: tampilkan pesan + link tx; tombol “Stake again” panggil reset().

---

## Custom Hook Example: useStake

- **Input**: User memanggil stake(amountDisplay: string).
- **Langkah**:  
  1. Validasi address & amount.  
  2. setStatus('approve'); writeApprove.writeContractAsync(approve).  
  3. On reject: setStatus('error'), setErrorMessage.  
  4. writeStake.writeContractAsync(stake, amount); setStatus('confirming').  
  5. useWaitForTransactionReceipt({ hash: writeStake.data }); useEffect on isStakeConfirmed: setStatus('success'), invalidateQueries.  
- **Output**: stake, status, errorMessage, isPending, reset, txHash.

---

## Transaction Lifecycle (Textual Diagram)

```
[User clicks Stake]
       ↓
[Validate amount & balance]
       ↓
[Status: approve] → [User signs approve] → [Approve tx submitted]
       ↓
[Status: stake]   → [User signs stake]   → [Stake tx submitted]
       ↓
[Status: confirming] → [useWaitForTransactionReceipt polling]
       ↓
[Receipt received]
   ├── success → setStatus('success'), invalidateQueries → [UI refetch balance]
   └── reverted → setStatus('error'), setErrorMessage
```

---

## Data Flow: User Action → Blockchain Confirmation

1. **User**: Input amount, klik “Stake”.
2. **StakeForm**: onSubmit → stake(amount).
3. **useStake**: approve token to staking contract → wallet modal → user signs → tx broadcast.
4. **useStake**: stake(amount) → wallet modal → user signs → tx broadcast; hash disimpan.
5. **useWaitForTransactionReceipt**: Poll RPC getTransactionReceipt(hash) sampai receipt ada.
6. **Receipt**: status success → useEffect jalan → queryClient.invalidateQueries(['readContract']).
7. **wagmi/React Query**: Refetch useReadContract (balanceOf, earned, dll) karena cache invalid.
8. **UI**: useTokenBalance, useStakingBalance, useEarnedReward mengembalikan data baru → BalanceCard dan form re-render dengan balance terbaru.

---

Dokumentasi ini mencakup struktur UI Web3, flow logic, state algorithm, arsitektur interaksi Web3, dan keputusan rekayasa yang dipakai di proyek Staking dApp. Untuk menguji di chain nyata, isi alamat kontrak di `src/config/contracts.ts` (atau lewat env) dan deploy kontrak staking yang mengimplementasikan ABI di `src/contracts/abis/staking.ts`.
