-- ThriftLoop — skema awal sesuai PRD Bab 7
-- Jalankan di Supabase SQL Editor atau `supabase db push`.
-- Urutan: ekstensi & enum -> tabel -> indeks -> fungsi bantu -> RLS -> view -> RPC -> storage.

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------- enum
create type public.user_role as enum ('admin', 'cashier');
create type public.product_status as enum ('draft', 'available', 'sold', 'archived');
create type public.product_condition as enum ('like_new', 'very_good', 'good', 'minor_defect');
create type public.payment_method as enum ('cash', 'qris', 'transfer');
create type public.transaction_status as enum ('completed', 'cancelled');
create type public.movement_reason as enum (
  'initial', 'sale', 'sale_cancel', 'restock', 'damaged', 'lost', 'correction'
);

-- ---------------------------------------------------------------- tabel
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text not null,
  role public.user_role not null default 'cashier',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create sequence public.sku_seq start with 1;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique
    default ('TL-' || lpad(nextval('public.sku_seq')::text, 6, '0')),
  name text not null,
  category_id uuid not null references public.categories (id),
  brand text,
  size text not null,
  color text,
  condition public.product_condition not null default 'good',
  defect_notes text,
  description text,
  price integer not null check (price > 0),
  cost_price integer check (cost_price is null or cost_price >= 0),
  stock integer not null default 1 check (stock >= 0),
  status public.product_status not null default 'draft',
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint defect_notes_required
    check (condition <> 'minor_defect' or coalesce(trim(defect_notes), '') <> '')
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
-- Tepat satu foto utama per produk.
create unique index product_images_one_primary
  on public.product_images (product_id) where is_primary;

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  cashier_id uuid not null references public.profiles (id),
  subtotal integer not null check (subtotal >= 0),
  discount_amount integer not null default 0 check (discount_amount >= 0),
  total integer not null check (total >= 0),
  payment_method public.payment_method not null,
  amount_paid integer not null check (amount_paid >= 0),
  change_amount integer not null default 0 check (change_amount >= 0),
  status public.transaction_status not null default 'completed',
  cancelled_by uuid references public.profiles (id),
  cancelled_at timestamptz,
  cancel_reason text,
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  constraint discount_not_above_subtotal check (discount_amount <= subtotal),
  constraint total_matches check (total = subtotal - discount_amount)
);

create table public.transaction_items (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions (id) on delete cascade,
  product_id uuid not null references public.products (id),
  product_name text not null,
  product_sku text not null,
  category_name text not null default '-',
  unit_price integer not null check (unit_price > 0),
  unit_cost integer check (unit_cost is null or unit_cost >= 0),
  quantity integer not null check (quantity > 0),
  line_total integer not null check (line_total >= 0)
);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id),
  change_qty integer not null check (change_qty <> 0),
  stock_before integer not null check (stock_before >= 0),
  stock_after integer not null check (stock_after >= 0),
  reason public.movement_reason not null,
  note text,
  reference_id uuid references public.transactions (id),
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.store_settings (
  id integer primary key default 1 check (id = 1),
  name text not null default 'ThriftLoop Store',
  description text not null default '',
  address text not null default '',
  opening_hours text not null default '',
  whatsapp_number text not null default '',
  logo_path text,
  updated_at timestamptz not null default now()
);
insert into public.store_settings (id) values (1) on conflict (id) do nothing;

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles (id),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create sequence public.trx_seq start with 1;

create unique index profiles_email_unique_idx
  on public.profiles (lower(email)) where email is not null;

-- ---------------------------------------------------------------- indeks
create index products_status_category_idx on public.products (status, category_id);
create index products_sku_idx on public.products (sku);
create index products_name_trgm_idx on public.products using gin (name gin_trgm_ops);
create index product_images_product_idx on public.product_images (product_id);
create index transactions_created_idx on public.transactions (created_at desc);
create index transactions_cashier_idx on public.transactions (cashier_id, created_at desc);
create index transaction_items_transaction_idx on public.transaction_items (transaction_id);
create index stock_movements_product_idx on public.stock_movements (product_id, created_at desc);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

-- updated_at otomatis
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger categories_touch before update on public.categories
  for each row execute function public.touch_updated_at();
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create trigger store_settings_touch before update on public.store_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- fungsi bantu peran
create or replace function public.current_role()
returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles
  where id = auth.uid() and is_active
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role() = 'admin', false)
$$;

