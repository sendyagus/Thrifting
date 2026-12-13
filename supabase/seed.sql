-- Data dummy ThriftLoop (OPSIONAL): 7 kategori, pengaturan toko contoh, dan
-- 24 produk dummy agar katalog langsung terlihat saat pertama dicoba.
-- Jalankan setelah migrasi 20261213000000_init_thriftloop.sql.
-- Aman dijalankan ulang: kategori/produk/foto dummy tidak akan dobel, dan
-- foto placeholder SVG dari seed versi lama otomatis diganti foto internet.
-- Foto dummy diambil dari internet (images.pexels.com, lisensi bebas Pexels)
-- HANYA untuk contoh; ganti dengan foto asli toko lewat menu Produk, lalu
-- arsipkan produk dummy bila sudah tidak diperlukan.
-- Akun staf dibuat lewat Authentication -> Users (profil otomatis dibuat
-- trigger dengan peran Kasir); administrator pertama lewat bootstrap_admin.sql.

insert into public.categories (name, slug, sort_order) values
  ('Kemeja', 'kemeja', 1),
  ('Kaos', 'kaos', 2),
  ('Celana', 'celana', 3),
  ('Dress', 'dress', 4),
  ('Jaket', 'jaket', 5),
  ('Sweater', 'sweater', 6),
  ('Rok', 'rok', 7)
on conflict (slug) do nothing;

update public.store_settings set
  name = 'ThriftLoop Store (Contoh)',
  description = 'Toko thrift contoh. Ganti dengan profil toko sebenarnya.',
  address = 'Jl. Contoh No. 1, Bandar Lampung',
  opening_hours = 'Senin–Sabtu 09.00–20.00 WIB',
  whatsapp_number = '6281200000000'
where id = 1;

-- Produk dummy (SKU seri 900xxx agar tidak bentrok dengan sequence).
-- Dua produk berstatus sold dengan stok 0 untuk contoh riwayat/stempel terjual.
insert into public.products
  (sku, name, category_id, brand, size, color, condition, defect_notes,
   description, price, cost_price, stock, status)
select v.sku, v.name, c.id, v.brand, v.size, v.color,
       v.condition::public.product_condition, v.defect_notes,
       v.description, v.price, v.cost_price, v.stock,
       v.status::public.product_status
