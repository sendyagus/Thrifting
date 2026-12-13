# Panduan Menyambungkan ThriftLoop ke Supabase

Panduan ini untuk Windows + VS Code. Setelah selesai, aplikasi berhenti
memakai data contoh lokal dan memakai database Supabase yang sama untuk semua
perangkat: katalog publik, login staf, produk, stok, kasir, transaksi, dan
laporan tersimpan di Supabase.

Waktu yang dibutuhkan kira-kira 15–30 menit. Anda memerlukan akun
[supabase.com](https://supabase.com) (paket gratis cukup untuk awal).

## Bagaimana mode aplikasi ditentukan

| Keadaan `.env.local` | Mode | Tanda di aplikasi |
|---|---|---|
| `VITE_SUPABASE_URL` atau `VITE_SUPABASE_ANON_KEY` kosong | Mode Demo (data contoh di peramban) | Banner kuning **Mode Demo** |
| Keduanya terisi | Mode Supabase | Banner hijau **Terhubung Supabase** |

Akun demo (`admin@thriftloop.id` / `admin123`) hanya berlaku di Mode Demo.
Di Mode Supabase Anda login dengan akun yang dibuat di dashboard Supabase.

## Langkah 1 — Buat proyek Supabase

1. Masuk ke [supabase.com](https://supabase.com), klik **New project**.
2. Isi nama proyek, misalnya `thriftloop`, buat kata sandi database
   (simpan baik-baik; kata sandi ini **tidak** dipakai aplikasi), pilih
   region terdekat (misalnya Singapore), lalu buat proyek.
3. Tunggu sampai proyek selesai disiapkan.

## Langkah 2 — Jalankan migrasi database

1. Di dashboard proyek, buka menu **SQL Editor** → **New query**.
2. Buka berkas `supabase/migrations/20261213000000_init_thriftloop.sql`
   dari repo ini, salin **seluruh** isinya, tempel ke SQL Editor, klik **Run**.
3. Pastikan tidak ada pesan galat. Migrasi ini membuat 9 tabel, kebijakan
   keamanan per peran (RLS), view katalog tanpa harga modal, fungsi transaksi
   atomik (`create_sale`, `cancel_sale`, `adjust_stock`), trigger profil
   otomatis untuk akun staf baru, dan bucket Storage `product-images`.

> Migrasi dirancang dijalankan **sekali** pada proyek baru. Bila Anda
> menjalankannya lagi dan muncul galat "already exists", itu wajar; jangan
> menghapus tabel yang sudah berisi data.

## Langkah 3 — (Opsional) Isi data contoh

Agar katalog langsung terlihat saat pertama dicoba:

1. SQL Editor → **New query**.
2. Salin isi `supabase/seed.sql`, tempel, klik **Run**.
3. Hasilnya: 6 kategori final (Sepatu, Hoodie & Crewneck, Celana & Denim,
   Jaket, Kemeja, Aksesoris), pengaturan toko contoh, dan 26 produk dummy
   berfoto internet (Pexels) berlabel "(Contoh)". Produk contoh dapat
   diarsipkan dari menu Produk setelah data toko asli masuk. Berkas ini aman
   dijalankan ulang; bila seed versi lama sudah pernah dijalankan, produk
   dummy lama dipetakan ke kategori final dan dummy dress/rok dihapus.

## Langkah 4 — Buat akun administrator dan kasir

1. Di dashboard, buka **Authentication → Users → Add user → Create new user**.
2. Buat akun administrator, misalnya email Anda sendiri + kata sandi yang
   kuat. Centang **Auto Confirm User** bila pilihan itu tersedia.
3. Buat juga akun kasir dengan cara yang sama.
4. Setiap akun baru otomatis mendapat baris di tabel `profiles` dengan peran
   **Kasir** (lewat trigger pada migrasi).

## Langkah 5 — Jadikan akun pertama administrator

1. Buka berkas `supabase/bootstrap_admin.sql`.
2. Ganti `'admin@contoh.id'` dengan email akun administrator dari Langkah 4.
3. Salin seluruh isi berkas ke SQL Editor, klik **Run**.
4. Hasil query terakhir harus menampilkan akun Anda dengan `role = admin`.

Sesudah ini, perubahan peran dan status aktif staf cukup dilakukan dari menu
**Pengguna** di aplikasi. Akun staf baru tetap dibuat lewat dashboard
Supabase, karena pembuatan akun memerlukan kunci rahasia server yang tidak
boleh ada di aplikasi web.

## Langkah 6 — Isi `.env.local`

1. Di dashboard, buka **Project Settings → API**. Catat **Project URL** dan
   **anon public key**.
2. Di folder proyek ThriftLoop, salin `.env.example` menjadi `.env.local`
   (di VS Code: klik kanan `.env.example` → Copy, Paste, ganti nama), atau
   lewat PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Isi `.env.local`:

   ```env
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon public key>
   ```

4. **Jangan** memakai `service_role` key di sini. Kunci itu melewati semua
   keamanan database dan tidak boleh masuk aplikasi web atau repositori.
   `.env.local` sudah masuk `.gitignore`, jadi tidak akan ter-commit.

## Langkah 7 — Jalankan aplikasi

```powershell
npm install
npm run dev
```

Buka `http://localhost:5173`. Banner di atas halaman harus berubah menjadi
hijau **Terhubung Supabase**. Bila dev server sudah berjalan sebelum
`.env.local` diisi, hentikan dengan `Ctrl+C` lalu jalankan lagi, karena Vite
hanya membaca berkas env saat start.

## Checklist verifikasi

- [ ] Banner hijau **Terhubung Supabase** tampil, bukan Mode Demo.
- [ ] Katalog menampilkan produk contoh dari seed (bila Langkah 3 dijalankan),
      tanpa login.
- [ ] Login dengan akun administrator dari Langkah 4 berhasil dan menu
      Dashboard/Produk/Laporan muncul.
- [ ] Tambah produk baru dengan foto dari menu Produk; produk tampil di
      katalog dan fotonya termuat (foto tersimpan di Storage
      `product-images`).
- [ ] Login sebagai kasir: menu administrator tidak muncul, harga modal
      tidak terlihat di mana pun.
- [ ] Buat transaksi di menu Kasir; stok produk berkurang dan produk habis
      hilang dari katalog.
- [ ] Laporan (akun admin) menampilkan omzet transaksi tersebut.
- [ ] Buka aplikasi di peramban/perangkat lain: data yang sama terlihat
      (bukti data sudah di Supabase, bukan lagi di peramban).

## Troubleshooting

**Banner masih Mode Demo.**
`.env.local` belum ada, namanya salah (misalnya `.env.local.txt`), isinya
kosong, atau dev server belum di-restart setelah env diisi. Periksa nama
variabel persis `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.

**"Tabel Supabase belum dibuat".**
Migrasi Langkah 2 belum dijalankan atau gagal di tengah. Jalankan ulang
seluruh berkas migrasi di SQL Editor dan baca pesan galat pertamanya.

**"Email atau kata sandi salah" padahal yakin benar.**
Akun demo lokal tidak berlaku di Mode Supabase. Pakai akun dari
Authentication → Users. Bila akun baru dibuat tanpa Auto Confirm, konfirmasi
dulu dari dashboard.

**Login berhasil tetapi menu administrator tidak muncul.**
Akun Anda masih berperan Kasir. Jalankan Langkah 5 dengan email yang benar,
lalu logout dan login lagi.

**"Profil staf untuk akun ini belum ada".**
Trigger profil belum terpasang (migrasi lama) atau akun dibuat sebelum
migrasi dijalankan tanpa backfill. Jalankan migrasi terbaru, atau jalankan
`supabase/bootstrap_admin.sql` untuk akun admin; akun kasir dapat dibuatkan
profilnya dengan query serupa (ganti `role` menjadi `'cashier'`).

**Foto produk gagal diunggah / bucket tidak ditemukan.**
Bucket `product-images` dibuat oleh bagian akhir migrasi. Periksa di
dashboard menu **Storage**; bila belum ada, buat bucket publik bernama
`product-images`, lalu jalankan ulang bagian policy storage pada migrasi.

**Data lama mode demo hilang.**
Tidak hilang, hanya tidak dipakai di Mode Supabase; data demo tetap ada di
localStorage peramban. Kosongkan `.env.local` dan restart dev server untuk
kembali ke Mode Demo.

## Keamanan singkat

- Anon key aman ditaruh di aplikasi web karena seluruh tabel dilindungi RLS:
  publik hanya membaca katalog tanpa harga modal, kasir hanya membaca
  transaksinya sendiri, harga modal dan laporan laba hanya untuk admin.
- Service role key tidak pernah dipakai aplikasi ini.
- Ganti kata sandi akun staf contoh/awal dan jangan membagikan akun admin
  ke kasir; buat akun per orang agar log audit dan riwayat kasir jelas.
