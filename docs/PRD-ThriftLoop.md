# Product Requirements Document (PRD)

## ThriftLoop — Website Katalog dan Manajemen Toko Thrift

| Komponen | Keterangan |
|---|---|
| Kelompok | Team Excellence |
| Kelas | IF 24 CDx |
| Ketua kelompok | Ajaya Haposan Firdaus (24312099) |
| Anggota | Sendy Agus Priyanto (24312087), Destya Na'ilah Nabil (24312079), Robbi Akrima Kurniawan (24312259), Muhammad Andriansyah (24312035), Alle Naufal Falih (23312128), Elfy Putri Patricia Br. Sitohang (24312105) |
| Program studi | Informatika, Fakultas Teknik dan Ilmu Komputer |
| Institusi | Universitas Teknokrat Indonesia |
| Versi dokumen | 1.0 |
| Tanggal | 13 Desember 2026 |
| Status | Draft siap bangun, dengan asumsi terbuka pada Bab 16 |
| Dokumen sumber | Inisiasi Proyek dan Analisis Kelayakan ThriftLoop (Team Excellence, 2026) |

### Cara membaca dokumen ini

- **Keputusan** berarti pilihan produk yang ditetapkan dalam PRD ini agar pengembangan dapat dimulai tanpa menunggu semua jawaban dari toko.
- **Asumsi** berarti dugaan kerja yang dipakai sebagai nilai bawaan (default). Asumsi dapat diubah sebelum atau selama pengembangan tanpa mengubah arsitektur secara mendasar.
- **[PERLU KONFIRMASI]** berarti informasi yang wajib ditanyakan kepada pengelola toko. Daftar lengkapnya ada di Bab 16, lengkap dengan nilai bawaan yang dipakai selama belum ada jawaban.
- Kode **FR** adalah kebutuhan fungsional, **BR** aturan bisnis, **NFR** kebutuhan nonfungsional, dan **TC** kasus uji. Kode-kode ini dipakai untuk penelusuran (traceability) di Lampiran A.

### Riwayat versi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 0.1 | 2026 | Dokumen inisiasi proyek dan analisis kelayakan |
| 1.0 | 13 Desember 2026 | PRD lengkap: keputusan produk, kebutuhan fungsional rinci, aturan bisnis, model data, arsitektur, rencana pengujian, jadwal, dan risiko |

### Persetujuan

| Pihak | Nama | Tanda tangan | Tanggal |
|---|---|---|---|
| Ketua kelompok | Ajaya Haposan Firdaus |  |  |
| Pengelola toko mitra | [PERLU KONFIRMASI] |  |  |
| Dosen pengampu | [PERLU KONFIRMASI] |  |  |

---

## 1. Ringkasan Produk

### 1.1 Latar belakang dan masalah

ThriftLoop adalah website untuk toko thrift (pakaian bekas layak pakai) yang menggabungkan dua sisi dalam satu sistem:

1. **Katalog publik** agar pelanggan dapat melihat foto, harga, ukuran, kondisi, dan ketersediaan pakaian sebelum datang ke toko, tanpa perlu login.
2. **Sistem internal** agar pengelola dan kasir dapat mengelola produk, memantau stok, mencatat transaksi penjualan langsung di toko, dan melihat laporan penjualan.

Pembelian dan pembayaran tetap dilakukan langsung di toko. ThriftLoop bukan marketplace dan tidak menyediakan checkout.

Masalah yang hendak diselesaikan, berdasarkan dokumen inisiasi:

| No. | Masalah | Dampak |
|---|---|---|
| M-1 | Informasi harga, kondisi, dan ketersediaan produk sulit diperbarui karena data belum terpusat | Pelanggan berpotensi menerima informasi yang tidak sesuai kondisi sebenarnya |
| M-2 | Stok belum terpantau terstruktur dan belum terhubung dengan penjualan | Barang terjual berpotensi masih tercatat tersedia; staf harus memeriksa ulang |
| M-3 | Penjualan dan pendapatan dicatat serta dihitung manual | Rekap lambat dan rawan kesalahan pencatatan/perhitungan |
| M-4 | Pelanggan belum dapat melihat koleksi sebelum datang | Pelanggan harus datang atau bertanya dulu untuk mengetahui koleksi |

**Status bukti:** keempat masalah di atas masih berupa hipotesis dari dokumen awal. Bukti lapangan berupa hasil observasi dan wawancara dengan pengelola toko belum dilampirkan, dan nama serta profil toko mitra belum dilengkapi. PRD ini tetap dapat dipakai untuk mulai membangun karena keputusan produknya dirancang tidak bergantung pada jawaban toko, tetapi validasi lapangan tetap wajib dilakukan sebelum rilis (lihat Bab 16).

### 1.2 Tujuan dan metrik keberhasilan

Tujuan umum: membantu digitalisasi pengelolaan toko thrift melalui katalog produk dan sistem operasional yang terintegrasi, sekaligus mendukung SDG 8 (Pekerjaan Layak dan Pertumbuhan Ekonomi), khususnya Target 8.3 tentang kewirausahaan dan pertumbuhan UMKM. Pemakaian ulang pakaian juga relevan dengan SDG 12 (Konsumsi dan Produksi yang Bertanggung Jawab).

Keberhasilan diukur dengan indikator berikut. Nilai awal (baseline) diisi setelah observasi toko; target di bawah adalah target awal yang disesuaikan setelah baseline diketahui.

| Indikator | Cara mengukur | Target awal |
|---|---|---|
| Akurasi katalog | Sampel produk tampil di katalog dibandingkan stok fisik | Minimal 95% akurat |
| Selisih stok | Jumlah item selisih saat stok opname bulanan | Turun minimal 50% dari baseline |
| Waktu rekap penjualan | Waktu membuat laporan penjualan satu bulan | Dari hitungan jam/manual menjadi di bawah 5 menit |
| Waktu transaksi kasir | Rata-rata waktu mencatat satu transaksi di sistem | Di bawah 2 menit per transaksi |
| Adopsi staf | Persentase transaksi toko yang tercatat di sistem | Minimal 90% setelah masa pelatihan |
| Kunjungan katalog | Jumlah kunjungan halaman katalog per bulan | Tercatat dan dilaporkan; target ditetapkan setelah bulan pertama |
| Klik tanya WhatsApp | Jumlah klik tombol tanya produk | Tercatat sebagai indikator minat pelanggan |
| Transaksi tercatat digital | Jumlah transaksi per bulan di sistem (indikator SDG 8.3) | Meningkat atau stabil tercatat penuh |

### 1.3 Ruang lingkup

**Termasuk dalam versi awal (MVP):**

- Katalog publik: daftar produk, pencarian, penyaringan, pengurutan, halaman detail, info toko, tombol tanya via WhatsApp.
- Login staf dengan dua peran: administrator dan kasir.
- Manajemen produk dan kategori, termasuk unggah foto.
- Pengelolaan stok dan riwayat mutasi stok.
- Kasir penjualan langsung: keranjang, diskon terbatas, pencatatan metode pembayaran, struk.
- Pengurangan stok otomatis dan atomik setelah penjualan.
- Riwayat transaksi dan pembatalan transaksi oleh administrator.
- Laporan penjualan dan persediaan per periode, ekspor CSV.
- Pengaturan profil toko dan log audit.