from (values
  ('TL-900001', 'Kemeja Flanel Kotak Abu (Contoh)', 'kemeja', 'Uniqlo', 'M', 'Abu-abu', 'very_good', null, 'Kemeja flanel lengan panjang, bahan adem.', 65000, 30000, 1, 'available'),
  ('TL-900002', 'Kaos Polos Putih (Contoh)', 'kaos', 'H&M', 'L', 'Putih', 'good', null, 'Kaos polos basic, cocok untuk layering.', 35000, 15000, 3, 'available'),
  ('TL-900003', 'Celana Jeans Slim (Contoh)', 'celana', 'Levis', '32', 'Biru', 'very_good', null, 'Jeans slim fit, warna masih pekat.', 95000, 45000, 1, 'available'),
  ('TL-900004', 'Dress Bunga Vintage (Contoh)', 'dress', null, 'S', 'Krem', 'minor_defect', 'Noda kecil di bagian bawah, hampir tidak terlihat.', 'Dress vintage motif bunga.', 85000, 40000, 1, 'available'),
  ('TL-900005', 'Jaket Denim (Contoh)', 'jaket', 'Zara', 'M', 'Biru muda', 'like_new', null, 'Jaket denim seperti baru, kancing lengkap.', 120000, 60000, 1, 'available'),
  ('TL-900006', 'Sweater Rajut Krem (Contoh)', 'sweater', null, 'L', 'Krem', 'good', null, 'Sweater rajut hangat untuk musim hujan.', 55000, null, 1, 'available'),
  ('TL-900007', 'Rok Plisket Panjang (Contoh)', 'rok', 'H&M', 'M', 'Hitam', 'good', null, 'Rok plisket jatuh, gampang dipadukan.', 60000, 25000, 1, 'available'),
  ('TL-900008', 'Hoodie Oversize Abu (Contoh)', 'jaket', 'Champion', 'XL', 'Abu-abu', 'good', null, 'Hoodie fleece tebal, kantong kanguru.', 110000, 50000, 1, 'available'),
  ('TL-900009', 'Blazer Formal (Contoh)', 'jaket', 'Zara', 'M', 'Hitam', 'like_new', null, 'Blazer rapi untuk kerja atau acara formal.', 175000, 90000, 1, 'available'),
  ('TL-900010', 'Celana Cargo (Contoh)', 'celana', 'Uniqlo', '32', 'Hijau army', 'very_good', null, 'Cargo banyak kantong, bahan ripstop.', 90000, 42000, 2, 'available'),
  ('TL-900011', 'Kemeja Putih Oxford (Contoh)', 'kemeja', 'H&M', 'M', 'Putih', 'good', null, 'Kemeja putih bersih, sudah dicuci.', 65000, 30000, 1, 'available'),
  ('TL-900012', 'Kaos Grafis Vintage (Contoh)', 'kaos', null, 'L', 'Hitam', 'good', null, 'Kaos grafis gaya vintage, sablon masih bagus.', 55000, 20000, 1, 'available'),
  ('TL-900013', 'Jaket Kulit (Contoh)', 'jaket', null, 'L', 'Cokelat', 'very_good', null, 'Jaket kulit asli, sudah dirawat.', 250000, 130000, 0, 'sold'),
  ('TL-900014', 'Dress Musim Panas (Contoh)', 'dress', 'Zara', 'S', 'Kuning', 'like_new', null, 'Dress ringan untuk cuaca panas.', 95000, 45000, 1, 'available'),
  ('TL-900015', 'Celana Chino Krem (Contoh)', 'celana', 'Zara', '30', 'Krem', 'good', null, 'Chino slim, warna netral.', 85000, 40000, 1, 'available'),
  ('TL-900016', 'Sweater Crewneck Putih (Contoh)', 'sweater', 'Uniqlo', 'M', 'Putih', 'very_good', null, 'Crewneck polos, bahan lembut.', 80000, 38000, 2, 'available'),
  ('TL-900017', 'Kaos Polo Putih (Contoh)', 'kaos', 'Lacoste', 'M', 'Putih', 'very_good', null, 'Polo kerah rapi, logo bordir.', 70000, 32000, 1, 'available'),
  ('TL-900018', 'Jaket Bomber Krem (Contoh)', 'jaket', null, 'L', 'Krem', 'good', null, 'Bomber kerah sherpa, hangat.', 130000, 65000, 1, 'available'),
  ('TL-900019', 'Kemeja Biru Muda (Contoh)', 'kemeja', 'Uniqlo', 'L', 'Biru muda', 'very_good', null, 'Kemeja lengan panjang warna pastel.', 70000, 33000, 1, 'available'),
  ('TL-900020', 'Celana Pendek Denim (Contoh)', 'celana', 'Levis', '30', 'Biru', 'minor_defect', 'Ujung bawah sedikit berjumbai, gaya cutoff.', 'Celana pendek denim high-waist.', 50000, 22000, 1, 'available'),
  ('TL-900021', 'Dress Merah Panjang (Contoh)', 'dress', 'Zara', 'S', 'Merah', 'very_good', null, 'Dress panjang untuk acara malam.', 140000, 70000, 0, 'sold'),
  ('TL-900022', 'Cardigan Rajut Krem (Contoh)', 'sweater', null, 'S', 'Krem', 'like_new', null, 'Cardigan chunky knit, sangat hangat.', 80000, 35000, 1, 'available'),
  ('TL-900023', 'Rok Denim Midi (Contoh)', 'rok', 'H&M', 'M', 'Biru', 'good', null, 'Rok denim midi, kancing depan.', 65000, 30000, 1, 'available'),
  ('TL-900024', 'Rok Midi Motif Bunga (Contoh)', 'rok', null, 'M', 'Merah', 'very_good', null, 'Rok midi motif bunga cerah.', 60000, 28000, 1, 'available')
) as v(sku, name, slug, brand, size, color, condition, defect_notes,
       description, price, cost_price, stock, status)
