# Demo Aplikasi Staking dApp — Panduan untuk Client

Dokumen ini dipakai sebagai **script demo** saat mempresentasikan aplikasi ke client. Ikuti langkah demi langkah sambil menjalankan aplikasi di browser.

---

## Persiapan Demo

1. Buka aplikasi di browser (mis. `http://localhost:3000` atau URL production).
2. Pastikan wallet (Phantom / MetaMask) sudah terpasang dan **jaringan Ethereum** (atau Sepolia) sudah aktif di wallet.
3. **(Opsional)** Siapkan sedikit token staking di wallet agar bisa demo Stake/Unstake/Claim.

---

## Bagian 1: Perkenalan (30 detik)

> "Ini adalah **Staking dApp** — aplikasi web untuk menyimpan token Anda di smart contract dan mendapatkan reward. Semua transaksi terjadi di blockchain Ethereum; aplikasi ini hanya antarmuka untuk berinteraksi dengan kontrak."

Tunjukkan:
- Judul **"Stake & Earn"** dan deskripsi singkat.
- Layout: header (judul + area wallet), area konten (balance, form, history), footer.
- **Popup (toast):** setiap aksi penting akan memunculkan notifikasi di pojok kanan atas (sukses/gagal/info) — siap ditunjukkan nanti.

---

## Bagian 2: Connect Wallet (1–2 menit)

> "Langkah pertama, pengguna harus **menghubungkan wallet**."

**Langkah:**
1. Arahkan ke **tombol wallet** di kanan atas (mis. "Phantom" atau "Connect Wallet").
2. Klik tombol → popup wallet muncul.
3. Di Phantom (atau wallet lain), pilih **Connect** / **Approve**.
4. Setelah connect:
   - **Popup hijau** "Wallet terhubung" muncul di kanan atas (toast).
   - Tombol berubah menjadi **alamat wallet yang disingkat** (mis. `0x1234...5678`) — **klik alamat untuk copy** ke clipboard (muncul toast "Address disalin") — dan tombol **Disconnect**.
   - Di sampingnya tampil **nama jaringan** (mis. "Sepolia Testnet").
   - Kartu **Balances** dan form Stake/Unstake/Claim mulai terisi (atau menampilkan angka 0 jika belum ada token).

> "Setelah connect, aplikasi otomatis menampilkan balance dan data staking untuk wallet ini. Setiap aksi penting memunculkan popup konfirmasi. Alamat bisa diklik untuk disalin."

**Jika client tanya:** "Apa yang terjadi di belakang?"  
> "Wallet hanya memberi izin baca alamat dan kirim transaksi. Aplikasi tidak menyimpan private key; semua signing tetap di wallet pengguna."

Saat **Disconnect**, muncul **popup info** "Wallet putus — Anda bisa connect lagi kapan saja."

---

## Bagian 3: Melihat Balance (1 menit)

> "Di sini pengguna bisa lihat **posisi token** mereka dalam satu tempat."

Tunjukkan kartu **Balances**:
- **Wallet balance** — jumlah token yang masih di wallet.
- **Staked balance** — jumlah token yang sudah di-stake di kontrak.
- **Earned reward** — reward yang bisa di-claim.
- **Total staked (protocol)** — total token yang di-stake seluruh pengguna (informatif).

Arahkan ke **ikon ⓘ** di samping tiap label: hover untuk melihat penjelasan singkat (tooltip). Ini membantu pengguna memahami arti tiap angka.

> "Angka ini selalu sinkron dengan blockchain. Setiap kali ada transaksi sukses (stake/unstake/claim), data akan otomatis diperbarui."

---

## Bagian 4: Stake Token (2 menit)

> "Untuk mulai dapat reward, pengguna **stake** token mereka ke kontrak."

**Langkah:**
1. Di form **Stake**, isi **jumlah token** (atau klik **Max** untuk pakai seluruh balance wallet).
2. Klik **Stake**.
3. Wallet meminta **approve** (izin penggunaan token) → pilih **Approve** / **Confirm**.
4. Wallet meminta **stake** → pilih **Confirm** lagi.
5. Tunggu beberapa detik sampai transaksi terkonfirmasi.
6. Tampil pesan sukses (dan link ke explorer jika ada).
7. **Wallet balance** turun, **Staked balance** naik; angka berubah otomatis.

> "Dua langkah ini standar di Ethereum: pertama approve token, lalu panggil fungsi stake. Setelah konfirmasi, balance langsung ter-update tanpa perlu refresh halaman."

**Jika balance 0:**  
> "Di lingkungan demo/test, token bisa di-mint atau di-airdrop. Di production, pengguna dapat token dari DEX atau tim."

