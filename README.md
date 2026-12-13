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

## Akun demo

| Peran | Email | Kata sandi |
|---|---|---|
| Administrator | `admin@thriftloop.id` | `admin123` |
| Kasir | `kasir@thriftloop.id` | `kasir123` |
| Kasir nonaktif (contoh penolakan) | `nonaktif@thriftloop.id` | `kasir123` |

## Mode demo lokal vs Supabase

**Mode demo lokal (bawaan).** Tanpa konfigurasi apa pun aplikasi langsung
jalan dengan data contoh (18 produk, kategori, transaksi beberapa hari
terakhir, pengaturan toko contoh). Seluruh data tersimpan di `localStorage`
peramban, jadi perubahan hanya ada di peramban itu. Data contoh dapat
dikembalikan lewat menu **Pengaturan → Reset Data Demo**.

Mode ini untuk demo dan pengembangan tampilan/logika. Kata sandi akun demo
tersimpan apa adanya di peramban — **jangan pakai mode ini untuk data toko
sebenarnya**.

**Mode Supabase (belum terhubung penuh).** Skema database lengkap sudah
disediakan, tetapi data layer aplikasi saat ini masih memakai penyimpanan
lokal. Mengisi `.env` saja belum memindahkan data ke Supabase; langkah
penyambungan data layer masih perlu dikerjakan (lihat "Status" di bawah).

### Menyiapkan Supabase

1. Buat proyek di [supabase.com](https://supabase.com).
2. Jalankan migrasi `supabase/migrations/20261213000000_init_thriftloop.sql`
   lewat SQL Editor, atau `supabase db push` bila memakai Supabase CLI.
   Migrasi membuat 9 tabel (profiles, categories, products, product_images,
   stock_movements, transactions, transaction_items, store_settings,
   audit_logs), enum, indeks, RLS per peran, view produk tanpa `cost_price`,
   RPC `create_sale` / `cancel_sale` / `adjust_stock`, serta bucket Storage
   `product-images`.
3. Jalankan `supabase/seed.sql` untuk kategori dan pengaturan toko awal.
4. Buat akun staf di **Authentication → Users**, lalu tambahkan baris
   `profiles` untuk tiap akun (contoh SQL ada di `supabase/seed.sql`).
   Peran `admin` untuk administrator, `cashier` untuk kasir.
5. Salin `.env.example` menjadi `.env` dan isi dari
   **Project Settings → API**:

   ```env
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon key>
   ```

   Kunci `service_role` tidak boleh masuk frontend atau repositori.
6. Ganti data layer `src/store` agar membaca/menulis ke Supabase
   (katalog dari view `public_products`, kasir lewat RPC `create_sale`,
   pembatalan lewat `cancel_sale`, foto ke bucket `product-images`).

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
  lib/supabase.ts       klien Supabase (aktif hanya bila .env terisi)
  pages/Public.tsx      beranda, katalog, detail, info toko, login
  pages/Admin.tsx       dashboard, produk, kategori, stok, pengguna, pengaturan, audit
  pages/Pos.tsx         kasir, riwayat & detail transaksi, struk
  pages/Reports.tsx     laporan dan ekspor CSV
  store/store.tsx       data layer lokal (localStorage) + sesi login
  types.ts              tipe data bersama
  App.tsx               layout, navigasi, rute, penjaga peran
supabase/
  migrations/           skema SQL, RLS, view, RPC, storage
  seed.sql              kategori dan pengaturan awal
tests/core.test.ts      tes logika inti (npm test)
docs/PRD-ThriftLoop.md  dokumen kebutuhan produk
```

## Status dan keterbatasan (jujur)

- ✅ Aplikasi lengkap dan dapat didemokan dalam mode lokal; `npm run build`
  dan `npm test` (10 tes logika) lulus.
- ⚠️ Data layer Supabase **belum tersambung**: skema, RLS, dan RPC sudah
  siap di `supabase/`, klien di `src/lib/supabase.ts` sudah ada, tetapi
  aplikasi masih membaca/menulis `localStorage`. Ini pekerjaan lanjutan
  yang terencana di PRD (Bab 8 dan 13).
- ⚠️ Data toko pada mode demo adalah contoh; nama/profil toko mitra dan
  bukti lapangan masih perlu dilengkapi kelompok (PRD Bab 16).
- Impor produk massal CSV (FR-23, prioritas Could) belum dikerjakan.
