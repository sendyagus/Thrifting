-- Data awal ThriftLoop (OPSIONAL): kategori, pengaturan toko contoh, dan
-- beberapa produk contoh agar katalog langsung terlihat saat pertama dicoba.
-- Jalankan setelah migrasi 20261213000000_init_thriftloop.sql.
-- Aman dijalankan ulang: kategori/produk contoh tidak akan dobel.
-- Ganti nilai contoh dengan data toko sebenarnya, lalu arsipkan produk contoh
-- dari menu Produk di aplikasi bila sudah tidak diperlukan.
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

-- Produk contoh (SKU seri 900xxx agar tidak bentrok dengan sequence).
insert into public.products
  (sku, name, category_id, brand, size, color, condition, defect_notes,
   description, price, cost_price, stock, status)
select v.sku, v.name, c.id, v.brand, v.size, v.color,
       v.condition::public.product_condition, v.defect_notes,
       v.description, v.price, v.cost_price, v.stock, 'available'
from (values
  ('TL-900001', 'Kemeja Flanel Kotak Merah (Contoh)', 'kemeja', 'Uniqlo', 'M', 'Merah', 'very_good', null, 'Kemeja flanel lengan panjang, bahan adem.', 65000, 30000, 1),
  ('TL-900002', 'Kaos Polos Putih (Contoh)', 'kaos', 'H&M', 'L', 'Putih', 'good', null, 'Kaos polos basic, cocok untuk layering.', 35000, 15000, 3),
  ('TL-900003', 'Celana Jeans Slim (Contoh)', 'celana', 'Levis', '32', 'Biru', 'very_good', null, 'Jeans slim fit, warna masih pekat.', 95000, 45000, 1),
  ('TL-900004', 'Dress Bunga Vintage (Contoh)', 'dress', null, 'S', 'Krem', 'minor_defect', 'Noda kecil di bagian bawah, hampir tidak terlihat.', 'Dress vintage motif bunga.', 85000, 40000, 1),
  ('TL-900005', 'Jaket Denim (Contoh)', 'jaket', 'Zara', 'M', 'Biru muda', 'like_new', null, 'Jaket denim seperti baru, kancing lengkap.', 120000, 60000, 1),
  ('TL-900006', 'Sweater Rajut (Contoh)', 'sweater', null, 'L', 'Cokelat', 'good', null, 'Sweater rajut hangat untuk musim hujan.', 55000, null, 1)
) as v(sku, name, slug, brand, size, color, condition, defect_notes,
       description, price, cost_price, stock)
join public.categories c on c.slug = v.slug
on conflict (sku) do nothing;

-- Foto placeholder contoh (SVG data URI; foto asli diunggah dari aplikasi
-- ke bucket Storage product-images).
insert into public.product_images (product_id, storage_path, is_primary, sort_order)
select p.id,
       'data:image/svg+xml;charset=utf-8,' ||
       replace(replace(
         '<svg xmlns=''http://www.w3.org/2000/svg'' width=''800'' height=''1000''>' ||
         '<rect width=''800'' height=''1000'' fill=''#bbf7d0''/>' ||
         '<text x=''400'' y=''520'' font-size=''220'' text-anchor=''middle''>👕</text>' ||
         '<text x=''400'' y=''640'' font-family=''sans-serif'' font-size=''36'' fill=''#166534'' text-anchor=''middle''>Foto Contoh</text></svg>',
         '#', '%23'), ' ', '%20'),
       true, 0
from public.products p
where p.sku like 'TL-9000%'
  and not exists (
    select 1 from public.product_images i where i.product_id = p.id
  );

-- Pastikan sequence SKU tidak menghasilkan nomor yang sudah dipakai.
select setval('public.sku_seq',
              greatest((select coalesce(max(substring(sku from 4)::bigint), 0)
                        from public.products
                        where sku ~ '^TL-[0-9]+$' and sku not like 'TL-900%'), 1));
