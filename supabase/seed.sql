-- Data awal ThriftLoop (OPSIONAL): 6 kategori final, pengaturan toko, dan
-- 26 produk agar katalog langsung terisi saat pertama dibuka.
-- Kategori final berurutan: Sepatu, Hoodie & Crewneck, Celana & Denim, Jaket,
-- Kemeja, Aksesoris.
-- Jalankan setelah migrasi 20261213000000_init_thriftloop.sql.
-- Aman dijalankan ulang, baik pada database kosong maupun database yang sudah
-- berisi seed versi lama: kategori/produk/foto tidak dobel, produk lama
-- dipetakan ke kategori final, foto placeholder SVG lama diganti foto
-- internet, dan label lama pada nama produk/pengaturan toko dibersihkan.
-- Produk dress/rok dari seed lama (TL-900004, TL-900007, TL-900014,
-- TL-900021, TL-900023, TL-900024) dihapus karena tidak ada kategori final
-- untuknya; fotonya ikut terhapus cascade. Penghapusan dilewati bila produk
-- sudah dirujuk transaksi atau mutasi stok, agar riwayat tidak rusak.
-- Kategori lama (kaos, celana, dress, sweater, rok) hanya dihapus bila sudah
-- tidak dipakai produk apa pun, sehingga produk asli tidak kehilangan kategori.
-- Foto produk diambil dari internet (images.pexels.com, lisensi bebas
-- Pexels); ganti dengan foto asli toko lewat menu Produk bila sudah siap.
-- Akun staf dibuat lewat Authentication -> Users (profil otomatis dibuat
-- trigger dengan peran Kasir); administrator pertama lewat bootstrap_admin.sql.

-- 1. Upsert 6 kategori final. Slug kemeja/jaket lama dipertahankan dan
--    urutannya diperbarui; kategori final diaktifkan kembali bila nonaktif.
insert into public.categories (name, slug, sort_order, is_active) values
  ('Sepatu', 'sepatu', 1, true),
  ('Hoodie & Crewneck', 'hoodie-crewneck', 2, true),
  ('Celana & Denim', 'celana-denim', 3, true),
  ('Jaket', 'jaket', 4, true),
  ('Kemeja', 'kemeja', 5, true),
  ('Aksesoris', 'aksesoris', 6, true)
on conflict (slug) do update set
  name = excluded.name,
  sort_order = excluded.sort_order,
  is_active = true;

-- Pengaturan toko hanya diisi bila masih bawaan, agar menjalankan ulang
-- seed tidak menimpa profil toko yang sudah diubah pengguna.
update public.store_settings set
  name = 'ThriftLoop Store',
  description = 'Toko thrift preloved pilihan di Bandar Lampung. Setiap item unik, sudah dicek kondisinya, dan siap pakai. Cek katalognya dari rumah, lalu ambil langsung di toko.',
  address = 'Bandar Lampung',
  opening_hours = 'Senin–Sabtu 09.00–20.00 WIB',
  whatsapp_number = '6281200000000'
where id = 1
  and name in ('ThriftLoop Store', 'ThriftLoop Store');

-- 2. Masukkan produk awal final yang belum ada (SKU seri 900xxx agar tidak
--    bentrok dengan sequence). Pada database berisi seed lama, yang benar-benar
--    baru adalah sepatu/aksesoris TL-900025..TL-900032. Dua produk berstatus
--    sold dengan stok 0 untuk riwayat/stempel terjual.
insert into public.products
  (sku, name, category_id, brand, size, color, condition, defect_notes,
   description, price, cost_price, stock, status)
select v.sku, v.name, c.id, v.brand, v.size, v.color,
       v.condition::public.product_condition, v.defect_notes,
       v.description, v.price, v.cost_price, v.stock,
       v.status::public.product_status
