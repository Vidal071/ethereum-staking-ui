# Penjelasan Aplikasi & Bedah Sistem Berdasarkan Flow

Dokumen ini menjelaskan **apa aplikasi ini** dan membedah sistem berdasarkan **alur (flow)** dari pengguna sampai blockchain.

---

## A. Tentang Aplikasi Ini

### Apa ini?
**Staking dApp** — aplikasi web satu halaman untuk **staking token ERC-20** di smart contract di Ethereum. Pengguna bisa:
- Menghubungkan wallet (Phantom, MetaMask, WalletConnect)
- Melihat balance token di wallet dan yang sudah di-stake
- Stake token (setelah approve)
- Unstake token
- Claim reward
- Melihat riwayat staking (Staked / Withdrawn / RewardPaid)

### Stack
- **Next.js 14** (App Router), **TypeScript**, **Tailwind CSS**
- **wagmi** + **viem** (wallet & interaksi kontrak)
- **TanStack React Query** (cache, dipakai wagmi)

### Satu halaman utama
- **Header:** judul, network badge / wrong network + switch, tombol Connect wallet (Phantom dll.) atau Disconnect + **address yang bisa diklik untuk copy**
- **ConnectionGuard:** banner “Wrong network” + tombol switch chain (hanya tampil jika sudah connect tapi chain tidak didukung)
- **Konten:** judul “Stake & Earn”, **BalanceCard** (wallet, staked, earned, total staked — dengan **tooltip ⓘ** penjelasan tiap baris), **StakeForm**, **UnstakeForm**, **ClaimRewardButton**, **StakingHistory** (masing-masing form punya **details "Bagaimana cara …? (alur)"**)
- **Toaster:** popup (toast) di pojok kanan atas untuk setiap aksi (connect, disconnect, stake, unstake, claim, wrong network, switch network)
- **Footer:** teks disclaimer

Semua state wallet dan baca/tulis kontrak diatur oleh **wagmi** dan **hooks**; UI hanya menampilkan dan memicu aksi.

### Fitur bantu (reason & flow)
| Fitur | Alasan | Flow singkat |
|-------|--------|--------------|
| **Popup (toast) tiap aksi** | Konfirmasi visual bahwa aksi berhasil/gagal tanpa harus cek form. | addToast() dari WalletButton, form, ConnectionGuard, NetworkSwitch → toast 5 detik atau tutup manual; sukses bisa pakai link "Lihat di Explorer". |
| **Copy address** | Memudahkan share alamat wallet atau paste ke explorer. | Klik address di header → clipboard → toast "Address disalin". |
| **Tooltip balance (ⓘ)** | Menjelaskan arti tiap angka (wallet vs staked vs earned vs total protocol). | Hover label/ⓘ di BalanceCard → title menampilkan penjelasan. |
| **Details "Bagaimana cara …? (alur)"** | Pengguna baru bisa baca langkah tanpa bantuan. | Expand/collapse di atas form Stake/Unstake/Claim; isi langkah + konfirmasi popup sukses. |
| **Wrong network / switch toast** | Mengingatkan dan konfirmasi ganti jaringan. | Wrong network → toast warning; klik Switch → toast info; setelah switch sukses → toast success. |

---

## B. Bedah Sistem Berdasarkan Flow

### Flow 1: Load Aplikasi (Initial Load)

```
Browser buka URL
    → Next.js render layout.tsx
        → Script beforeInteractive (suppress error WalletConnect)
        → WagmiProvider (config: chains, connectors, transports)
            → QueryClientProvider
                → WalletConnectErrorBoundary
                    → WalletConnectErrorHandler
                    → Header → ConnectionGuard → main (page) → Footer

Header:
    → WalletButton: useAccount(), useConnect()
        → Belum connect: tampil tombol connector (Phantom / WalletConnect)
        → Sudah connect: tampil address (truncated) + Disconnect
    → NetworkSwitch: useAccount().chain, useSwitchChain()
        → Tampil nama chain atau "Wrong network" + tombol switch

ConnectionGuard:
    → useAccount(), useChainId()
    → Tidak connect: return null
    → Connect + wrong network: banner + NetworkSwitch
    → Connect + network OK: return null

Page (children):
    → BalanceCard: useTokenBalance, useStakingBalance, useEarnedReward, useTotalStaked
        → Masing-masing useReadContract (enabled: !!address)
        → Belum connect: tidak ada RPC call
        → Sudah connect: RPC eth_call → cache React Query → tampil angka
    → StakeForm, UnstakeForm, ClaimRewardButton: useAccount()
        → Belum connect: tampil "Connect your wallet"
        → Sudah connect: tampil form / tombol
    → StakingHistory: useStakingHistory()
        → Tampil list event (atau "No history" jika kosong)
```