---

## Bagian 5: Unstake Token (1 menit)

> "Pengguna bisa **tarik kembali** token yang sudah di-stake kapan saja."

**Langkah:**
1. (Opsional) Buka **"Bagaimana cara unstake? (alur)"** di atas form.
2. Di form **Unstake**, isi jumlah (atau **Max**).
3. Klik **Unstake** → **popup biru** "Mengirim unstake".
4. Confirm di wallet.
5. **Popup hijau** "Unstake berhasil" + link explorer; **Staked balance** turun, **Wallet balance** naik.

> "Tidak perlu approve lagi; unstake hanya satu transaksi. Balance lagi-lagi ter-update otomatis."

---

## Bagian 6: Claim Reward (1 menit)

> "Reward yang sudah terkumpul bisa **diclaim** ke wallet."

**Langkah:**
1. (Opsional) Buka **"Apa itu claim reward? (alur)"** di kartu Claim reward.
2. Jika **Earned reward** > 0, tombol **Claim reward** aktif.
3. Klik **Claim reward** → **popup biru** "Mengirim claim reward" → confirm di wallet.
4. **Popup hijau** "Reward berhasil di-claim" + link explorer; **Earned reward** jadi 0, token reward masuk ke wallet.

> "Satu klik; reward masuk ke wallet. Di production, bisa dikombinasi dengan stake ulang otomatis jika produk menghendaki."

---

## Bagian 7: Staking History (30 detik)

> "Riwayat staking menampilkan **event** Stake, Withdraw, dan Claim untuk transparansi."

Tunjukkan bagian **Staking history**:
- Jika ada event: list dengan tipe (Staked/Withdrawn/Reward) dan link ke explorer.
- Jika kosong: jelaskan bahwa ini akan terisi setelah ada transaksi, atau setelah terhubung ke indexer/backend jika sudah diimplementasi.

---

## Bagian 8: Wrong Network & Error Handling (1 menit)

> "Aplikasi juga menangani **salah jaringan** dan **error** agar pengalaman tetap jelas."

**Wrong network (jika sempat ditunjukkan):**
- Jika client pindah ke jaringan yang tidak didukung, tampil **banner** "Wrong network" dan **popup kuning** "Jaringan tidak didukung".
- Klik **Switch to Sepolia** → **popup biru** "Meminta ganti jaringan" → wallet minta ganti jaringan.
- Setelah approve → **popup hijau** "Jaringan sudah sesuai", banner hilang, aplikasi berjalan normal.

**Error umum:**
- **Insufficient balance** — form menampilkan pesan dan tombol Stake/Unstake disabled.
- **User reject** — pesan "Koneksi dibatalkan..."; pengguna bisa coba lagi.
- **Popup hitam (Phantom)** — ada petunjuk di bawah tombol wallet (set default wallet, atau approve lewat ikon extension).

> "Semua skenario ini sudah diantisipasi di UI sehingga pengguna tidak bingung dan tahu langkah perbaikan."

---

## Ringkasan untuk Client (30 detik)

> "Jadi alur utamanya: **Connect wallet** → **Lihat balance** → **Stake** untuk mulai dapat reward → **Unstake** jika ingin tarik token → **Claim reward** ketika sudah terkumpul. Semua otomatis ter-update setelah transaksi sukses, dan wrong network serta error umum sudah ditangani. Apakah ada bagian yang ingin didalami atau disesuaikan dengan kebutuhan bisnis?"

---

## Checklist Demo (untuk presenter)

- [ ] Load halaman, tunjukkan layout.
- [ ] Connect wallet → tunjukkan **popup "Wallet terhubung"**; klik address → **popup "Address disalin"**.
- [ ] Jelaskan kartu Balances + **tooltip ⓘ** (hover).
- [ ] (Opsional) Buka **"Bagaimana cara stake? (alur)"** lalu demo Stake; tunjukkan **popup approve → stake → Stake berhasil** + link explorer.
- [ ] Demo Unstake → **popup Unstake berhasil**.
- [ ] Demo Claim reward (jika earned > 0) → **popup Reward berhasil di-claim**.
- [ ] Tunjukkan Staking history.
- [ ] (Opsional) Wrong network → **popup Jaringan tidak didukung**; switch → **popup Meminta ganti jaringan** → **Jaringan sudah sesuai**.
- [ ] Ringkasan & tanya kebutuhan client.

---

*Dokumen ini bisa dipakai sebagai panduan presentasi; sesuaikan durasi dan depth sesuai waktu dan audience.*
