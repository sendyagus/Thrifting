-- Jadikan satu akun staf sebagai administrator pertama ThriftLoop.
--
-- Cara pakai:
-- 1. Buat dulu akunnya di dashboard Supabase: Authentication -> Users -> Add user
--    (isi email + kata sandi, centang Auto Confirm User bila tersedia).
-- 2. Ganti 'admin@contoh.id' di bawah dengan email akun tersebut.
-- 3. Jalankan seluruh berkas ini di SQL Editor.
-- 4. Login di aplikasi dengan email + kata sandi akun itu; menu administrator
--    akan muncul. Akun staf lain yang dibuat sesudahnya otomatis berperan
--    Kasir dan dapat diubah perannya dari menu Pengguna di aplikasi.

insert into public.profiles (id, email, full_name, role, is_active)
select
  u.id,
  u.email,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
           split_part(u.email, '@', 1), 'Administrator'),
  'admin',
  true
from auth.users u
where lower(u.email) = lower('admin@thriftloop.id')  -- <-- GANTI email ini
on conflict (id) do update
  set email = excluded.email, role = 'admin', is_active = true;

-- Periksa hasil: baris berikut harus menampilkan akun admin Anda.
select email, full_name, role, is_active
from public.profiles
where role = 'admin';