join public.categories c on c.slug = v.slug
on conflict (sku) do nothing;

-- Samakan nama/warna 6 produk pertama bila seed versi lama sudah terlanjur
-- dijalankan (hanya menyentuh produk dummy berlabel "(Contoh)").
update public.products p
set name = v.name, color = v.color
from (values
  ('TL-900001', 'Kemeja Flanel Kotak Abu (Contoh)', 'Abu-abu'),
  ('TL-900002', 'Kaos Polos Putih (Contoh)', 'Putih'),
  ('TL-900003', 'Celana Jeans Slim (Contoh)', 'Biru'),
  ('TL-900004', 'Dress Bunga Vintage (Contoh)', 'Krem'),
  ('TL-900005', 'Jaket Denim (Contoh)', 'Biru muda'),
  ('TL-900006', 'Sweater Rajut Krem (Contoh)', 'Krem')
) as v(sku, name, color)
where p.sku = v.sku and p.name like '%(Contoh)';

-- Foto dummy dari internet. storage_path berisi URL penuh; frontend
-- (src/lib/mappers.ts) meneruskan URL http apa adanya.
-- Langkah 1: ganti foto placeholder SVG lama (data URI) dengan URL internet.
update public.product_images i
set storage_path = v.url
from public.products p
join (values
  ('TL-900001', 'https://images.pexels.com/photos/7223488/pexels-photo-7223488.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900002', 'https://images.pexels.com/photos/8148576/pexels-photo-8148576.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900003', 'https://images.pexels.com/photos/6764124/pexels-photo-6764124.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900004', 'https://images.pexels.com/photos/16564658/pexels-photo-16564658/free-photo-of-woman-in-floral-pattern-dress.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900005', 'https://images.pexels.com/photos/305533/pexels-photo-305533.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900006', 'https://images.pexels.com/photos/6995902/pexels-photo-6995902.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900007', 'https://images.pexels.com/photos/7391123/pexels-photo-7391123.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900008', 'https://images.pexels.com/photos/6339973/pexels-photo-6339973.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900009', 'https://images.pexels.com/photos/8483676/pexels-photo-8483676.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900010', 'https://images.pexels.com/photos/11716436/pexels-photo-11716436.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900011', 'https://images.pexels.com/photos/8460300/pexels-photo-8460300.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900012', 'https://images.pexels.com/photos/30424490/pexels-photo-30424490/free-photo-of-lassige-mode-mit-urban-graphic-tees.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900013', 'https://images.pexels.com/photos/6851454/pexels-photo-6851454.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900014', 'https://images.pexels.com/photos/8991047/pexels-photo-8991047.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900015', 'https://images.pexels.com/photos/9930081/pexels-photo-9930081.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900016', 'https://images.pexels.com/photos/9558776/pexels-photo-9558776.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900017', 'https://images.pexels.com/photos/17984105/pexels-photo-17984105.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900018', 'https://images.pexels.com/photos/21619160/pexels-photo-21619160.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900019', 'https://images.pexels.com/photos/7447366/pexels-photo-7447366.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900020', 'https://images.pexels.com/photos/17135740/pexels-photo-17135740.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900021', 'https://images.pexels.com/photos/1755428/pexels-photo-1755428.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900022', 'https://images.pexels.com/photos/11446751/pexels-photo-11446751.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900023', 'https://images.pexels.com/photos/35182317/pexels-photo-35182317.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900024', 'https://images.pexels.com/photos/29911463/pexels-photo-29911463.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900003', 'https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900006', 'https://images.pexels.com/photos/5710046/pexels-photo-5710046.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900008', 'https://images.pexels.com/photos/7763191/pexels-photo-7763191.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900014', 'https://images.pexels.com/photos/2235073/pexels-photo-2235073.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1)
) as v(sku, url, is_primary, sort_order) on v.sku = p.sku and v.is_primary
where i.product_id = p.id
  and i.is_primary
  and i.storage_path like 'data:%';

-- Langkah 2: masukkan foto yang belum ada. Guard not-exists mencegah dobel
-- saat seed dijalankan ulang; foto utama tidak dimasukkan bila produk sudah
-- punya foto utama (unique index product_images_one_primary).
insert into public.product_images (product_id, storage_path, is_primary, sort_order)
select p.id, v.url, v.is_primary, v.sort_order
from (values
  ('TL-900001', 'https://images.pexels.com/photos/7223488/pexels-photo-7223488.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900002', 'https://images.pexels.com/photos/8148576/pexels-photo-8148576.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900003', 'https://images.pexels.com/photos/6764124/pexels-photo-6764124.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900004', 'https://images.pexels.com/photos/16564658/pexels-photo-16564658/free-photo-of-woman-in-floral-pattern-dress.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900005', 'https://images.pexels.com/photos/305533/pexels-photo-305533.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900006', 'https://images.pexels.com/photos/6995902/pexels-photo-6995902.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900007', 'https://images.pexels.com/photos/7391123/pexels-photo-7391123.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900008', 'https://images.pexels.com/photos/6339973/pexels-photo-6339973.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900009', 'https://images.pexels.com/photos/8483676/pexels-photo-8483676.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900010', 'https://images.pexels.com/photos/11716436/pexels-photo-11716436.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900011', 'https://images.pexels.com/photos/8460300/pexels-photo-8460300.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900012', 'https://images.pexels.com/photos/30424490/pexels-photo-30424490/free-photo-of-lassige-mode-mit-urban-graphic-tees.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900013', 'https://images.pexels.com/photos/6851454/pexels-photo-6851454.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900014', 'https://images.pexels.com/photos/8991047/pexels-photo-8991047.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900015', 'https://images.pexels.com/photos/9930081/pexels-photo-9930081.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900016', 'https://images.pexels.com/photos/9558776/pexels-photo-9558776.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900017', 'https://images.pexels.com/photos/17984105/pexels-photo-17984105.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900018', 'https://images.pexels.com/photos/21619160/pexels-photo-21619160.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900019', 'https://images.pexels.com/photos/7447366/pexels-photo-7447366.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900020', 'https://images.pexels.com/photos/17135740/pexels-photo-17135740.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900021', 'https://images.pexels.com/photos/1755428/pexels-photo-1755428.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900022', 'https://images.pexels.com/photos/11446751/pexels-photo-11446751.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900023', 'https://images.pexels.com/photos/35182317/pexels-photo-35182317.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900024', 'https://images.pexels.com/photos/29911463/pexels-photo-29911463.jpeg?auto=compress&cs=tinysrgb&w=800', true, 0),
  ('TL-900003', 'https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900006', 'https://images.pexels.com/photos/5710046/pexels-photo-5710046.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900008', 'https://images.pexels.com/photos/7763191/pexels-photo-7763191.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1),
  ('TL-900014', 'https://images.pexels.com/photos/2235073/pexels-photo-2235073.jpeg?auto=compress&cs=tinysrgb&w=800', false, 1)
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

-- Pastikan sequence SKU tidak menghasilkan nomor yang sudah dipakai.
select setval('public.sku_seq',
              greatest((select coalesce(max(substring(sku from 4)::bigint), 0)
                        from public.products
                        where sku ~ '^TL-[0-9]+$' and sku not like 'TL-900%'), 1));