**Di luar ruang lingkup versi awal:**

- Pemesanan online, keranjang belanja pelanggan, checkout, pembayaran online/payment gateway.
- Pengiriman, integrasi marketplace, rekomendasi berbasis AI.
- Program loyalitas, kupon pelanggan, dan akun pelanggan.
- Aplikasi mobile native (website responsif adalah penggantinya).
- Akuntansi lengkap (jurnal, neraca, pajak). Laporan ThriftLoop adalah laporan operasional penjualan, bukan laporan keuangan resmi.

### 1.4 Prioritas fitur (MoSCoW)

| Prioritas | Fitur |
|---|---|
| Must have | Katalog + pencarian/filter, login dan hak akses, CRUD produk dan kategori, stok dan mutasi, kasir dengan pengurangan stok atomik, riwayat transaksi, laporan dasar, pengaturan toko |
| Should have | Pembatalan transaksi, ekspor CSV, tombol WhatsApp, log audit, cetak struk |
| Could have | Impor produk massal via CSV, label kode produk siap cetak, grafik tren penjualan, statistik klik WhatsApp |
| Won't have (versi ini) | Checkout, pembayaran online, pengiriman, marketplace, AI, akun pelanggan |

Apabila jadwal tertekan, fitur Could have ditunda terlebih dahulu. Fitur Must have tidak boleh dikurangi karena merupakan inti penyelesaian masalah M-1 sampai M-4.

---

## 2. Pengguna dan Hak Akses

### 2.1 Peran pengguna

| Peran | Deskripsi | Kebutuhan utama |
|---|---|---|
| Pelanggan (publik) | Pengunjung website tanpa akun | Melihat katalog, mencari produk, mengetahui harga/ukuran/kondisi/ketersediaan, menghubungi toko |
| Administrator | Pemilik atau pengelola toko | Mengelola produk, kategori, stok, harga, pengguna, laporan, dan pembatalan |
| Kasir | Staf yang melayani penjualan langsung | Mencatat transaksi dengan cepat dan benar, melihat stok dan riwayat penjualan sendiri |
| Tim pengembang | Kelompok Team Excellence | Membangun, menguji, dan mendokumentasikan sistem |
| Dosen pengampu | Penilai akademik | Kesesuaian proyek dengan tugas, kualitas analisis, kaitan SDG, kontribusi anggota |

### 2.2 Matriks hak akses

Tanda centang berarti diizinkan. Matriks ini adalah keputusan PRD dan harus ditegakkan di sisi server/database (Row Level Security Supabase), bukan hanya disembunyikan di tampilan.

| Kemampuan | Publik | Kasir | Administrator |
|---|:---:|:---:|:---:|
| Melihat katalog dan detail produk tersedia | ✓ | ✓ | ✓ |
| Melihat info toko dan tombol WhatsApp | ✓ | ✓ | ✓ |
| Login ke area staf |  | ✓ | ✓ |
| Melihat daftar produk internal (termasuk terjual/arsip) |  | ✓ | ✓ |
| Menambah, mengubah, mengarsipkan produk |  |  | ✓ |
| Mengelola kategori |  |  | ✓ |
| Melihat harga modal dan laba kotor |  |  | ✓ |
| Penyesuaian stok manual (rusak, hilang, koreksi) |  |  | ✓ |
| Membuat transaksi penjualan |  | ✓ | ✓ |
| Memberi diskon sampai 10% |  | ✓ | ✓ |
| Memberi diskon di atas 10% |  |  | ✓ |
| Melihat riwayat transaksi |  | Transaksi sendiri | Semua |
| Membatalkan transaksi |  |  | ✓ |
| Melihat laporan penjualan dan persediaan |  | Ringkasan hari ini | Semua periode |
| Ekspor laporan CSV |  |  | ✓ |
| Mengelola akun staf dan peran |  |  | ✓ |
| Mengubah pengaturan toko |  |  | ✓ |
| Melihat log audit |  |  | ✓ |

### 2.3 Persona ringkas

- **Pelanggan:** umumnya memakai ponsel, ingin cepat tahu apakah ada pakaian yang cocok (ukuran, harga, kondisi) sebelum berangkat ke toko. Tidak mau membuat akun.
- **Kasir:** bekerja saat ada antrean, butuh alur transaksi sesedikit mungkin langkahnya, pencarian produk berdasarkan kode, dan perhitungan kembalian otomatis.
- **Administrator/pengelola:** memakai ponsel atau komputer, butuh menambah produk baru dengan foto secara cepat dan melihat omzet tanpa menghitung manual.

---

## 3. Keputusan Produk Kunci

Keputusan berikut ditetapkan agar tim dapat langsung merancang database dan tampilan. Setiap keputusan disertai alasan dan titik konfirmasinya.

| No. | Keputusan | Alasan |
|---|---|---|
| KP-1 | **Model produk hibrida.** Setiap record produk mewakili satu item dengan kode unik (SKU) dan stok bawaan 1, karena pakaian thrift umumnya unik. Stok boleh lebih dari 1 hanya untuk barang yang benar-benar identik (misalnya kaos polos sejenis). Barang serupa tetapi beda ukuran/kondisi dibuat sebagai record terpisah. | Menyesuaikan sifat thrift tanpa menghilangkan kemampuan stok kuantitas dari dokumen awal |
| KP-2 | **Siklus hidup produk:** Draft → Tersedia → Terjual (stok habis) atau Diarsipkan. Hanya status Tersedia yang tampil di katalog publik. | Mencegah produk belum siap atau sudah terjual tampil ke pelanggan |
| KP-3 | **Tidak ada fitur keep/reservasi.** Pelanggan yang berminat diarahkan ke tombol WhatsApp dengan pesan otomatis berisi nama dan kode produk. Ketersediaan mengikuti siapa yang membeli lebih dulu di toko. | Reservasi menambah kompleksitas dan risiko barang tertahan; WhatsApp adalah jembatan paling sederhana |
| KP-4 | **Pembayaran dicatat, tidak diproses.** Metode pembayaran yang dicatat: tunai, QRIS, dan transfer. Sistem menghitung kembalian untuk tunai, tetapi tidak terhubung ke payment gateway. | Sesuai batasan ruang lingkup; toko tetap menerima pembayaran dengan caranya sendiri |
| KP-5 | **Diskon per transaksi.** Kasir boleh memberi diskon maksimal 10%, administrator tanpa batas. Diskon dicatat dalam rupiah dan persen. | Memberi keluwesan promosi sambil membatasi risiko penyalahgunaan |
| KP-6 | **Pembatalan hanya oleh administrator**, wajib disertai alasan, maksimal 7 hari setelah transaksi, dan stok dikembalikan otomatis. Retur/tukar barang ditangani sebagai pembatalan transaksi lama ditambah transaksi baru. | Menjaga integritas data dan menyederhanakan alur retur di versi awal |
| KP-7 | **Harga modal bersifat opsional dan rahasia.** Hanya administrator yang dapat mengisi dan melihatnya; laporan laba kotor hanya untuk administrator. Harga modal tidak pernah tampil di katalog maupun akun kasir. | Dokumen awal menyebut harga modal sebagai data internal yang harus dilindungi |
| KP-8 | **Struk berupa tampilan siap cetak** dari browser (ukuran kertas bebas, termasuk printer thermal bila tersedia), berisi kode transaksi, item, total, pembayaran, dan kembalian. | Tidak mewajibkan perangkat khusus |
| KP-9 | **Satu toko, satu lokasi.** Sistem tidak mendukung multi-cabang di versi awal. | Menjaga kompleksitas sesuai skala proyek |
| KP-10 | **Bahasa antarmuka Bahasa Indonesia**, mata uang Rupiah (IDR), zona waktu Asia/Jakarta (WIB) untuk seluruh laporan. | Sesuai konteks pengguna |

