# Bedah Sistem — Staking dApp

Dokumen ini membedah arsitektur dan alur sistem Staking dApp yang Anda buat: dari entry point sampai interaksi dengan blockchain.

---

## 1. Gambaran Umum

**Apa ini:** Aplikasi Web3 satu halaman untuk **staking token ERC-20** di kontrak staking di Ethereum (Mainnet + Sepolia). User bisa connect wallet, lihat balance, stake, unstake, dan claim reward.

**Stack:** Next.js 14 (App Router), TypeScript, Tailwind, wagmi, viem, TanStack React Query.

**Entry point:** `src/app/layout.tsx` → bungkus seluruh app dengan `WagmiProvider` → render `Header` + `ConnectionGuard` + `main` (children) + `Footer`. Halaman utama: `src/app/page.tsx`.

---

## 2. Lapisan Sistem (Layers)

```
┌─────────────────────────────────────────────────────────────────┐
│  UI LAYER (React components)                                    │
│  Header, ConnectionGuard, BalanceCard, StakeForm, UnstakeForm,  │
│  ClaimRewardButton, StakingHistory                               │
└────────────────────────────┬────────────────────────────────────┘
                             │ pakai
┌────────────────────────────▼────────────────────────────────────┐
│  HOOKS LAYER (useStake, useTokenBalance, useChainId, ...)        │
│  State transaksi (status, error), panggil wagmi + invalidation   │
└────────────────────────────┬────────────────────────────────────┘
                             │ pakai
┌────────────────────────────▼────────────────────────────────────┐
│  WALLET + CONTRACT LAYER (wagmi + viem)                          │
│  useAccount, useConnect, useReadContract, useWriteContract,      │
│  useWaitForTransactionReceipt, useSwitchChain                    │
└────────────────────────────┬────────────────────────────────────┘
                             │ pakai
┌────────────────────────────▼────────────────────────────────────┐
│  CONFIG LAYER                                                    │
│  chains.ts, contracts.ts, wagmi-config (chains, connectors,      │
│  transports), ABI (staking, erc20)                               │
└─────────────────────────────────────────────────────────────────┘
```

- **UI:** Hanya tampilan dan event user (klik, input). Semua logika Web3 ada di hooks.
- **Hooks:** Menggabungkan wagmi (read/write/wait receipt), state lokal (status, error), dan invalidation React Query.
- **Wallet + contract:** Wagmi/viem yang benar-benar baca chain, account, panggil RPC, dan kirim tx.
- **Config:** Chain mana yang didukung, alamat kontrak per chain, ABI. Tanpa config ini, hooks tidak tahu mau baca/tulis ke mana.

---

## 3. Alur Data (Data Flow)

### 3.1 Saat halaman pertama kali load

1. **Layout** render → **WagmiProvider** mount → wagmi baca state wallet (localStorage/session dari connector).
2. **Header** render → **WalletButton** panggil `useAccount()`. Kalau belum connect: tampil tombol MetaMask/WalletConnect; kalau sudah: tampil address + Disconnect.
3. **ConnectionGuard** panggil `useAccount()` + `useChainId()`. Kalau tidak connect → `return null`. Kalau connect tapi chain tidak di `chainIdToName` → tampil banner “Wrong network” + **NetworkSwitch**.
4. **Page** render → **BalanceCard** panggil `useTokenBalance()`, `useStakingBalance()`, `useEarnedReward()`, `useTotalStaked()`. Masing-masing pakai `useReadContract` dengan `address` + `chainId` dari config. Karena `enabled: !!address`, kalau belum connect tidak ada request; kalau sudah connect, wagmi kirim RPC `eth_call` (balanceOf, earned, totalStaked) → data masuk ke React Query → UI tampil angka.
5. **StakeForm** / **UnstakeForm** / **ClaimRewardButton** juga pakai `useAccount()`; kalau tidak connect mereka tampil pesan “Connect your wallet”.

Jadi: **tanpa connect** → hampir tidak ada panggilan RPC (hanya wallet state). **Setelah connect** → banyak `useReadContract` yang refetch otomatis; sumber kebenaran balance/earned ada di chain via RPC.

### 3.2 Saat user klik “Stake” (contoh satu alur penuh)