**Ringkas:** Tanpa wallet connect, hampir tidak ada panggilan RPC. Setelah connect, balance/earned/totalStaked dibaca dari chain lewat `useReadContract` dan di-cache; UI mengikuti data itu.

---

### Flow 2: Connect Wallet

```
User klik tombol "Phantom" (atau connector lain)
    → WalletButton: connect({ connector, chainId: defaultChainId })
    → wagmi memanggil connector (provider dari getInjectedTarget: window.ethereum ?? window.phantom.ethereum)
    → Wallet (Phantom) tampil popup / extension → user pilih Connect
    → Wallet mengembalikan account + chain ke wagmi
    → useAccount() ter-update (address, isConnected, chain)
    → UI: WalletButton tampil address + Disconnect; NetworkSwitch tampil nama chain
    → Semua useReadContract yang enabled: !!address mulai refetch
    → BalanceCard & form terisi data terbaru
```

**Poin penting:** Sumber kebenaran account/chain ada di **wagmi** (dari wallet). Setelah connect, semua hook yang bergantung pada `address` (balance, staked, earned) otomatis refetch.

---

### Flow 3: Wrong Network → Switch

```
User sudah connect tapi chain tidak didukung (mis. BNB Chain)
    → ConnectionGuard: chainId tidak ada di chainIdToName → tampil banner + NetworkSwitch
    → User klik "Switch to Sepolia" (atau chain lain)
    → useSwitchChain(): switchChain({ chainId })
    → Wallet minta konfirmasi switch chain
    → Setelah user approve, wagmi update chain
    → ConnectionGuard: chainId sekarang didukung → return null (banner hilang)
    → useChainId() berubah → semua useReadContract pakai chain baru (alamat kontrak dari config)
```

---

### Flow 4: Stake Token (Flow Lengkap dari Klik sampai UI Update)

```
1. User isi amount di StakeForm, klik "Stake"
   → StakeForm: stake(amount) dari useStake

2. useStake (validasi)
   → Cek address ada, parseDisplayToWei(amount) > 0n
   → setStatus('approve'), setErrorMessage(null)

3. Approve ERC-20
   → writeApprove.writeContractAsync({ address: tokenAddress, functionName: 'approve', args: [stakingAddress, amount] })
   → Wagmi/viem kirim ke connector → wallet popup → user sign
   → Tx approve broadcast; hash dari writeApprove.data (opsional: bisa wait receipt di sini, di kode saat ini lanjut langsung)

4. Stake
   → setStatus('stake')
   → writeStake.writeContractAsync({ address: stakingAddress, functionName: 'stake', args: [amount] })
   → Wallet popup lagi → user sign
   → Tx stake broadcast; writeStake.data = hash
   → setStatus('confirming')

5. Menunggu konfirmasi
   → useWaitForTransactionReceipt({ hash: writeStake.data })
   → Polling eth_getTransactionReceipt sampai receipt ada
   → isStakeConfirmed = true ketika receipt.status === 'success'

6. Setelah sukses
   → useEffect di useStake: writeStake.data && isStakeConfirmed && status === 'confirming'
   → setStatus('success')
   → queryClient.invalidateQueries({ queryKey: ['readContract'] }) (setelah delay kecil)

7. Refetch & UI
   → Semua useReadContract (balanceOf, earned, totalStaked, dll.) refetch karena cache invalid
   → BalanceCard & form dapat data baru
   → User lihat balance staked naik, wallet balance turun
```