---

## 4. Alur Pengguna Utama

### 4.1 Pelanggan melihat katalog

1. Pelanggan membuka halaman utama, melihat info singkat toko dan produk terbaru.
2. Pelanggan mencari berdasarkan kata kunci atau menyaring berdasarkan kategori, ukuran, kondisi, dan rentang harga.
3. Pelanggan membuka detail produk: foto, harga, ukuran, kondisi, catatan cacat bila ada, dan status ketersediaan.
4. Pelanggan menekan tombol WhatsApp untuk bertanya, atau datang langsung ke toko untuk membeli.

### 4.2 Administrator menambah produk

1. Administrator login, membuka menu Produk, menekan Tambah Produk.
2. Administrator mengisi nama, kategori, ukuran, kondisi, harga jual, harga modal (opsional), stok, dan mengunggah foto.
3. Sistem membuat SKU otomatis, menyimpan produk sebagai Draft atau langsung Tersedia sesuai pilihan.
4. Produk berstatus Tersedia langsung tampil di katalog publik.

### 4.3 Kasir mencatat penjualan

1. Kasir login dan membuka menu Kasir.
2. Kasir mencari produk berdasarkan SKU atau nama, lalu menambahkannya ke keranjang.
3. Kasir mengatur jumlah, memberi diskon bila perlu (maksimal 10%).
4. Kasir memilih metode pembayaran dan memasukkan uang diterima untuk tunai; sistem menampilkan kembalian.
5. Kasir menekan Simpan Transaksi. Sistem menyimpan transaksi dan mengurangi stok sebagai satu kesatuan (atomik).
6. Sistem menampilkan struk siap cetak dan mengosongkan keranjang.

### 4.4 Administrator membatalkan transaksi

1. Administrator membuka Riwayat Transaksi dan memilih transaksi.
2. Administrator menekan Batalkan, mengisi alasan, dan mengonfirmasi.
3. Sistem menandai transaksi sebagai Dibatalkan, mengembalikan stok, dan mencatatnya di log audit serta mutasi stok.

### 4.5 Administrator melihat laporan

1. Administrator membuka menu Laporan dan memilih periode (hari ini, minggu ini, bulan ini, atau rentang tanggal).
2. Sistem menampilkan omzet, jumlah transaksi, item terjual, rincian metode pembayaran, kategori terlaris, dan laba kotor.
3. Administrator dapat mengunduh laporan sebagai CSV.

---

## 5. Kebutuhan Fungsional

Setiap modul disertai kriteria penerimaan (acceptance criteria) yang menjadi dasar pengujian di Bab 12.

### 5.1 Katalog publik

| Kode | Kebutuhan | Prioritas |
|---|---|---|
| FR-01 | Halaman utama menampilkan nama toko, deskripsi singkat, jam buka, alamat, dan produk tersedia terbaru | Must |
| FR-02 | Daftar produk menampilkan foto utama, nama, harga, ukuran, kondisi, dan label ketersediaan | Must |
| FR-03 | Pencarian berdasarkan kata kunci nama, merek, atau SKU | Must |
| FR-04 | Penyaringan berdasarkan kategori, ukuran, kondisi, dan rentang harga; penyaring dapat digabungkan dan dihapus | Must |
| FR-05 | Pengurutan: terbaru, harga terendah, harga tertinggi | Must |
| FR-06 | Daftar produk dimuat bertahap, 24 produk per halaman (pagination atau tombol muat lagi) | Must |
| FR-07 | Halaman detail menampilkan galeri foto, deskripsi, ukuran, kondisi, catatan cacat, harga, ketersediaan, dan produk terkait sekategori | Must |
| FR-08 | Tombol WhatsApp pada detail produk membuka WhatsApp dengan pesan otomatis berisi nama dan kode produk | Should |
| FR-09 | Produk berstatus Draft, Terjual, atau Diarsipkan tidak tampil di katalog | Must |
| FR-10 | Keadaan kosong (tidak ada hasil), memuat (loading), dan galat ditampilkan dengan pesan yang jelas | Must |

Kriteria penerimaan:

- Pelanggan tanpa login dapat membuka katalog dan detail produk.
- Hasil penyaringan hanya menampilkan produk yang memenuhi semua penyaring aktif dan berstatus Tersedia.
- Produk yang baru terjual tidak lagi muncul di katalog setelah transaksi tersimpan.
- Harga tampil dalam format Rupiah, misalnya Rp45.000.

### 5.2 Autentikasi dan pengguna

| Kode | Kebutuhan | Prioritas |
|---|---|---|
| FR-11 | Login staf dengan email dan kata sandi melalui Supabase Auth | Must |
| FR-12 | Setelah login, pengguna diarahkan sesuai peran: administrator ke dashboard admin, kasir ke halaman kasir | Must |
| FR-13 | Logout mengakhiri sesi; halaman staf tidak dapat dibuka tanpa login | Must |
| FR-14 | Administrator dapat membuat, menonaktifkan, dan mengubah peran akun staf | Must |
| FR-15 | Akun nonaktif tidak dapat login dan sesinya ditolak | Must |
| FR-16 | Lupa kata sandi melalui tautan reset email Supabase, atau direset administrator | Should |

Kriteria penerimaan:

- Kredensial salah menampilkan pesan galat umum tanpa membocorkan apakah email terdaftar.
- Kasir yang membuka URL halaman administrator ditolak dan diarahkan kembali, dan penolakan yang sama berlaku pada permintaan data ke server.
- Setiap akun staf memiliki nama tampil yang tercatat sebagai pelaku transaksi dan mutasi stok.

### 5.3 Manajemen produk dan kategori

| Kode | Kebutuhan | Prioritas |
|---|---|---|
| FR-17 | Administrator dapat menambah, mengubah, dan mengarsipkan produk; produk yang pernah terjual tidak dapat dihapus permanen | Must |
| FR-18 | Atribut produk: SKU (otomatis), nama, kategori, merek, ukuran, warna, kondisi, catatan cacat, deskripsi, harga jual, harga modal (opsional), stok, status | Must |
| FR-19 | Kondisi produk memakai skala tetap: Seperti Baru, Sangat Baik, Baik, Ada Cacat Ringan; catatan cacat wajib diisi bila memilih Ada Cacat Ringan | Must |
| FR-20 | Unggah foto maksimal 5 per produk; foto dikompresi di sisi klien sebelum unggah; satu foto ditetapkan sebagai foto utama | Must |
| FR-21 | Administrator dapat menambah, mengubah, mengurutkan, dan menonaktifkan kategori; kategori yang masih dipakai produk tidak dapat dihapus | Must |
| FR-22 | Daftar produk internal dapat dicari dan disaring berdasarkan status dan kategori, serta menampilkan stok dan harga modal (khusus administrator) | Must |
| FR-23 | Impor produk massal dari CSV dengan templat dan laporan baris yang gagal | Could |