1. **StakeForm** punya state lokal `amount` (string). Saat submit: `stake(amount)` dari **useStake**.
2. **useStake**:
   - Validasi: `address` ada, `parseDisplayToWei(amount) > 0n`.
   - `setStatus('approve')` → UI bisa tampil “Approve...”.
   - `writeApprove.writeContractAsync({ approve(stakingAddress, amount) })` → wagmi kirim ke connector → **wallet (MetaMask) popup** → user sign.
   - Setelah sign, tx approve broadcast ke chain. (Tidak menunggu receipt di sini; langkah berikutnya bisa jalan.)
   - `setStatus('stake')` → `writeStake.writeContractAsync({ stake(amount) })` → wallet popup lagi → user sign → tx stake broadcast.
   - Hash stake disimpan di `writeStake.data`; `setStatus('confirming')`.
3. **useWaitForTransactionReceipt** dengan hash tersebut: wagmi/viem polling `eth_getTransactionReceipt` sampai receipt ada.
4. **useEffect** di useStake: bila `writeStake.data` ada, `isStakeConfirmed === true`, dan `status === 'confirming'` → `setStatus('success')` dan `queryClient.invalidateQueries({ queryKey: ['readContract'] })` (setelah delay kecil).
5. Semua **useReadContract** (balance, staked, earned, totalStaked) ikut refetch karena cache di-invalidate → **BalanceCard** dan form dapat angka terbaru → UI ter-update.

Jadi: **User action (Stake)** → **Hook (useStake)** → **wagmi (write + wait receipt)** → **Invalidation** → **Refetch read** → **UI update**. Tidak ada state “balance” yang di-update manual di frontend; sumber kebenaran tetap RPC/chain.

---

## 4. Peran Folder & File Kunci