**Ringkas:** User action (Stake) → Hook (useStake) → wagmi (approve + stake + wait receipt) → invalidation cache → refetch read → UI update. Tidak ada update balance manual di frontend; sumber kebenaran tetap chain.

---

### Flow 5: Unstake

```
User isi amount di UnstakeForm, klik "Unstake"
   → useUnstake: unstake(amount)
   → writeContract.writeContractAsync({ functionName: 'withdraw', args: [amount] })
   → Wallet sign → tx broadcast
   → useWaitForTransactionReceipt → receipt
   → useEffect: setStatus('success'), invalidateQueries
   → useStakingBalance, useTokenBalance refetch → UI update
```

Alur sama dengan Stake (tanpa approve): write → wait receipt → invalidate → refetch.

---

### Flow 6: Claim Reward

```
User klik "Claim reward"
   → useClaimReward: claimReward()
   → writeContract.writeContractAsync({ functionName: 'getReward', args: [] })
   → Wallet sign → tx broadcast
   → useWaitForTransactionReceipt → receipt
   → useEffect: setStatus('success'), invalidateQueries
   → useEarnedReward refetch → earned jadi 0, UI update
```

---

### Flow 7: Popup (Toast) Setiap Aksi

**Alasan:** Setiap aksi penting (connect, disconnect, stake, unstake, claim, wrong network, switch) memunculkan **popup (toast)** agar pengguna dapat umpan balik langsung tanpa harus memeriksa form atau balance.

**Alur umum:**
```
User melakukan aksi (atau sistem mendeteksi keadaan)
    → Komponen/hook memanggil useToast().addToast({ variant, title, message?, txHash?, explorerUrl? })
    → ToastContext menambah item ke state toasts
    → Toaster me-render daftar toast di fixed top-right
    → Setelah duration (default 5 detik) atau klik tutup, removeToast(id) → item hilang
```

**Kapan toast muncul:**

| Aksi / Kejadian | Variant | Title (contoh) | Kapan |
|-----------------|--------|----------------|-------|
| Connect berhasil | success | Wallet terhubung | useConnect isSuccess + isConnected |
| Connect gagal | error | Gagal connect wallet | useConnect error |
| Disconnect | info | Wallet putus | User klik Disconnect |
| Copy address | success | Address disalin | User klik address di header |
| Stake: minta approve | info | Meminta approve token | status === 'approve' |
| Stake: kirim tx | info | Mengirim transaksi stake | status === 'stake' |
| Stake sukses | success | Stake berhasil | status === 'success' (+ link explorer) |
| Stake gagal | error | Stake gagal | status === 'error' |
| Unstake: kirim | info | Mengirim unstake | status === 'confirming' (awal) |
| Unstake sukses/gagal | success/error | Unstake berhasil / Unstake gagal | status === 'success' / 'error' |
| Claim: kirim | info | Mengirim claim reward | status === 'confirming' |
| Claim sukses/gagal | success/error | Reward berhasil di-claim / Claim gagal | status === 'success' / 'error' |
| Wrong network | warning | Jaringan tidak didukung | ConnectionGuard, sekali saat !isSupportedChain |
| Setelah switch chain | success | Jaringan sudah sesuai | ConnectionGuard, saat isSupportedChain jadi true dari false |
| Klik Switch to … | info | Meminta ganti jaringan | NetworkSwitch onClick |

**Implementasi:** `ToastContext` (state toasts, addToast, removeToast) → `Toaster` (fixed container, map toasts → komponen `Toast`) → komponen aksi (WalletButton, StakeForm, UnstakeForm, ClaimRewardButton, ConnectionGuard, NetworkSwitch) panggil `addToast` di `useEffect` yang mengamati status atau di handler (disconnect, copy, switch).

---

### Flow 8: Error & Edge Case