Kriteria penerimaan:

- SKU bersifat unik dan tidak berubah setelah produk dibuat.
- Produk tanpa foto utama tidak dapat berstatus Tersedia.
- Mengarsipkan produk menghilangkannya dari katalog tetapi riwayat transaksinya tetap utuh.

### 5.4 Stok dan mutasi

| Kode | Kebutuhan | Prioritas |
|---|---|---|
| FR-24 | Stok berkurang otomatis setelah penjualan dan bertambah kembali setelah pembatalan | Must |
| FR-25 | Administrator dapat melakukan penyesuaian stok dengan alasan: restok, rusak, hilang, koreksi opname, lainnya | Must |
| FR-26 | Setiap perubahan stok tercatat sebagai mutasi: produk, jumlah perubahan, stok sebelum dan sesudah, alasan, pelaku, waktu | Must |
| FR-27 | Stok tidak dapat menjadi negatif dalam keadaan apa pun | Must |
| FR-28 | Produk dengan stok 0 otomatis berstatus Terjual; bila stok kembali di atas 0 karena pembatalan atau penyesuaian, status kembali Tersedia kecuali sedang Diarsipkan | Must |

Kriteria penerimaan:

- Riwayat mutasi suatu produk menjelaskan seluruh perubahan stoknya dari awal sampai sekarang.
- Penyesuaian stok tanpa alasan ditolak.

### 5.5 Kasir (penjualan langsung)

| Kode | Kebutuhan | Prioritas |
|---|---|---|
| FR-29 | Kasir dapat mencari produk tersedia berdasarkan SKU atau nama dan menambahkannya ke keranjang | Must |
| FR-30 | Keranjang menampilkan item, harga satuan, jumlah, subtotal per item, dan dapat diubah jumlahnya atau dihapus | Must |
| FR-31 | Jumlah item di keranjang tidak dapat melebihi stok tersedia | Must |
| FR-32 | Diskon transaksi dalam persen atau rupiah, dengan batas peran sesuai KP-5 | Must |
| FR-33 | Metode pembayaran: tunai, QRIS, transfer; untuk tunai sistem menghitung kembalian dan menolak uang diterima yang kurang dari total | Must |
| FR-34 | Penyimpanan transaksi dan pengurangan stok berjalan atomik; kegagalan di tengah proses membatalkan seluruhnya | Must |
| FR-35 | Penekanan tombol simpan berulang (klik ganda) tidak membuat transaksi ganda | Must |
| FR-36 | Setelah tersimpan, sistem menampilkan struk berisi kode transaksi, tanggal, kasir, item, diskon, total, pembayaran, dan kembalian, siap dicetak | Should |
| FR-37 | Harga dan nama produk pada transaksi disimpan sebagai salinan (snapshot) agar riwayat tidak berubah bila produk diubah kemudian | Must |

Kriteria penerimaan:

- Dua kasir yang menjual item terakhir yang sama secara bersamaan: hanya satu transaksi yang berhasil, transaksi lain ditolak dengan pesan stok tidak cukup.
- Total, diskon, dan kembalian terhitung benar untuk kombinasi item dan diskon yang diuji.
- Transaksi yang tersimpan langsung mengurangi stok dan menghilangkan item habis dari katalog.

### 5.6 Riwayat dan pembatalan transaksi

| Kode | Kebutuhan | Prioritas |
|---|---|---|
| FR-38 | Daftar transaksi dengan penyaring tanggal, kasir, metode pembayaran, dan status (Selesai/Dibatalkan) | Must |
| FR-39 | Detail transaksi menampilkan item, harga snapshot, diskon, total, pembayaran, kasir, dan waktu | Must |
| FR-40 | Administrator dapat membatalkan transaksi sesuai KP-6; pembatalan mengembalikan stok dan tercatat di mutasi serta log audit | Should |
| FR-41 | Transaksi yang sudah dibatalkan tidak dapat dibatalkan lagi dan tidak dihitung dalam laporan omzet | Must |

Kriteria penerimaan:

- Kasir hanya melihat transaksi yang dibuatnya sendiri; administrator melihat semua.
- Omzet laporan tidak memasukkan transaksi berstatus Dibatalkan.

### 5.7 Laporan dan dashboard

| Kode | Kebutuhan | Prioritas |
|---|---|---|
| FR-42 | Dashboard administrator: omzet hari ini dan bulan ini, jumlah transaksi, item tersedia, item terjual bulan ini | Must |
| FR-43 | Laporan periode pilihan: omzet, jumlah transaksi, item terjual, rata-rata nilai transaksi | Must |
| FR-44 | Rincian laporan: per metode pembayaran, per kategori, produk terlaris, dan tren harian dalam periode | Should |
| FR-45 | Laba kotor (total harga jual dikurangi total harga modal item terjual) khusus administrator; item tanpa harga modal ditandai dan dikeluarkan dari perhitungan laba dengan keterangan jumlahnya | Should |
| FR-46 | Laporan persediaan: jumlah item tersedia, terjual, dan diarsipkan, serta nilai stok berdasarkan harga jual | Must |
| FR-47 | Ekspor laporan ke CSV sesuai periode dan penyaring yang sedang tampil | Should |

Kriteria penerimaan:

- Angka laporan cocok dengan penjumlahan transaksi berstatus Selesai pada periode yang sama.
- Batas hari laporan mengikuti zona waktu Asia/Jakarta.

### 5.8 Pengaturan toko dan log audit

| Kode | Kebutuhan | Prioritas |
|---|---|---|
| FR-48 | Administrator dapat mengubah nama toko, deskripsi, alamat, jam buka, nomor WhatsApp, dan logo | Must |
| FR-49 | Perubahan pengaturan langsung tercermin di katalog publik | Must |
| FR-50 | Log audit mencatat aksi penting: login staf, tambah/ubah/arsip produk, penyesuaian stok, pembatalan transaksi, perubahan peran, perubahan pengaturan | Should |

Kriteria penerimaan:

- Nomor WhatsApp yang tersimpan dipakai tombol WhatsApp di seluruh katalog.
- Setiap entri log audit memuat pelaku, aksi, objek, dan waktu.

---

## 6. Aturan Bisnis