| Path | Peran |
|------|--------|
| **app/layout.tsx** | Root layout: WagmiProvider, Header, ConnectionGuard, main, Footer. Semua halaman dapat wallet context. |
| **app/page.tsx** | Satu halaman: judul + grid (BalanceCard, Stake/Unstake form, Claim, StakingHistory). |
| **lib/wagmi-config.tsx** | Define chains (mainnet, sepolia), connectors (injected MetaMask, WalletConnect), transports (http). Create config + WagmiProvider + QueryClient. Tanpa ini tidak ada koneksi wallet & RPC. |
| **config/chains.ts** | Daftar chain yang “didukung” dan nama untuk tampilan. Dipakai ConnectionGuard & NetworkSwitch untuk tahu “wrong network” atau tidak. |
| **config/contracts.ts** | Alamat kontrak staking & token per chainId. Semua hook baca/tulis pakai `getStakingContractAddress(chainId)` / `getStakingTokenAddress(chainId)`. |
| **contracts/abis/** | ABI staking (balanceOf, earned, stake, withdraw, getReward, events) dan ERC20 (balanceOf, approve, dll). Tanpa ABI, wagmi/viem tidak bisa encode/decode call & tx. |
| **hooks/useChainId.ts** | Mengembalikan `chain?.id ?? defaultChainId`. Satu sumber “chain mana yang dipakai sekarang” untuk config kontrak. |
| **hooks/useTokenBalance.ts** | useReadContract(erc20, balanceOf, [address]). Dipakai BalanceCard & StakeForm (validasi max amount). |
| **hooks/useStake.ts** | Approve + stake; state status/error; wait receipt; invalidation. Inti alur “Stake” ada di sini. |
| **hooks/useUnstake.ts** | Sama pola: write withdraw, wait receipt, invalidation. |
| **hooks/useClaimReward.ts** | write getReward, wait receipt, invalidation. |
| **components/wallet/WalletButton.tsx** | Connect / Disconnect; daftar connector dari wagmi. |
| **components/wallet/NetworkSwitch.tsx** | Tampil nama chain atau “Wrong network” + tombol switch. Pakai useSwitchChain. |
| **components/feedback/ConnectionGuard.tsx** | Jika connect + wrong network → banner + NetworkSwitch; jika tidak connect → null. |
| **components/staking/StakeForm.tsx** | Input amount, validasi balance (useTokenBalance), panggil useStake, tampilkan error/success dan link tx. |

---

## 5. Dependency Flow (Siapa Pakai Siapa)

- **layout** → WagmiProvider, Header, ConnectionGuard, Footer.  
- **Header** → WalletButton, NetworkSwitch.  
- **ConnectionGuard** → useAccount, useChainId, NetworkSwitch, chainIdToName.  
- **WalletButton** → useAccount, useConnect, useDisconnect.  
- **NetworkSwitch** → useAccount, useSwitchChain, supportedChains, chainIdToName.  
- **BalanceCard** → useTokenBalance, useStakingBalance, useEarnedReward, useTotalStaked.  
- **StakeForm** → useAccount, useTokenBalance, useStake; lib/format (parseDisplayToWei), constants (STAKING_TOKEN_SYMBOL).  
- **useStake** → useAccount, useWriteContract (×2), useWaitForTransactionReceipt (×2), useChainId, useQueryClient, config/contracts, contracts/abis, lib/format, lib/constants.  
- **useTokenBalance** → useAccount, useReadContract, useChainId, config/contracts, contracts/abis/erc20.  
- **useChainId** → useAccount, config/chains (defaultChainId).

Dari sini terlihat: **config (chains, contracts, ABI)** dan **wagmi (account, chain, read, write, receipt)** adalah fondasi; UI dan hooks hanya mengonsumsi dan mengorkestrasi.

---

## 6. Lifecycle Satu Transaksi (Stake)

1. **Idle** — User isi amount, klik Stake.  
2. **Approve** — Hook kirim approve(staking, amount); wallet minta sign; tx approve broadcast.  
3. **Stake** — Hook kirim stake(amount); wallet minta sign; tx stake broadcast; hash disimpan.  
4. **Confirming** — useWaitForTransactionReceipt polling receipt untuk hash tersebut.  
5. **Success** — Receipt dapat, status success → useEffect set status ‘success’ + invalidateQueries → refetch balance/staked/earned → UI update.  
6. **Error** — Reject sign / revert → catch di hook, set errorMessage; tombol tetap bisa dipakai untuk retry.

Semua state “pending/success/error” itu **lokal di hook** (useState). Tidak ada global store; setiap form (Stake/Unstake/Claim) punya instance hook sendiri.

---

## 7. Titik Kritis & Catatan

- **Alamat kontrak:** `config/contracts.ts` masih placeholder (`0x0000...`). Harus diganti alamat deploy Anda per chain; kalau tidak, read akan return 0 dan write bisa gagal/salah kontrak.
- **useChainId saat belum connect:** Mengembalikan `defaultChainId` (Sepolia). Jadi contract address yang dipakai tetap Sepolia (atau fallback di getStakingContractAddress). Masuk akal untuk “default chain” saat belum ada wallet.
- **ConnectionGuard vs NetworkSwitch:** ConnectionGuard hanya tampil banner wrong network **jika sudah connect**. NetworkSwitch di Header selalu tampil (badge chain atau wrong network + switch). Jadi wrong network bisa terlihat di dua tempat saat connect.
- **Staking history:** useStakingHistory saat ini tidak benar-benar fetch event (array kosong); UI tetap render “No history”. Untuk production perlu indexer (e.g. The Graph) atau backend yang index event Staked/Withdrawn/RewardPaid.
- **Double submit:** Dicegah dengan `isPending` (disabled tombol) di form; tidak ada queue banyak tx sekaligus dari satu form.

---

## 8. Ringkasan Satu Paragraf

Sistem Anda adalah **single-page Web3 app** yang mengandalkan **wagmi** untuk wallet (MetaMask, WalletConnect) dan pembacaan/penulisan kontrak staking. **Config** (chains, contract addresses, ABI) menentukan di chain mana dan ke kontrak mana semua panggilan mengalir. **Hooks** mengombinasikan useReadContract (balance, earned, totalStaked), useWriteContract + useWaitForTransactionReceipt (stake, unstake, claim), plus state status/error dan invalidation React Query setelah tx sukses. **UI** hanya memanggil hooks dan menampilkan data; tidak menyimpan “balance” sendiri. **ConnectionGuard** dan **NetworkSwitch** memastikan wrong network terlihat dan user bisa switch chain. Alur dari user action sampai blockchain confirmation adalah: **form → hook → wagmi (sign + broadcast) → wait receipt → invalidate → refetch read → UI update**.

---

Dokumen ini mem-bedah sistem yang Anda buat dari sisi arsitektur, alur data, dependency, dan lifecycle transaksi. Untuk detail teknis tiap hook/component bisa merujuk ke **ARCHITECTURE.md**.