create or replace function public.is_active_staff()
returns boolean
language sql stable security definer set search_path = public as $$
  select public.current_role() is not null
$$;

-- Profil otomatis untuk pengguna Auth baru: peran bawaan kasir.
-- Administrator pertama dinaikkan lewat supabase/bootstrap_admin.sql.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role, is_active)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      split_part(new.email, '@', 1),
      'Staf'
    ),
    'cashier',
    true
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when public.profiles.full_name in ('', 'Staf') then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Isi profil untuk pengguna Auth yang sudah ada sebelum migrasi ini.
insert into public.profiles (id, email, full_name, role, is_active)
select id, email,
       coalesce(nullif(trim(raw_user_meta_data ->> 'full_name'), ''),
                split_part(email, '@', 1), 'Staf'),
       'cashier', true
from auth.users
on conflict (id) do update set email = excluded.email;

-- ---------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.stock_movements enable row level security;
alter table public.transactions enable row level security;
alter table public.transaction_items enable row level security;
alter table public.store_settings enable row level security;
alter table public.audit_logs enable row level security;

-- profiles: baca profil sendiri; administrator mengelola semua.
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin() or public.is_active_staff());
create policy profiles_admin_write on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- categories: publik melihat yang aktif, staf melihat semua, admin menulis.
create policy categories_public_select on public.categories
  for select to anon using (is_active);
create policy categories_staff_select on public.categories
  for select to authenticated using (public.is_active_staff());
create policy categories_admin_write on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- products: HANYA administrator yang mengakses tabel langsung (termasuk
-- cost_price). Publik dan kasir membaca lewat view tanpa cost_price di bawah.
create policy products_admin_all on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- product_images: publik membaca (untuk katalog), admin menulis.
create policy product_images_public_select on public.product_images
  for select to anon, authenticated using (true);
create policy product_images_admin_write on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- stock_movements: staf membaca; penulisan lewat RPC / administrator.
create policy stock_movements_staff_select on public.stock_movements
  for select to authenticated using (public.is_active_staff());
create policy stock_movements_admin_insert on public.stock_movements
  for insert to authenticated with check (public.is_admin() and created_by = auth.uid());

-- transactions: kasir membaca miliknya, admin semua.
-- Insert/update hanya lewat RPC create_sale / cancel_sale (security definer).
create policy transactions_select on public.transactions
  for select to authenticated
  using (public.is_admin() or cashier_id = auth.uid());
-- Tabel item hanya untuk administrator karena memuat unit_cost (harga modal).
-- Kasir membaca view transaction_items_safe tanpa unit_cost di bawah.
create policy transaction_items_admin_select on public.transaction_items
  for select to authenticated using (public.is_admin());

-- store_settings: publik membaca, admin mengubah.
create policy store_settings_public_select on public.store_settings
  for select to anon, authenticated using (true);
create policy store_settings_admin_write on public.store_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- audit_logs: staf mencatat aksinya sendiri, hanya admin membaca.
create policy audit_logs_insert_own on public.audit_logs
  for insert to authenticated
  with check (public.is_active_staff() and actor_id = auth.uid());
create policy audit_logs_admin_select on public.audit_logs
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------- view tanpa cost_price
-- View berjalan sebagai pemilik (security definer implisit) sehingga dapat
-- membaca products, tetapi kolom cost_price tidak pernah disertakan.
create view public.public_products as
select id, sku, name, category_id, brand, size, color, condition,
       defect_notes, description, price, stock, status, created_at, updated_at
from public.products
where status = 'available' and stock > 0;

create view public.staff_products as
select id, sku, name, category_id, brand, size, color, condition,
       defect_notes, description, price, stock, status, created_by,
       created_at, updated_at
from public.products
where public.is_active_staff();

grant select on public.public_products to anon, authenticated;
grant select on public.staff_products to authenticated;

-- Item transaksi tanpa harga modal untuk kasir (miliknya) dan administrator.
create view public.transaction_items_safe as
select ti.id, ti.transaction_id, ti.product_id, ti.product_name,
       ti.product_sku, ti.category_name, ti.unit_price, ti.quantity, ti.line_total
from public.transaction_items ti
join public.transactions t on t.id = ti.transaction_id
where public.is_admin() or t.cashier_id = auth.uid();

grant select on public.transaction_items_safe to authenticated;

-- Hak akses tabel untuk peran PostgREST (RLS tetap membatasi barisnya).
grant select on public.categories, public.product_images, public.store_settings
  to anon, authenticated;
