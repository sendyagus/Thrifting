-- Data awal ThriftLoop: kategori dan pengaturan toko contoh.
-- Jalankan setelah migrasi. Ganti nilai contoh dengan data toko sebenarnya.
-- Akun staf dibuat lewat Supabase Auth, lalu tambahkan baris profiles-nya:
--   insert into public.profiles (id, full_name, role)
--   values ('<uuid dari auth.users>', 'Nama Admin', 'admin');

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