| Kode | Aturan |
|---|---|
| BR-01 | Harga jual harus lebih besar dari 0; harga modal, bila diisi, tidak boleh negatif |
| BR-02 | Stok adalah bilangan bulat dan tidak boleh negatif |
| BR-03 | Hanya produk berstatus Tersedia dengan stok di atas 0 yang dapat dijual dan tampil di katalog |
| BR-04 | SKU unik, dibuat otomatis dengan format TL- diikuti nomor urut, contoh TL-000123 |
| BR-05 | Diskon tidak boleh melebihi subtotal; batas kasir 10%, administrator tanpa batas |
| BR-06 | Uang diterima untuk pembayaran tunai harus sama dengan atau lebih besar dari total |
| BR-07 | Pembatalan hanya oleh administrator, wajib beralasan, maksimal 7 hari setelah transaksi |
| BR-08 | Produk yang pernah muncul dalam transaksi tidak dapat dihapus permanen, hanya diarsipkan |
| BR-09 | Kategori yang masih dipakai produk tidak dapat dihapus, hanya dinonaktifkan |
| BR-10 | Harga modal dan laba kotor hanya dapat diakses administrator, ditegakkan di database |
| BR-11 | Seluruh perhitungan uang memakai bilangan bulat rupiah, tanpa sen, untuk menghindari galat pembulatan |
| BR-12 | Tanggal laporan memakai zona waktu Asia/Jakarta |
| BR-13 | Setiap transaksi memiliki kode unik dengan format TRX-YYYYMMDD-XXXX |
| BR-14 | Akun staf yang dinonaktifkan kehilangan akses seketika, termasuk sesi yang sedang berjalan |
| BR-15 | Foto produk maksimal 5 per produk, format JPG/PNG/WebP, dikompresi hingga maksimal sekitar 500 KB per foto |

---

## 7. Model Data

Basis data memakai PostgreSQL pada Supabase. Berikut rancangan tabel inti beserta kolom pentingnya. Nama tabel dan kolom memakai Bahasa Inggris mengikuti konvensi pemrograman; label tampilan tetap Bahasa Indonesia.

### 7.1 Tabel

**profiles** — akun staf, terhubung ke Supabase Auth.

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | Sama dengan id pengguna Supabase Auth |
| full_name | text | Nama tampil |
| role | enum: admin, cashier | Peran |
| is_active | boolean | Status aktif |
| created_at, updated_at | timestamptz |  |

**categories** — kategori produk.

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK |  |
| name | text, unik | Contoh: Kemeja, Celana, Dress, Jaket |
| slug | text, unik | Untuk URL penyaring |
| sort_order | integer | Urutan tampil |
| is_active | boolean |  |

**products** — item thrift.

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK |  |
| sku | text, unik | Format TL-000123 |
| name | text |  |
| category_id | uuid, FK categories |  |
| brand | text, nullable | Merek |
| size | text | Ukuran, contoh M, L, 32 |
| color | text, nullable |  |
| condition | enum | like_new, very_good, good, minor_defect |
| defect_notes | text, nullable | Wajib bila condition = minor_defect |
| description | text, nullable |  |
| price | integer | Harga jual rupiah |
| cost_price | integer, nullable | Harga modal, khusus admin |
| stock | integer, default 1 | Tidak boleh negatif |
| status | enum | draft, available, sold, archived |
| created_by | uuid, FK profiles |  |
| created_at, updated_at | timestamptz |  |

**product_images** — foto produk, berkas disimpan di Supabase Storage.

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK |  |
| product_id | uuid, FK products |  |
| storage_path | text | Jalur berkas di bucket product-images |
| is_primary | boolean | Tepat satu foto utama per produk |
| sort_order | integer |  |

**stock_movements** — riwayat mutasi stok.

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK |  |
| product_id | uuid, FK products |  |
| change_qty | integer | Positif menambah, negatif mengurangi |
| stock_before, stock_after | integer |  |
| reason | enum | initial, sale, sale_cancel, restock, damaged, lost, correction |
| reference_id | uuid, nullable | Id transaksi bila terkait penjualan |
| note | text, nullable |  |
| created_by | uuid, FK profiles |  |
| created_at | timestamptz |  |

**transactions** — transaksi penjualan.

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK |  |
| code | text, unik | Format TRX-YYYYMMDD-XXXX |
| cashier_id | uuid, FK profiles |  |
| subtotal | integer | Sebelum diskon |
| discount_amount | integer | Dalam rupiah |
| total | integer | subtotal dikurangi diskon |
| payment_method | enum | cash, qris, transfer |
| amount_paid | integer | Uang diterima |
| change_amount | integer | Kembalian |
| status | enum | completed, cancelled |
| cancelled_by, cancelled_at, cancel_reason | nullable | Diisi saat pembatalan |
| idempotency_key | text, unik | Mencegah transaksi ganda akibat klik berulang |
| created_at | timestamptz |  |

**transaction_items** — rincian item, menyimpan snapshot.

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK |  |
| transaction_id | uuid, FK transactions |  |
| product_id | uuid, FK products |  |
| product_name, product_sku | text | Snapshot saat transaksi |
| unit_price | integer | Snapshot harga jual |
| unit_cost | integer, nullable | Snapshot harga modal |
| quantity | integer |  |
| line_total | integer | unit_price dikali quantity |

**store_settings** — satu baris pengaturan toko: name, description, address, opening_hours, whatsapp_number, logo_path.

**audit_logs** — id, actor_id, action, entity_type, entity_id, detail (jsonb), created_at.

### 7.2 Relasi dan indeks

- Satu kategori memiliki banyak produk; satu produk memiliki banyak foto dan mutasi stok.
- Satu transaksi memiliki banyak item; satu produk dapat muncul di banyak transaksi sepanjang riwayatnya.
- Indeks wajib: products(status, category_id), products(sku), pencarian nama produk (trigram atau full-text), transactions(created_at), transactions(cashier_id), stock_movements(product_id, created_at).

### 7.3 Keamanan data (Row Level Security)

Seluruh tabel mengaktifkan RLS. Kebijakan ringkasnya:

| Tabel | Publik (anon) | Kasir | Administrator |
|---|---|---|---|
| products | Baca hanya status available, tanpa cost_price | Baca semua, tanpa cost_price | Baca dan tulis semua |
| product_images, categories aktif | Baca | Baca | Baca dan tulis |
| stock_movements | Tidak ada akses | Baca | Baca dan tulis |
| transactions, transaction_items | Tidak ada akses | Baca dan buat milik sendiri | Baca dan tulis semua |
| profiles | Tidak ada akses | Baca profil sendiri | Baca dan tulis semua |
| store_settings | Baca | Baca | Baca dan tulis |
| audit_logs | Tidak ada akses | Tidak ada akses | Baca |

Catatan penting: karena RLS bekerja per baris, perlindungan kolom cost_price dilakukan dengan memisahkan akses baca produk publik/kasir melalui view atau fungsi yang tidak menyertakan kolom tersebut. Kunci service_role Supabase tidak boleh pernah dipakai di frontend.

### 7.4 Fungsi transaksi atomik

Pembuatan dan pembatalan penjualan dijalankan sebagai fungsi database (RPC) agar atomik:

- `create_sale(items, discount, payment_method, amount_paid, idempotency_key)`: memeriksa peran dan batas diskon, mengunci baris produk (SELECT ... FOR UPDATE), memeriksa stok, menghitung total di server (tidak percaya angka dari klien), menyimpan transaksi dan item, mengurangi stok, menulis mutasi, memperbarui status produk habis, dan mengembalikan kode transaksi. Idempotency key yang sama mengembalikan transaksi yang sudah ada.
- `cancel_sale(transaction_id, reason)`: memeriksa peran administrator dan batas 7 hari, menandai transaksi dibatalkan, mengembalikan stok, menulis mutasi dan log audit.

---

## 8. Arsitektur Teknis

### 8.1 Tumpukan teknologi