from (values
  ('TL-900001', 'Kemeja Flanel Kotak Abu', 'kemeja', 'Uniqlo', 'M', 'Abu-abu', 'very_good', null, 'Kemeja flanel lengan panjang, bahan adem.', 65000, 30000, 1, 'available'),
  ('TL-900002', 'Kaos Polos Putih', 'hoodie-crewneck', 'H&M', 'L', 'Putih', 'good', null, 'Kaos polos basic, cocok untuk layering.', 35000, 15000, 3, 'available'),
  ('TL-900003', 'Celana Jeans Slim', 'celana-denim', 'Levis', '32', 'Biru', 'very_good', null, 'Jeans slim fit, warna masih pekat.', 95000, 45000, 1, 'available'),
  ('TL-900005', 'Jaket Denim', 'jaket', 'Zara', 'M', 'Biru muda', 'like_new', null, 'Jaket denim seperti baru, kancing lengkap.', 120000, 60000, 1, 'available'),
  ('TL-900006', 'Sweater Rajut Krem', 'hoodie-crewneck', null, 'L', 'Krem', 'good', null, 'Sweater rajut hangat untuk musim hujan.', 55000, null, 1, 'available'),
  ('TL-900008', 'Hoodie Oversize Abu', 'hoodie-crewneck', 'Champion', 'XL', 'Abu-abu', 'good', null, 'Hoodie fleece tebal, kantong kanguru.', 110000, 50000, 1, 'available'),
  ('TL-900009', 'Blazer Formal', 'jaket', 'Zara', 'M', 'Hitam', 'like_new', null, 'Blazer rapi untuk kerja atau acara formal.', 175000, 90000, 1, 'available'),
  ('TL-900010', 'Celana Cargo', 'celana-denim', 'Uniqlo', '32', 'Hijau army', 'very_good', null, 'Cargo banyak kantong, bahan ripstop.', 90000, 42000, 2, 'available'),
  ('TL-900011', 'Kemeja Putih Oxford', 'kemeja', 'H&M', 'M', 'Putih', 'good', null, 'Kemeja putih bersih, sudah dicuci.', 65000, 30000, 1, 'available'),
  ('TL-900012', 'Kaos Grafis Vintage', 'hoodie-crewneck', null, 'L', 'Hitam', 'good', null, 'Kaos grafis gaya vintage, sablon masih bagus.', 55000, 20000, 1, 'available'),
  ('TL-900013', 'Jaket Kulit', 'jaket', null, 'L', 'Cokelat', 'very_good', null, 'Jaket kulit asli, sudah dirawat.', 250000, 130000, 0, 'sold'),
  ('TL-900015', 'Celana Chino Krem', 'celana-denim', 'Zara', '30', 'Krem', 'good', null, 'Chino slim, warna netral.', 85000, 40000, 1, 'available'),
  ('TL-900016', 'Sweater Crewneck Putih', 'hoodie-crewneck', 'Uniqlo', 'M', 'Putih', 'very_good', null, 'Crewneck polos, bahan lembut.', 80000, 38000, 2, 'available'),
  ('TL-900017', 'Kaos Polo Putih', 'hoodie-crewneck', 'Lacoste', 'M', 'Putih', 'very_good', null, 'Polo kerah rapi, logo bordir.', 70000, 32000, 1, 'available'),
  ('TL-900018', 'Jaket Bomber Krem', 'jaket', null, 'L', 'Krem', 'good', null, 'Bomber kerah sherpa, hangat.', 130000, 65000, 1, 'available'),
  ('TL-900019', 'Kemeja Biru Muda', 'kemeja', 'Uniqlo', 'L', 'Biru muda', 'very_good', null, 'Kemeja lengan panjang warna pastel.', 70000, 33000, 1, 'available'),
  ('TL-900020', 'Celana Pendek Denim', 'celana-denim', 'Levis', '30', 'Biru', 'minor_defect', 'Ujung bawah sedikit berjumbai, gaya cutoff.', 'Celana pendek denim high-waist.', 50000, 22000, 1, 'available'),
  ('TL-900022', 'Cardigan Rajut Krem', 'hoodie-crewneck', null, 'S', 'Krem', 'like_new', null, 'Cardigan chunky knit, sangat hangat.', 80000, 35000, 1, 'available'),
  ('TL-900025', 'Sneakers Putih Chunky', 'sepatu', null, '42', 'Putih', 'very_good', null, 'Sneakers putih sol tebal, sudah dibersihkan dan siap pakai.', 185000, 90000, 1, 'available'),
  ('TL-900026', 'Sepatu Running Warna Cerah', 'sepatu', null, '43', 'Biru-oranye', 'good', null, 'Sepatu running ringan, sol masih empuk untuk lari santai.', 165000, 80000, 1, 'available'),
  ('TL-900027', 'Chelsea Boots Kulit Cokelat', 'sepatu', null, '41', 'Cokelat', 'very_good', null, 'Chelsea boots kulit dengan karet samping, tampilan rapi.', 275000, 140000, 1, 'available'),
  ('TL-900028', 'Loafers Kulit Cokelat', 'sepatu', null, '40', 'Cokelat', 'like_new', null, 'Penny loafers kulit, kondisi seperti baru.', 225000, 115000, 0, 'sold'),
  ('TL-900029', 'Topi Fedora Anyaman', 'aksesoris', null, 'All size', 'Krem', 'very_good', null, 'Topi fedora anyaman ringan dengan pita hitam.', 65000, 30000, 1, 'available'),
  ('TL-900030', 'Ransel Kanvas Cokelat', 'aksesoris', null, 'All size', 'Cokelat', 'good', null, 'Ransel kanvas untuk laptop dan keperluan harian.', 145000, 70000, 1, 'available'),
  ('TL-900031', 'Jam Tangan Tali Kulit', 'aksesoris', null, 'All size', 'Cokelat', 'very_good', null, 'Jam analog tali kulit cokelat, mesin normal.', 195000, 95000, 1, 'available'),
  ('TL-900032', 'Kacamata Hitam Klasik', 'aksesoris', null, 'All size', 'Hitam', 'like_new', null, 'Kacamata hitam frame klasik, lensa jernih.', 85000, 40000, 1, 'available')
) as v(sku, name, slug, brand, size, color, condition, defect_notes,
       description, price, cost_price, stock, status)