grant select, insert, update, delete on
  public.categories, public.products, public.product_images, public.profiles
  to authenticated;
grant select, insert on public.stock_movements, public.audit_logs to authenticated;
grant select on public.transactions, public.transaction_items to authenticated;
grant update on public.store_settings to authenticated;
grant usage, select on sequence public.sku_seq to authenticated;

-- ---------------------------------------------------------------- RPC create_sale
-- p_items: jsonb array [{"product_id": "...", "quantity": 1}, ...]
create or replace function public.create_sale(
  p_items jsonb,
  p_discount_amount integer,
  p_payment_method public.payment_method,
  p_amount_paid integer,
  p_idempotency_key text
)
returns public.transactions
language plpgsql security definer set search_path = public as $$
declare
  v_role public.user_role := public.current_role();
  v_existing public.transactions;
  v_item jsonb;
  v_product public.products;
  v_subtotal integer := 0;
  v_total integer;
  v_amount_paid integer;
  v_code text;
  v_trx public.transactions;
  v_category_name text;
begin
  if v_role is null then
    raise exception 'Akun tidak aktif atau belum login';
  end if;

  select * into v_existing from public.transactions
  where idempotency_key = p_idempotency_key;
  if found then
    return v_existing;
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang kosong';
  end if;

  -- Kunci baris produk dan validasi stok (mencegah oversell bersamaan).
  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products
    where id = (v_item ->> 'product_id')::uuid
    for update;
    if not found then
      raise exception 'Produk tidak ditemukan';
    end if;
    if v_product.status <> 'available' or v_product.stock <= 0 then
      raise exception 'Produk % tidak tersedia', v_product.sku;
    end if;
    if (v_item ->> 'quantity')::integer <= 0 then
      raise exception 'Jumlah item tidak valid';
    end if;
    if (v_item ->> 'quantity')::integer > v_product.stock then
      raise exception 'Stok % tidak cukup (tersedia %)', v_product.sku, v_product.stock;
    end if;
    v_subtotal := v_subtotal + v_product.price * (v_item ->> 'quantity')::integer;
  end loop;

  if p_discount_amount < 0 then
    raise exception 'Diskon tidak boleh negatif';
  end if;
  if p_discount_amount > v_subtotal then
    raise exception 'Diskon melebihi subtotal';
  end if;
  if v_role = 'cashier' and p_discount_amount > floor(v_subtotal * 0.10) then
    raise exception 'Kasir hanya boleh memberi diskon maksimal 10%%';
  end if;

  v_total := v_subtotal - p_discount_amount;
  v_amount_paid := case when p_payment_method = 'cash' then p_amount_paid else v_total end;
  if p_payment_method = 'cash' and v_amount_paid < v_total then
    raise exception 'Uang diterima kurang dari total';
  end if;

  v_code := 'TRX-' || to_char(now() at time zone 'Asia/Jakarta', 'YYYYMMDD')
            || '-' || lpad(nextval('public.trx_seq')::text, 4, '0');

  insert into public.transactions (
    code, cashier_id, subtotal, discount_amount, total, payment_method,
    amount_paid, change_amount, idempotency_key
  ) values (
    v_code, auth.uid(), v_subtotal, p_discount_amount, v_total, p_payment_method,
    v_amount_paid, v_amount_paid - v_total, p_idempotency_key
  ) returning * into v_trx;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products
    where id = (v_item ->> 'product_id')::uuid;
    select name into v_category_name from public.categories
    where id = v_product.category_id;

    insert into public.transaction_items (
      transaction_id, product_id, product_name, product_sku, category_name,
      unit_price, unit_cost, quantity, line_total
    ) values (
      v_trx.id, v_product.id, v_product.name, v_product.sku,
      coalesce(v_category_name, '-'), v_product.price, v_product.cost_price,
      (v_item ->> 'quantity')::integer,
      v_product.price * (v_item ->> 'quantity')::integer
    );

    insert into public.stock_movements (
      product_id, change_qty, stock_before, stock_after, reason,
      reference_id, created_by
    ) values (
      v_product.id, -(v_item ->> 'quantity')::integer,
      v_product.stock, v_product.stock - (v_item ->> 'quantity')::integer,
      'sale', v_trx.id, auth.uid()
    );

    update public.products
    set stock = stock - (v_item ->> 'quantity')::integer,
        status = case
          when stock - (v_item ->> 'quantity')::integer <= 0 then 'sold'::public.product_status
          else status
        end
    where id = v_product.id;
  end loop;

  return v_trx;