| Lapisan | Teknologi | Keterangan |
|---|---|---|
| Frontend | React + Vite + TypeScript | Sesuai usulan dokumen inisiasi, ditambah TypeScript untuk keamanan tipe |
| Styling | Tailwind CSS | Responsif mobile-first |
| Routing | React Router | Rute publik dan staf terpisah |
| Pengambilan data | TanStack Query + Supabase JS client | Cache, status loading/galat yang konsisten |
| Backend | Supabase | PostgreSQL, Auth, Storage, RLS, RPC |
| Hosting frontend | Vercel atau Netlify (paket gratis) | Deploy otomatis dari GitHub |
| Repositori | GitHub | Branch main untuk rilis, branch fitur per pekerjaan |

### 8.2 Rute halaman

| Rute | Halaman | Akses |
|---|---|---|
| / | Beranda katalog | Publik |
| /katalog | Daftar produk dengan pencarian dan penyaring | Publik |
| /produk/:sku | Detail produk | Publik |
| /tentang | Info toko, alamat, jam buka, kontak | Publik |
| /login | Login staf | Publik |
| /admin | Dashboard administrator | Administrator |
| /admin/produk | Kelola produk | Administrator |
| /admin/kategori | Kelola kategori | Administrator |
| /admin/stok | Mutasi dan penyesuaian stok | Administrator |
| /admin/laporan | Laporan dan ekspor | Administrator |
| /admin/pengguna | Kelola akun staf | Administrator |
| /admin/pengaturan | Pengaturan toko | Administrator |
| /kasir | Halaman transaksi kasir | Kasir dan administrator |
| /transaksi | Riwayat transaksi | Kasir (sendiri) dan administrator (semua) |
| /transaksi/:code | Detail dan struk transaksi | Sesuai hak akses |

### 8.3 Struktur folder frontend

```text
src/
  components/    komponen UI bersama (tombol, kartu produk, tabel, modal)
  features/      catalog, auth, products, stock, pos, transactions, reports, settings
  lib/           klien Supabase, format Rupiah, utilitas
  pages/         halaman per rute
  routes/        definisi rute dan penjaga peran
  types/         tipe TypeScript termasuk tipe hasil generate Supabase
supabase/
  migrations/    skema, RLS, dan fungsi RPC sebagai migrasi SQL
  seed.sql       data awal kategori dan pengaturan toko
```

### 8.4 Konfigurasi dan lingkungan

- Variabel lingkungan frontend: VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY. Kunci anon aman di frontend karena dilindungi RLS; kunci service_role dilarang masuk repositori dan frontend.
- Berkas .env tidak di-commit; sediakan .env.example.
- Skema database dikelola sebagai migrasi SQL di repositori agar dapat direproduksi anggota tim lain.
- Cadangan data: ekspor berkala tabel penting (produk, transaksi) ke CSV minimal seminggu sekali selama masa proyek, disimpan di luar Supabase.

---

## 9. Kebutuhan Antarmuka (UI/UX)

- **Katalog mobile-first.** Mayoritas pelanggan diasumsikan memakai ponsel. Kartu produk menampilkan foto besar, harga menonjol, ukuran, dan kondisi. Penyaring mudah dijangkau dan dapat dihapus satu per satu.
- **Kasir cepat.** Halaman kasir dioptimalkan untuk tablet/komputer: kolom pencarian SKU selalu fokus, keranjang selalu terlihat, total dan kembalian berukuran besar, tombol simpan jelas. Target satu transaksi selesai di bawah 2 menit.
- **Konsistensi.** Satu sistem desain: warna, tipografi, tombol, dan formulir yang sama di seluruh halaman. Label dan pesan memakai Bahasa Indonesia yang sederhana.
- **Keadaan antarmuka lengkap.** Setiap halaman data memiliki keadaan memuat, kosong, dan galat dengan tombol coba lagi.
- **Konfirmasi aksi berbahaya.** Mengarsipkan produk, penyesuaian stok, dan pembatalan transaksi wajib melalui dialog konfirmasi yang menyebut objeknya.
- **Umpan balik jelas.** Setiap penyimpanan berhasil atau gagal menampilkan pemberitahuan yang menyebutkan hasilnya.
- **Aksesibilitas.** Kontras teks memenuhi WCAG AA, seluruh fungsi dapat dijangkau papan ketik, gambar produk memiliki teks alternatif dari nama produk.
- **Struk cetak.** Tampilan cetak bersih tanpa navigasi, muat di kertas A4 maupun printer thermal 58/80 mm.

---

## 10. Kebutuhan Nonfungsional

| Kode | Aspek | Target terukur |
|---|---|---|
| NFR-01 | Kinerja katalog | Halaman katalog tampil (LCP) di bawah 2,5 detik pada koneksi 4G untuk 24 produk |
| NFR-02 | Kinerja pencarian | Hasil pencarian/filter tampil di bawah 1 detik untuk katalog sampai 5.000 produk |
| NFR-03 | Gambar | Foto dikompresi sebelum unggah, sisi terpanjang maksimal 1600 px, ukuran target maksimal sekitar 500 KB |
| NFR-04 | Responsivitas | Berfungsi penuh pada lebar layar 360 px sampai desktop |
| NFR-05 | Keamanan | RLS aktif di semua tabel; data internal tidak dapat diakses publik/kasir di luar haknya, dibuktikan dengan pengujian Bab 12 |
| NFR-06 | Keandalan transaksi | Tidak ada stok negatif dan tidak ada transaksi ganda, termasuk pada transaksi bersamaan dan klik berulang |
| NFR-07 | Ketersediaan | Mengikuti ketersediaan paket gratis Supabase dan hosting; tidak ada jaminan uptime kontraktual di versi awal |
| NFR-08 | Cadangan | Ekspor CSV data inti minimal seminggu sekali selama proyek berjalan |
| NFR-09 | Kompatibilitas | Chrome, Edge, Firefox, Safari versi terbaru di Android, iOS, dan Windows |
| NFR-10 | Aksesibilitas | Kontras WCAG AA, navigasi papan ketik, label formulir yang jelas |
| NFR-11 | Kemudahan penggunaan | Staf baru dapat mencatat transaksi pertama setelah pelatihan singkat maksimal 30 menit |
| NFR-12 | Privasi | Sistem tidak menyimpan data pribadi pelanggan; akun hanya untuk staf |

Catatan risiko paket gratis: layanan gratis dapat memiliki batas penyimpanan, bandwidth, dan kebijakan penonaktifan proyek tidak aktif. Ketentuan yang berlaku wajib diperiksa ulang sebelum rilis, dan rencana cadangan ekspor data pada NFR-08 adalah mitigasinya.

---

## 11. Analitik dan Pengukuran

Pengukuran dilakukan tanpa melacak data pribadi pelanggan:

- Jumlah kunjungan katalog dan halaman detail produk (statistik hosting atau pencatat sederhana).
- Jumlah klik tombol WhatsApp per produk, dicatat sebagai peristiwa anonim bila fitur Could have ini dikerjakan.
- Indikator operasional dari Bab 1.2 dihitung dari data transaksi dan stok opname, bukan dari analitik web.
- Evaluasi dilakukan pada akhir masa uji coba bersama toko: bandingkan baseline observasi dengan hasil setelah sistem dipakai.

---

## 12. Rencana Pengujian