join public.categories c on c.slug = v.slug
on conflict (sku) do nothing;

-- 3. Petakan ulang produk lama ke kategori final berdasarkan jenisnya:
--    kaos/polo/sweater/crewneck/cardigan/hoodie -> Hoodie & Crewneck,
--    celana/jeans/cargo/chino -> Celana & Denim, jaket/blazer -> Jaket,
--    kemeja -> Kemeja. Hanya produk seri TL-900xxx yang disentuh.
update public.products p
set category_id = c.id
from (values
  ('TL-900001', 'kemeja'),
  ('TL-900002', 'hoodie-crewneck'),
  ('TL-900003', 'celana-denim'),
  ('TL-900005', 'jaket'),
  ('TL-900006', 'hoodie-crewneck'),
  ('TL-900008', 'hoodie-crewneck'),
  ('TL-900009', 'jaket'),
  ('TL-900010', 'celana-denim'),
  ('TL-900011', 'kemeja'),
  ('TL-900012', 'hoodie-crewneck'),
  ('TL-900013', 'jaket'),
  ('TL-900015', 'celana-denim'),
  ('TL-900016', 'hoodie-crewneck'),
  ('TL-900017', 'hoodie-crewneck'),
  ('TL-900018', 'jaket'),
  ('TL-900019', 'kemeja'),
  ('TL-900020', 'celana-denim'),
  ('TL-900022', 'hoodie-crewneck'),
  ('TL-900025', 'sepatu'),
  ('TL-900026', 'sepatu'),
  ('TL-900027', 'sepatu'),
  ('TL-900028', 'sepatu'),
  ('TL-900029', 'aksesoris'),
  ('TL-900030', 'aksesoris'),
  ('TL-900031', 'aksesoris'),
  ('TL-900032', 'aksesoris')
) as v(sku, slug)
join public.categories c on c.slug = v.slug
where p.sku = v.sku
  and p.sku like 'TL-900%'
  and p.category_id is distinct from c.id;

-- Samakan nama/warna produk awal bila seed versi paling lama sudah terlanjur
-- dijalankan (hanya menyentuh produk seri TL-900xxx).
update public.products p
set name = v.name, color = v.color
from (values
  ('TL-900001', 'Kemeja Flanel Kotak Abu', 'Abu-abu'),
  ('TL-900002', 'Kaos Polos Putih', 'Putih'),
  ('TL-900003', 'Celana Jeans Slim', 'Biru'),
  ('TL-900005', 'Jaket Denim', 'Biru muda'),
  ('TL-900006', 'Sweater Rajut Krem', 'Krem')
) as v(sku, name, color)
where p.sku = v.sku and p.sku like 'TL-900%';

