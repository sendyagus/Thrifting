# ThriftLoop — Website Katalog dan Manajemen Toko Thrift

Aplikasi web untuk toko thrift: katalog publik bagi pelanggan, serta sistem
internal bagi administrator dan kasir untuk mengelola produk, stok, transaksi
penjualan langsung, dan laporan. Pembelian dan pembayaran dilakukan langsung
di toko — tidak ada checkout/pembayaran online.

Dibangun sesuai PRD di [`docs/PRD-ThriftLoop.md`](docs/PRD-ThriftLoop.md)
(Team Excellence, IF 24 CDx, Universitas Teknokrat Indonesia).

## Menjalankan di komputer sendiri (Windows / VS Code)

Syarat: Node.js 18+ (disarankan 20/24) dan npm.

```powershell
git clone https://github.com/sendyagus/Thrifting.git
cd Thrifting
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya `http://localhost:5173`).

Perintah lain:

```powershell
npm run build    # cek TypeScript + build produksi ke dist/
npm run preview  # pratinjau hasil build
npm test         # tes logika inti (penjualan, stok, diskon, pembatalan, laporan)
```

## Dua mode: Demo lokal dan Supabase

Aplikasi berjalan dalam salah satu dari dua mode, ditentukan `.env.local`,
dan modenya selalu ditampilkan sebagai banner di atas halaman:

| Mode | Syarat | Data |
|---|---|---|
| **Mode Demo** (banner kuning) | `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` kosong | Data contoh di `localStorage` peramban |
| **Terhubung Supabase** (banner hijau) | Keduanya terisi di `.env.local` | Database Supabase bersama semua perangkat |

**Mode Demo** langsung jalan tanpa konfigurasi: 20 produk contoh, 6 kategori
(Sepatu, Hoodie & Crewneck, Celana & Denim, Jaket, Kemeja, Aksesoris),
transaksi beberapa hari terakhir, pengaturan toko contoh. Perubahan hanya
ada di peramban itu dan dapat dikembalikan lewat menu
**Pengaturan → Reset Data Demo**. Kata sandi akun demo tersimpan apa adanya
di peramban — **jangan pakai mode ini untuk data toko sebenarnya**.

Akun demo (hanya Mode Demo):

| Peran | Email | Kata sandi |
|---|---|---|
| Administrator | `admin@thriftloop.id` | `admin123` |
| Kasir | `kasir@thriftloop.id` | `kasir123` |
| Kasir nonaktif (contoh penolakan) | `nonaktif@thriftloop.id` | `kasir123` |

**Mode Supabase** memakai Supabase Auth untuk login staf (peran dari tabel
`profiles`), katalog dari view `public_products` tanpa harga modal, kasir
lewat RPC `create_sale` yang atomik, pembatalan lewat `cancel_sale`,
penyesuaian stok lewat `adjust_stock`, dan foto produk di bucket Storage
`product-images`. Akun staf baru dibuat di dashboard Supabase
(Authentication → Users); peran dan status aktifnya dikelola dari menu
Pengguna di aplikasi.

👉 **Panduan langkah demi langkah: [docs/SUPABASE-SETUP.md](docs/SUPABASE-SETUP.md)**
(buat proyek, jalankan migrasi + seed opsional, buat akun admin/kasir,
`bootstrap_admin.sql`, isi `.env.local`, checklist verifikasi,
troubleshooting).

## Fitur

- **Katalog publik**: beranda, daftar produk, pencarian nama/merek/SKU,
  filter kategori/ukuran/kondisi/rentang harga, sortir, pagination 24,
  detail produk per SKU, info toko, tombol WhatsApp berpesan otomatis.
  Hanya produk berstatus tersedia yang tampil.
- **Login staf** dengan penjaga rute per peran; akun nonaktif ditolak.
- **Administrator**: dashboard, CRUD produk (SKU otomatis `TL-000123`, foto
  unggahan terkompresi maks 5 dengan foto utama, catatan cacat wajib untuk
  kondisi Ada Cacat Ringan), CRUD kategori, penyesuaian stok beralasan +
  riwayat mutasi, kelola pengguna, pengaturan toko, log audit.
- **Kasir**: pencarian SKU/nama, keranjang berbatas stok, diskon persen/Rp
  (kasir maks 10%), tunai/QRIS/transfer, kembalian, anti klik-ganda
  (idempotency), struk siap cetak.
- **Transaksi**: riwayat (kasir hanya miliknya, admin semua), detail,
  pembatalan oleh admin beralasan maks 7 hari yang mengembalikan stok.
- **Laporan admin**: periode hari ini/7 hari/bulan ini/rentang, omzet,
  transaksi, item terjual, rata-rata, per metode pembayaran, per kategori,
  produk terlaris, tren harian, laba kotor (khusus admin), persediaan,
  ekspor CSV.
- Harga modal tidak tampil untuk kasir/publik di tampilan mana pun.
- Antarmuka Bahasa Indonesia, format Rupiah, responsif mobile-first.

## Struktur folder

```text
src/
  components/ui.tsx     komponen UI bersama (kartu produk, modal, badge, dll.)
  data/seed.ts          data contoh mode demo
  lib/core.ts           logika bisnis murni (penjualan, pembatalan, laporan)
  lib/format.ts         format Rupiah/tanggal, placeholder & kompresi foto
  lib/supabase.ts       klien Supabase (aktif hanya bila .env.local terisi)
  lib/supabaseData.ts   lapisan data Supabase (muat data, CRUD, RPC, storage)
  lib/mappers.ts        pemetaan baris Supabase <-> tipe aplikasi + pesan galat
  pages/Public.tsx      beranda, katalog, detail, info toko, login
  pages/Admin.tsx       dashboard, produk, kategori, stok, pengguna, pengaturan, audit
  pages/Pos.tsx         kasir, riwayat & detail transaksi, struk
  pages/Reports.tsx     laporan dan ekspor CSV
  store/store.tsx       store dua mode: demo lokal / Supabase + sesi login
  types.ts              tipe data bersama
  App.tsx               layout, navigasi, rute, penjaga peran
supabase/
  migrations/           skema SQL, RLS, view, RPC, trigger profil, storage
  seed.sql              kategori, pengaturan, produk contoh (opsional)
  bootstrap_admin.sql   jadikan akun tertentu administrator pertama
tests/                  tes logika inti + mapper Supabase (npm test)
docs/PRD-ThriftLoop.md  dokumen kebutuhan produk
docs/SUPABASE-SETUP.md  panduan menyambungkan ke Supabase
```

## Status dan keterbatasan (jujur)

- ✅ Aplikasi lengkap dalam dua mode; `npm run build` dan `npm test`
  (tes logika inti + mapper) lulus, mode demo terverifikasi jalan.
- ✅ Data layer Supabase tersambung penuh di kode: auth + peran `profiles`,
  katalog publik, CRUD produk/kategori, stok, kasir RPC, pembatalan,
  laporan, foto Storage, log audit. Kontrak frontend↔SQL (nama
  tabel/view/RPC/parameter) ditelusuri manual terhadap berkas migrasi.
- ⚠️ Jalur Supabase **belum teruji ke proyek Supabase nyata** karena belum
  ada proyek/kredensialnya; verifikasi pertamanya adalah checklist di
  [docs/SUPABASE-SETUP.md](docs/SUPABASE-SETUP.md) setelah setup dilakukan.
- ⚠️ Data toko contoh masih contoh; nama/profil toko mitra dan bukti
  lapangan masih perlu dilengkapi kelompok (PRD Bab 16).
- Impor produk massal CSV (FR-23, prioritas Could) belum dikerjakan.