end;
$$;

-- ---------------------------------------------------------------- RPC cancel_sale
create or replace function public.cancel_sale(
  p_transaction_id uuid,
  p_reason text
)
returns public.transactions
language plpgsql security definer set search_path = public as $$
declare
  v_trx public.transactions;
  v_item public.transaction_items;
  v_product public.products;
begin
  if not public.is_admin() then
    raise exception 'Hanya administrator yang dapat membatalkan transaksi';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'Alasan pembatalan wajib diisi';
  end if;

  select * into v_trx from public.transactions
  where id = p_transaction_id for update;
  if not found then
    raise exception 'Transaksi tidak ditemukan';
  end if;
  if v_trx.status = 'cancelled' then
    raise exception 'Transaksi sudah dibatalkan';
  end if;
  if v_trx.created_at < now() - interval '7 days' then
    raise exception 'Transaksi berumur lebih dari 7 hari tidak dapat dibatalkan';
  end if;

  update public.transactions
  set status = 'cancelled', cancelled_by = auth.uid(),
      cancelled_at = now(), cancel_reason = trim(p_reason)
  where id = v_trx.id
  returning * into v_trx;

  for v_item in
    select * from public.transaction_items where transaction_id = v_trx.id
  loop
    select * into v_product from public.products
    where id = v_item.product_id for update;

    insert into public.stock_movements (
      product_id, change_qty, stock_before, stock_after, reason, note,
      reference_id, created_by
    ) values (
      v_product.id, v_item.quantity, v_product.stock,
      v_product.stock + v_item.quantity, 'sale_cancel', trim(p_reason),
      v_trx.id, auth.uid()
    );

    update public.products
    set stock = stock + v_item.quantity,
        status = case when status = 'sold' then 'available'::public.product_status
                      else status end
    where id = v_product.id;
  end loop;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, detail)
  values (auth.uid(), 'cancel_transaction', 'transaction', v_trx.id::text,
          jsonb_build_object('code', v_trx.code, 'reason', trim(p_reason)));

  return v_trx;
end;
$$;

-- ---------------------------------------------------------------- RPC adjust_stock
create or replace function public.adjust_stock(
  p_product_id uuid,
  p_change_qty integer,
  p_reason public.movement_reason,
  p_note text default ''
)
returns public.products
language plpgsql security definer set search_path = public as $$
declare
  v_product public.products;
begin
  if not public.is_admin() then
    raise exception 'Hanya administrator yang dapat menyesuaikan stok';
  end if;
  if p_change_qty = 0 then
    raise exception 'Perubahan stok tidak boleh nol';
  end if;
  if p_reason not in ('restock', 'damaged', 'lost', 'correction') then
    raise exception 'Alasan penyesuaian tidak valid';
  end if;

  select * into v_product from public.products
  where id = p_product_id for update;
  if not found then
    raise exception 'Produk tidak ditemukan';
  end if;
  if v_product.stock + p_change_qty < 0 then
    raise exception 'Stok tidak boleh negatif';
  end if;

  insert into public.stock_movements (
    product_id, change_qty, stock_before, stock_after, reason, note, created_by
  ) values (
    v_product.id, p_change_qty, v_product.stock,
    v_product.stock + p_change_qty, p_reason, coalesce(p_note, ''), auth.uid()
  );

  update public.products
  set stock = stock + p_change_qty,
      status = case
        when status = 'archived' or status = 'draft' then status
        when stock + p_change_qty > 0 then 'available'::public.product_status
        else 'sold'::public.product_status
      end
  where id = v_product.id
  returning * into v_product;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, detail)
  values (auth.uid(), 'adjust_stock', 'product', v_product.id::text,
          jsonb_build_object('sku', v_product.sku, 'change_qty', p_change_qty,
                             'reason', p_reason));

  return v_product;
end;
$$;

revoke all on function public.create_sale(jsonb, integer, public.payment_method, integer, text) from public;
revoke all on function public.cancel_sale(uuid, text) from public;
revoke all on function public.adjust_stock(uuid, integer, public.movement_reason, text) from public;
grant execute on function public.create_sale(jsonb, integer, public.payment_method, integer, text) to authenticated;
grant execute on function public.cancel_sale(uuid, text) to authenticated;
grant execute on function public.adjust_stock(uuid, integer, public.movement_reason, text) to authenticated;

-- ---------------------------------------------------------------- storage foto produk
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy product_images_storage_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');
create policy product_images_storage_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());