### 12.1 Jenis pengujian

- **Uji unit:** perhitungan total, diskon, kembalian, format Rupiah, validasi formulir.
- **Uji integrasi:** fungsi RPC create_sale dan cancel_sale, kebijakan RLS per peran, unggah foto.
- **Uji end-to-end manual:** alur Bab 4 dijalankan di peramban ponsel dan desktop.
- **Uji penerimaan pengguna (UAT):** pengelola dan kasir toko mencoba skenario nyata dengan data contoh, hasilnya dicatat sebagai diterima atau perlu perbaikan.

### 12.2 Kasus uji kunci

| Kode | Skenario | Hasil yang diharapkan |
|---|---|---|
| TC-01 | Pelanggan membuka katalog tanpa login | Produk tersedia tampil, produk draft/terjual/arsip tidak tampil |
| TC-02 | Filter kategori + ukuran + rentang harga digabungkan | Hanya produk yang memenuhi semua filter yang tampil |
| TC-03 | Login dengan kata sandi salah | Ditolak dengan pesan galat umum |
| TC-04 | Kasir membuka halaman administrator | Ditolak di tampilan dan di permintaan data |
| TC-05 | Publik/kasir meminta data harga modal | Data tidak pernah terkirim dari server |
| TC-06 | Admin menambah produk tanpa foto utama lalu mengaktifkan | Ditolak sampai foto utama ada |
| TC-07 | Produk kondisi Ada Cacat Ringan tanpa catatan cacat | Ditolak dengan pesan validasi |
| TC-08 | Kasir menjual item stok 1 | Transaksi tersimpan, stok menjadi 0, status Terjual, hilang dari katalog |
| TC-09 | Dua transaksi bersamaan menjual item terakhir yang sama | Satu berhasil, satu ditolak stok tidak cukup, stok akhir 0 |
| TC-10 | Tombol simpan transaksi ditekan dua kali cepat | Hanya satu transaksi tercatat |
| TC-11 | Kasir memberi diskon 15% | Ditolak; diskon 10% diterima; administrator dapat di atas 10% |
| TC-12 | Uang diterima kurang dari total | Transaksi ditolak, kembalian tidak negatif |
| TC-13 | Administrator membatalkan transaksi beralasan | Status Dibatalkan, stok kembali, mutasi dan log audit tercatat |
| TC-14 | Pembatalan transaksi berumur lebih dari 7 hari | Ditolak |
| TC-15 | Laporan periode tertentu dibandingkan hitungan manual transaksi | Omzet dan jumlah transaksi cocok; transaksi batal tidak terhitung |
| TC-16 | Penyesuaian stok rusak/hilang oleh administrator | Stok berubah, mutasi tercatat dengan alasan dan pelaku |
| TC-17 | Akun kasir dinonaktifkan saat sedang login | Akses berikutnya ditolak |
| TC-18 | Katalog dibuka di layar 360 px | Tidak ada gulir horizontal, filter dan kartu terbaca |
| TC-19 | Ekspor CSV laporan | Isi CSV sama dengan laporan yang tampil |
| TC-20 | Struk dicetak | Terbaca jelas, memuat kode, item, total, pembayaran, kembalian |

### 12.3 Gerbang rilis

Rilis ke toko hanya dilakukan bila: seluruh kasus uji Must have lulus, TC-05, TC-09, dan TC-10 lulus tanpa pengecualian, data awal toko sudah terinput, dan minimal satu staf toko telah mengikuti pelatihan serta UAT.

---

## 13. Rencana Pelaksanaan

### 13.1 Jadwal indikatif 8 minggu

Jadwal berikut adalah kerangka yang disesuaikan dengan kalender perkuliahan dan tenggat dosen. Urutan tahap lebih penting daripada angka minggunya.

| Minggu | Tahap | Hasil |
|---|---|---|
| 1 | Validasi lapangan dan finalisasi PRD | Profil toko, baseline, jawaban Bab 16, PRD disetujui |
| 2 | Desain dan fondasi | Wireframe, skema database, RLS, proyek React + Supabase berjalan |
| 3 | Katalog publik | Beranda, daftar, pencarian/filter, detail, info toko |
| 4 | Admin produk dan stok | CRUD produk/kategori, foto, mutasi stok |
| 5 | Kasir dan transaksi | Keranjang, RPC penjualan atomik, struk, riwayat |
| 6 | Laporan dan pengaturan | Dashboard, laporan, ekspor CSV, pengaturan toko, log audit |
| 7 | Pengujian dan perbaikan | Kasus uji Bab 12, UAT bersama toko, perbaikan |
| 8 | Rilis dan serah terima | Input data awal, pelatihan staf, panduan penggunaan, dokumentasi akhir |

### 13.2 Pembagian peran tim

Nama pengisi ditetapkan ketua kelompok berdasarkan kemampuan anggota; satu orang dapat memegang lebih dari satu peran, dan setiap peran memiliki penanggung jawab yang jelas.

| Peran | Tanggung jawab |
|---|---|
| Ketua proyek | Jadwal, komunikasi toko dan dosen, keputusan ruang lingkup |
| Analis/dokumentasi | PRD, hasil wawancara, panduan penggunaan, laporan akhir |
| Desainer UI/UX | Wireframe dan tampilan katalog, admin, kasir |
| Frontend katalog | Halaman publik dan detail produk |
| Frontend admin/kasir | Produk, stok, kasir, laporan |
| Backend/database | Skema, RLS, RPC transaksi, Storage, autentikasi |
| Pengujian | Kasus uji, UAT, pencatatan dan verifikasi perbaikan |

### 13.3 Input data awal

Beban terbesar operasional adalah memotret dan menginput item thrift satu per satu. Rencana mitigasinya:

- Standar foto sederhana: latar polos, cahaya cukup, satu foto tampak depan wajib, foto cacat bila ada.
- Sesi input bersama di toko dengan target jumlah item per sesi yang disepakati pengelola.
- Mulai dari item yang paling layak jual; katalog tidak harus memuat seluruh isi toko pada hari pertama.
- Bila jumlah item sangat banyak, fitur impor CSV (FR-23) dinaikkan prioritasnya.

---

## 14. Risiko dan Mitigasi

| Risiko | Dampak | Kemungkinan | Mitigasi |
|---|---|---|---|
| Stok tidak sesuai setelah transaksi | Tinggi | Sedang | Transaksi atomik via RPC, kunci baris, TC-09 |
| Data internal bocor ke publik/kasir | Tinggi | Rendah | RLS + view tanpa harga modal, TC-04 dan TC-05 |
| Fitur bertambah, jadwal molor | Tinggi | Sedang | MoSCoW Bab 1.4, perubahan scope lewat ketua proyek |
| Staf tidak konsisten mencatat penjualan | Tinggi | Sedang | Alur kasir sederhana, pelatihan, panduan, indikator adopsi |
| Input data awal terlalu berat | Sedang | Tinggi | Rencana Bab 13.3, mulai dari item prioritas |
| Kemampuan tim pada teknologi baru | Sedang | Sedang | Uji bagian tersulit (RPC + RLS) di minggu 2, berbagi pengetahuan |
| Batas paket gratis Supabase/hosting | Sedang | Sedang | Kompresi foto, ekspor cadangan berkala, periksa ketentuan sebelum rilis |
| Internet toko tidak stabil | Sedang | Sedang | Pesan galat jelas dan aman diulang; transaksi gagal tidak mengurangi stok. Mode offline di luar scope versi awal |
| Akun staf dipakai bersama | Sedang | Sedang | Akun per orang, nama kasir tercatat di transaksi, edukasi saat pelatihan |
| Kebutuhan toko ternyata berbeda dari hipotesis | Tinggi | Sedang | Validasi minggu 1 sebelum pembangunan besar; asumsi PRD mudah diubah |