| Kejadian | Alur |
|----------|------|
| **User reject sign** | writeContractAsync throw → catch di hook → setStatus('error'), setErrorMessage("Koneksi dibatalkan...") → UI tampil pesan, tombol bisa diklik lagi |
| **Wrong network** | ConnectionGuard + NetworkSwitch tampil; form tetap bisa dipakai setelah user switch |
| **Insufficient balance** | Validasi di form (amountWei > balance); tombol disabled, pesan "Insufficient balance" |
| **Contract revert** | useWaitForTransactionReceipt dapat receipt status reverted / error → hook set error, UI tampil pesan |
| **Wallet disconnect** | useAccount().address = undefined → komponen yang guard !address tampil "Connect wallet"; query read disabled (enabled: !!address) |
| **Popup Phantom hitam** | Petunjuk di UI: set Phantom default EVM wallet; pakai window.ethereum dulu di config agar pakai alur extension |

---

## C. Ringkasan Flow Secara Gambar (Tekstual)

```
                    ┌─────────────────────────────────────────────────────────┐
                    │                    LAYOUT (layout.tsx)                   │
                    │  Script → WagmiProvider → ErrorBoundary → Header, Guard, │
                    │  main, Footer                                            │
                    └───────────────────────────┬─────────────────────────────┘
                                                │
        ┌───────────────────────────────────────┼───────────────────────────────────────┐
        │                                       │                                       │
        ▼                                       ▼                                       ▼
   [Header]                            [ConnectionGuard]                         [Page / main]
   WalletButton                        Wrong network?                            BalanceCard
   NetworkSwitch                         → Banner + Switch                       StakeForm
   (Connect/Disconnect)                                                          UnstakeForm
                                                                                  ClaimReward
                                                                                  StakingHistory
        │                                       │                                       │
        └───────────────────────────────────────┼───────────────────────────────────────┘
                                                │
                    Semua pakai: useAccount, useChainId, useReadContract, useWriteContract
                    (wagmi) + hooks (useStake, useTokenBalance, ...)
                                                │
                    ┌───────────────────────────▼───────────────────────────────┐
                    │  CONFIG: chains, contract addresses, ABI                  │
                    │  RPC: transports (http), connectors (injected, WC)        │
                    └───────────────────────────┬───────────────────────────────┘
                                                │
                    ┌───────────────────────────▼───────────────────────────────┐
                    │  BLOCKCHAIN (Ethereum / Sepolia)                          │
                    │  Contract: balanceOf, earned, stake, withdraw, getReward   │
                    └───────────────────────────────────────────────────────────┘
```

**Flow utama:** Load → (Connect wallet) → Baca balance/earned (RPC read) → User aksi (Stake/Unstake/Claim) → Write tx → Wait receipt → Invalidate cache → Refetch read → UI update.

---

## D. File Penting per Flow

| Flow | File utama |
|------|------------|
| Load, provider, wallet config | `layout.tsx`, `wagmi-config.tsx`, `config/chains.ts`, `config/contracts.ts` |
| Connect / Disconnect | `WalletButton.tsx`, `wagmi-config.tsx` (connectors, getInjectedTarget) |
| Wrong network | `ConnectionGuard.tsx`, `NetworkSwitch.tsx`, `config/chains.ts` |
| Tampil balance | `BalanceCard.tsx`, `useTokenBalance`, `useStakingBalance`, `useEarnedReward`, `useTotalStaked` |
| Stake | `StakeForm.tsx`, `useStake.ts`, `contracts/abis/erc20.ts` + `staking.ts` |
| Unstake | `UnstakeForm.tsx`, `useUnstake.ts` |
| Claim | `ClaimRewardButton.tsx`, `useClaimReward.ts` |
| History | `StakingHistory.tsx`, `useStakingHistory.ts` |
| Popup (toast) | `contexts/ToastContext.tsx`, `components/ui/Toast.tsx`, `Toaster.tsx`; dipanggil dari WalletButton, StakeForm, UnstakeForm, ClaimRewardButton, ConnectionGuard, NetworkSwitch |
| Copy address, tooltip balance, details alur | `WalletButton.tsx` (copy), `BalanceCard.tsx` (title/ⓘ), form-form staking (details) |
| Error WalletConnect | `WalletConnectErrorHandler.tsx`, `WalletConnectErrorBoundary.tsx`, script di layout |

Dokumen ini memakai **flow** (alur) sebagai sudut pandang untuk menjelaskan aplikasi dan bedah sistem; detail teknis lebih lanjut ada di `BEDAH_SISTEM.md` dan `ARCHITECTURE.md`.