-- 4. Hapus produk dress/rok lama. Foto ikut terhapus cascade. Guard
--    transaksi/mutasi menjaga riwayat: bila sudah pernah dijual/dimutasi,
--    produk (dan kategori lamanya) dipertahankan daripada merusak FK/riwayat.
delete from public.products p
where p.sku in (
    'TL-900004', 'TL-900007', 'TL-900014',
    'TL-900021', 'TL-900023', 'TL-900024'
  )
  and p.sku like 'TL-900%'
  and not exists (
    select 1 from public.transaction_items ti where ti.product_id = p.id
  )
  and not exists (
    select 1 from public.stock_movements sm where sm.product_id = p.id
  );

-- 5. Foto produk dari internet. storage_path berisi URL penuh; frontend
--    (src/lib/mappers.ts) meneruskan URL http apa adanya.
--    Langkah 5a: ganti foto placeholder SVG lama (data URI) dengan URL internet.
update public.product_images i
set storage_path = v.url
from public.products p
join (values
  ('TL-900001', 'https://images.pexels.com/photos/7223488/pexels-photo-7223488.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900002', 'https://images.pexels.com/photos/8148576/pexels-photo-8148576.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900003', 'https://images.pexels.com/photos/6764124/pexels-photo-6764124.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900005', 'https://images.pexels.com/photos/305533/pexels-photo-305533.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900006', 'https://images.pexels.com/photos/6995902/pexels-photo-6995902.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900008', 'https://images.pexels.com/photos/6339973/pexels-photo-6339973.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900009', 'https://images.pexels.com/photos/8483676/pexels-photo-8483676.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900010', 'https://images.pexels.com/photos/11716436/pexels-photo-11716436.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900011', 'https://images.pexels.com/photos/8460300/pexels-photo-8460300.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900012', 'https://images.pexels.com/photos/30424490/pexels-photo-30424490/free-photo-of-lassige-mode-mit-urban-graphic-tees.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900013', 'https://images.pexels.com/photos/6851454/pexels-photo-6851454.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900015', 'https://images.pexels.com/photos/9930081/pexels-photo-9930081.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900016', 'https://images.pexels.com/photos/9558776/pexels-photo-9558776.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900017', 'https://images.pexels.com/photos/17984105/pexels-photo-17984105.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900018', 'https://images.pexels.com/photos/21619160/pexels-photo-21619160.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900019', 'https://images.pexels.com/photos/7447366/pexels-photo-7447366.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900020', 'https://images.pexels.com/photos/17135740/pexels-photo-17135740.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900022', 'https://images.pexels.com/photos/11446751/pexels-photo-11446751.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900025', 'https://images.pexels.com/photos/2787249/pexels-photo-2787249.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900026', 'https://images.pexels.com/photos/8858124/pexels-photo-8858124.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900027', 'https://images.pexels.com/photos/15096509/pexels-photo-15096509/free-photo-of-chelsea-boots.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900028', 'https://images.pexels.com/photos/25381178/pexels-photo-25381178/free-photo-of-leather-footwear-on-black-background.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900029', 'https://images.pexels.com/photos/4394270/pexels-photo-4394270.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900030', 'https://images.pexels.com/photos/2422476/pexels-photo-2422476.png?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900031', 'https://images.pexels.com/photos/6328840/pexels-photo-6328840.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900032', 'https://images.pexels.com/photos/13047943/pexels-photo-13047943.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900003', 'https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900006', 'https://images.pexels.com/photos/5710046/pexels-photo-5710046.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900008', 'https://images.pexels.com/photos/7763191/pexels-photo-7763191.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1)
) as v(sku, url, is_primary, sort_order) on v.sku = p.sku and v.is_primary
where i.product_id = p.id
  and i.is_primary
  and i.storage_path like 'data:%';

--    Langkah 5b: masukkan foto yang belum ada. Guard not-exists mencegah dobel
--    saat seed dijalankan ulang; foto utama tidak dimasukkan bila produk sudah
--    punya foto utama (unique index product_images_one_primary).
insert into public.product_images (product_id, storage_path, is_primary, sort_order)
select p.id, v.url, v.is_primary, v.sort_order
from (values
  ('TL-900001', 'https://images.pexels.com/photos/7223488/pexels-photo-7223488.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900002', 'https://images.pexels.com/photos/8148576/pexels-photo-8148576.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900003', 'https://images.pexels.com/photos/6764124/pexels-photo-6764124.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900005', 'https://images.pexels.com/photos/305533/pexels-photo-305533.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900006', 'https://images.pexels.com/photos/6995902/pexels-photo-6995902.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900008', 'https://images.pexels.com/photos/6339973/pexels-photo-6339973.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900009', 'https://images.pexels.com/photos/8483676/pexels-photo-8483676.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900010', 'https://images.pexels.com/photos/11716436/pexels-photo-11716436.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900011', 'https://images.pexels.com/photos/8460300/pexels-photo-8460300.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900012', 'https://images.pexels.com/photos/30424490/pexels-photo-30424490/free-photo-of-lassige-mode-mit-urban-graphic-tees.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900013', 'https://images.pexels.com/photos/6851454/pexels-photo-6851454.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900015', 'https://images.pexels.com/photos/9930081/pexels-photo-9930081.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900016', 'https://images.pexels.com/photos/9558776/pexels-photo-9558776.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900017', 'https://images.pexels.com/photos/17984105/pexels-photo-17984105.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900018', 'https://images.pexels.com/photos/21619160/pexels-photo-21619160.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900019', 'https://images.pexels.com/photos/7447366/pexels-photo-7447366.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900020', 'https://images.pexels.com/photos/17135740/pexels-photo-17135740.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900022', 'https://images.pexels.com/photos/11446751/pexels-photo-11446751.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900025', 'https://images.pexels.com/photos/2787249/pexels-photo-2787249.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900026', 'https://images.pexels.com/photos/8858124/pexels-photo-8858124.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900027', 'https://images.pexels.com/photos/15096509/pexels-photo-15096509/free-photo-of-chelsea-boots.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900028', 'https://images.pexels.com/photos/25381178/pexels-photo-25381178/free-photo-of-leather-footwear-on-black-background.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900029', 'https://images.pexels.com/photos/4394270/pexels-photo-4394270.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900030', 'https://images.pexels.com/photos/2422476/pexels-photo-2422476.png?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900031', 'https://images.pexels.com/photos/6328840/pexels-photo-6328840.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900032', 'https://images.pexels.com/photos/13047943/pexels-photo-13047943.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900003', 'https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900006', 'https://images.pexels.com/photos/5710046/pexels-photo-5710046.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900008', 'https://images.pexels.com/photos/7763191/pexels-photo-7763191.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1)
) as v(sku, url, is_primary, sort_order)
join public.products p on p.sku = v.sku
where not exists (
    select 1 from public.product_images i
    where i.product_id = p.id and i.storage_path = v.url
  )
  and not (
    v.is_primary and exists (
      select 1 from public.product_images i
      where i.product_id = p.id and i.is_primary
    )
  );

-- 6. Hapus kategori lama hanya bila benar-benar kosong. Bila pengguna punya
--    produk asli di kategori lama, kategori itu dipertahankan.
delete from public.categories c
where c.slug in ('kaos', 'celana', 'dress', 'sweater', 'rok')
  and not exists (
    select 1 from public.products p where p.category_id = c.id
  );


-- 7. Bersihkan label lama dari seed versi sebelumnya. Hanya menyentuh
--    produk seri TL-900xxx dan nilai pengaturan lama yang persis sama,
--    sehingga profil toko yang sudah diubah pengguna tidak tertimpa.
update public.products
set name = regexp_replace(name, ' \(Contoh\)$', '')
where sku like 'TL-900%'
  and name like '% (Contoh)';

update public.store_settings
set name = regexp_replace(name, ' \(Contoh\)$', '')
where id = 1 and name like '% (Contoh)';

update public.store_settings
set description = 'Toko thrift preloved pilihan di Bandar Lampung. Setiap item unik, sudah dicek kondisinya, dan siap pakai. Cek katalognya dari rumah, lalu ambil langsung di toko.'
where id = 1
  and description in (
    'Toko thrift contoh. Ganti dengan profil toko sebenarnya.',
    'Toko thrift contoh untuk demo ThriftLoop. Ganti nama, alamat, dan nomor WhatsApp ini lewat menu Pengaturan setelah login sebagai administrator.'
  );

update public.store_settings
set address = 'Bandar Lampung'
where id = 1 and address = 'Jl. Contoh No. 1, Bandar Lampung';

-- Pastikan sequence SKU tidak menghasilkan nomor yang sudah dipakai.
select setval('public.sku_seq',
              greatest((select coalesce(max(substring(sku from 4)::bigint), 0)
                        from public.products
                        where sku ~ '^TL-[0-9]+$' and sku not like 'TL-900%'), 1));