---

## 15. Estimasi Biaya

| Komponen | Estimasi versi awal | Keterangan |
|---|---|---|
| Hosting frontend | Rp0 | Paket gratis Vercel/Netlify |
| Database, autentikasi, penyimpanan foto | Rp0 | Paket gratis Supabase, periksa batas dan ketentuannya |
| Domain | Opsional | Subdomain gratis cukup untuk versi awal; domain sendiri bila toko menginginkan |
| Internet dan perangkat toko | Milik toko | Komputer/tablet/ponsel dan koneksi yang sudah ada |
| Pengumpulan data awal | Waktu tim dan staf | Sesi foto dan input di toko |
| Cadangan biaya | Disiapkan kelompok | Untuk kebutuhan tak terduga, misalnya peningkatan paket layanan |

Manfaat ekonomi yang diharapkan berupa penghematan waktu rekap, berkurangnya kesalahan stok dan perhitungan, serta kemudahan pelanggan menemukan produk. Nilai rupiah manfaat dihitung setelah baseline waktu rekap dan selisih stok diperoleh dari observasi.

---

## 16. Asumsi dan Pertanyaan Terbuka

Pertanyaan berikut wajib diajukan saat wawancara/observasi toko pada minggu 1. Selama belum ada jawaban, tim memakai nilai bawaan agar pembangunan tidak berhenti.

| No. | Pertanyaan untuk toko | Nilai bawaan PRD ini |
|---|---|---|
| Q-01 | Nama, alamat, jam buka, nomor WhatsApp, dan profil singkat toko? | Diisi lewat Pengaturan Toko (FR-48) |
| Q-02 | Berapa kira-kira jumlah item di toko dan item baru per minggu? | Katalog dirancang sampai 5.000 produk |
| Q-03 | Berapa transaksi per hari dan siapa saja yang melayani kasir? | Satu kasir aktif dalam satu waktu, akun per orang |
| Q-04 | Bagaimana stok dan penjualan dicatat saat ini? Boleh melihat contoh catatannya? | Dianggap manual sesuai dokumen inisiasi |
| Q-05 | Bagaimana pelanggan mengetahui koleksi saat ini (Instagram, WhatsApp, datang langsung)? | Katalog + tombol WhatsApp |
| Q-06 | Kategori dan rentang ukuran apa saja yang dijual? | Kategori dapat diatur administrator |
| Q-07 | Apakah setiap item benar-benar unik, atau ada barang identik berstok banyak? | Model hibrida KP-1, stok bawaan 1 |
| Q-08 | Metode pembayaran apa saja yang diterima? | Tunai, QRIS, transfer |
| Q-09 | Apakah ada diskon/promo rutin? Siapa yang boleh memberi diskon? | Kasir maksimal 10%, administrator bebas |
| Q-10 | Bagaimana kebijakan retur/tukar barang? | Pembatalan + transaksi baru, maksimal 7 hari |
| Q-11 | Apakah harga modal dicatat dan siapa yang boleh melihatnya? | Opsional, khusus administrator |
| Q-12 | Perangkat dan internet apa yang tersedia di toko untuk kasir? | Website responsif, perlu internet |
| Q-13 | Siapa yang akan memotret dan menginput produk, dan berapa target awalnya? | Sesi input bersama, item prioritas dulu |
| Q-14 | Laporan apa yang paling dibutuhkan pengelola dan seberapa sering? | Omzet, metode pembayaran, kategori, persediaan |
| Q-15 | Apakah toko bersedia memakai sistem ini setelah proyek selesai, termasuk biaya layanan bila ada? | Paket gratis, ekspor data tersedia |

Asumsi lain yang dipakai PRD ini:

- Toko adalah UMKM satu lokasi yang bersedia menjadi mitra dan memberi akses wawancara serta uji coba.
- Staf toko memiliki ponsel atau komputer dan koneksi internet yang cukup untuk membuka website.
- Kelompok memiliki laptop, internet, dan akun GitHub serta Supabase untuk pengembangan.
- Tenggat akademik memungkinkan jadwal sekitar 8 minggu; bila lebih singkat, fitur Could have dan sebagian Should have ditunda.

---

## Lampiran A. Penelusuran Masalah ke Fitur dan Pengujian

| Masalah | Fitur penuntas | Pengujian |
|---|---|---|
| M-1 Informasi produk sulit diperbarui | FR-17, FR-18, FR-20, FR-48 | TC-01, TC-06 |
| M-2 Stok tidak terstruktur | FR-24, FR-25, FR-26, FR-28 | TC-08, TC-09, TC-16 |
| M-3 Pencatatan penjualan manual | FR-29 sampai FR-41, FR-42 sampai FR-47 | TC-10, TC-11, TC-12, TC-15 |
| M-4 Pelanggan belum bisa melihat koleksi | FR-01 sampai FR-10 | TC-01, TC-02, TC-18 |
| Keamanan data internal | FR-11 sampai FR-16, BR-10, RLS Bab 7.3 | TC-03, TC-04, TC-05, TC-17 |

## Lampiran B. Glosarium

| Istilah | Arti |
|---|---|
| SKU | Kode unik item produk, contoh TL-000123 |
| RLS (Row Level Security) | Mekanisme PostgreSQL/Supabase yang membatasi baris data yang boleh diakses tiap peran |
| RPC | Fungsi yang dijalankan di database, dipakai untuk transaksi atomik |
| Atomik | Seluruh langkah berhasil bersama atau batal bersama, tidak ada keadaan setengah jadi |
| Snapshot | Salinan nilai saat transaksi terjadi agar riwayat tidak berubah |
| Mutasi stok | Catatan setiap perubahan jumlah stok beserta alasannya |
| UAT | Uji penerimaan oleh pengguna sebenarnya (pengelola dan kasir toko) |
| MVP | Versi awal terkecil yang sudah menyelesaikan masalah inti |

## Lampiran C. Daftar Periksa Go-Live

- [ ] Profil toko terisi lengkap dan nomor WhatsApp terverifikasi
- [ ] Akun administrator dan kasir dibuat per orang, kata sandi awal diganti
- [ ] Kategori awal terisi dan produk prioritas terinput dengan foto
- [ ] Seluruh kasus uji Must have lulus, termasuk TC-05, TC-09, TC-10
- [ ] UAT bersama pengelola dan kasir selesai, perbaikan kritis tuntas
- [ ] Pelatihan staf dan panduan penggunaan diserahkan
- [ ] Ekspor cadangan pertama data produk dan transaksi tersimpan
- [ ] Ketentuan paket gratis Supabase dan hosting diperiksa ulang
- [ ] Kesepakatan pemeliharaan setelah proyek selesai dibicarakan dengan toko
