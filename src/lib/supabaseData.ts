import type { SupabaseClient } from '@supabase/supabase-js'
import type {
  Category, Database, PaymentMethod, Product, ProductImage, Role,
  StoreSettings, User,
} from '../types'
import {
  friendlySupabaseError, mapAuditLog, mapCategory, mapMovement, mapProduct,
  mapProductImage, mapProfile, mapSettings, mapTransaction, mapTransactionItem,
  storagePathFromUrl, type Row,
} from './mappers'
import { slugify, uid } from './format'

/**
 * Lapisan data Supabase. Seluruh nama tabel/view/RPC di berkas ini harus
 * persis cocok dengan supabase/migrations/20261213000000_init_thriftloop.sql:
 * tabel profiles/categories/products/product_images/stock_movements/
 * transactions/transaction_items/store_settings/audit_logs,
 * view public_products/staff_products/transaction_items_safe,
 * RPC create_sale/cancel_sale/adjust_stock, bucket product-images.
 */

export interface ProductInput {
  id: string | null
  name: string
  categoryId: string
  brand: string
  size: string
  color: string
  condition: Product['condition']
  defectNotes: string
  description: string
  price: number
  costPrice: number | null
  stock: number
  status: Product['status']
  images: ProductImage[]
}

function check<T>(result: { data: T; error: unknown }): T {
  if (result.error) throw new Error(friendlySupabaseError(result.error))
  return result.data
}

export async function fetchProfile(
  client: SupabaseClient, userId: string,
): Promise<User | null> {
  const { data, error } = await client
    .from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw new Error(friendlySupabaseError(error))
  return data ? mapProfile(data as Row) : null
}

const EMPTY_SETTINGS: StoreSettings = {
  name: 'ThriftLoop Store', description: '', address: '',
  openingHours: '', whatsappNumber: '', logoUrl: '',
}

/**
 * Muat seluruh data yang boleh dilihat pengguna saat ini ke bentuk Database
 * yang sama dengan mode demo, agar halaman tidak perlu tahu sumber datanya.
 * Publik: katalog dari public_products (tanpa cost_price).
 * Kasir: staff_products + transaksi miliknya (RLS) + item via view aman.
 * Admin: tabel products penuh (termasuk cost_price) + audit.
 */
export async function loadSupabaseDatabase(
  client: SupabaseClient, supabaseUrl: string, user: User | null,
): Promise<Database> {
  const isAdmin = user?.role === 'admin'
  const isStaff = user !== null

  const [categoriesRes, settingsRes, productsRes, imagesRes] = await Promise.all([
    client.from('categories').select('*').order('sort_order'),
    client.from('store_settings').select('*').eq('id', 1).maybeSingle(),
    isAdmin
      ? client.from('products').select('*').order('created_at', { ascending: false })
      : isStaff
        ? client.from('staff_products').select('*').order('created_at', { ascending: false })
        : client.from('public_products').select('*').order('created_at', { ascending: false }),
    client.from('product_images').select('*').order('sort_order'),
  ])
  const categoryRows = check(categoriesRes) as Row[] | null
  const settingsRow = check(settingsRes) as Row | null
  const productRows = check(productsRes) as Row[] | null
  const imageRows = check(imagesRes) as Row[] | null

  const imagesByProduct = new Map<string, ProductImage[]>()
  for (const row of imageRows ?? []) {
    const pid = String(row.product_id)
    const list = imagesByProduct.get(pid) ?? []
    list.push(mapProductImage(row, supabaseUrl))
    imagesByProduct.set(pid, list)
  }
  const products = (productRows ?? []).map((row) =>
    mapProduct(row, imagesByProduct.get(String(row.id)) ?? []))
  const categories = (categoryRows ?? []).map(mapCategory)
  const settings = settingsRow ? mapSettings(settingsRow, supabaseUrl) : EMPTY_SETTINGS

  let users: User[] = []
  let transactions: Database['transactions'] = []
  let movements: Database['movements'] = []
  let auditLogs: Database['auditLogs'] = []

  if (isStaff) {
    const [profilesRes, trxRes, itemsRes, movementsRes, auditRes] = await Promise.all([
      client.from('profiles').select('*').order('full_name'),
      client.from('transactions').select('*')
        .order('created_at', { ascending: false }).limit(2000),
      isAdmin
        ? client.from('transaction_items').select('*')
        : client.from('transaction_items_safe').select('*'),
      client.from('stock_movements').select('*')
        .order('created_at', { ascending: false }).limit(500),
      isAdmin
        ? client.from('audit_logs').select('*')
            .order('created_at', { ascending: false }).limit(500)
        : Promise.resolve({ data: [], error: null }),
    ])
    users = ((check(profilesRes) as Row[] | null) ?? []).map(mapProfile)
    const nameOf = (id: string) => users.find((u) => u.id === id)?.name ?? 'Staf'
    const itemsByTrx = new Map<string, ReturnType<typeof mapTransactionItem>[]>()
    for (const row of (check(itemsRes) as Row[] | null) ?? []) {
      const tid = String(row.transaction_id)
      const list = itemsByTrx.get(tid) ?? []
      list.push(mapTransactionItem(row))
      itemsByTrx.set(tid, list)
    }
    transactions = ((check(trxRes) as Row[] | null) ?? []).map((row) =>
      mapTransaction(row, itemsByTrx.get(String(row.id)) ?? [], nameOf))
    const productOf = (id: string) => products.find((p) => p.id === id)
    const codeOf = (id: string) => transactions.find((t) => t.id === id)?.code ?? ''
    movements = ((check(movementsRes) as Row[] | null) ?? []).map((row) =>
      mapMovement(row, productOf, codeOf, nameOf))
    auditLogs = ((check(auditRes) as Row[] | null) ?? []).map((row) =>
      mapAuditLog(row, nameOf))
  }

  return {
    users, categories, products, movements, transactions, settings, auditLogs,
    counters: { sku: 0, trx: 0 },
  }
}

export async function insertAudit(
  client: SupabaseClient, actor: User,
  action: string, entityType: string, entityId: string, detail: string,
): Promise<void> {
  const { error } = await client.from('audit_logs').insert({
    actor_id: actor.id, action, entity_type: entityType,
    entity_id: entityId, detail: { message: detail },
  })
  if (error) console.warn('Gagal menulis log audit:', friendlySupabaseError(error))
}

async function uploadDataUrl(
  client: SupabaseClient, path: string, dataUrl: string,
): Promise<string> {
  const blob = await (await fetch(dataUrl)).blob()
  const { error } = await client.storage
    .from('product-images').upload(path, blob, { contentType: 'image/jpeg', upsert: true })
  if (error) throw new Error(friendlySupabaseError(error))
  return path
}

/**
 * Simpan produk (baru/ubah) beserta fotonya.
 * SKU produk baru dibuat sequence database (format TL-000123).
 * Perubahan stok pada produk lama dicatat lewat RPC adjust_stock agar
 * mutasinya tercatat; stok awal produk baru dicatat sebagai mutasi initial.
 */
export async function saveProductSupabase(
  client: SupabaseClient, actor: User, input: ProductInput,
  previous: Product | undefined,
): Promise<string> {
  const fields = {
    name: input.name.trim(),
    category_id: input.categoryId,
    brand: input.brand.trim() || null,
    size: input.size.trim(),
    color: input.color.trim() || null,
    condition: input.condition,
    defect_notes: input.defectNotes.trim() || null,
    description: input.description.trim() || null,
    price: input.price,
    cost_price: input.costPrice,
  }

  let productId: string
  let sku: string
  if (input.id) {
    productId = input.id
    sku = previous?.sku ?? ''
    check(await client.from('products').update(fields).eq('id', productId))
    const stockBefore = previous?.stock ?? input.stock
    if (input.stock !== stockBefore) {
      check(await client.rpc('adjust_stock', {
        p_product_id: productId,
        p_change_qty: input.stock - stockBefore,
        p_reason: 'correction',
        p_note: 'Perubahan stok lewat formulir produk',
      }))
    }
  } else {
    // Mulai sebagai draft; status akhir dipasang setelah foto tersinkron
    // agar katalog tidak menampilkan produk tersedia tanpa foto utama.
    const row = check(await client.from('products').insert({
      ...fields, stock: input.stock, status: 'draft', created_by: actor.id,
    }).select('id, sku').single()) as Row
    productId = String(row.id)
    sku = String(row.sku)
    if (input.stock > 0) {
      check(await client.from('stock_movements').insert({
        product_id: productId, change_qty: input.stock, stock_before: 0,
        stock_after: input.stock, reason: 'initial', note: '', created_by: actor.id,
      }))
    }
  }

  await syncProductImages(client, productId, input.images, previous?.images ?? [])
  check(await client.from('products')
    .update({ status: input.status }).eq('id', productId))
  await insertAudit(client, actor,
    input.id ? 'update_product' : 'create_product', 'product', productId,
    `${input.id ? 'Mengubah' : 'Menambah'} produk ${sku} ${input.name}`)
  return sku
}

async function syncProductImages(
  client: SupabaseClient, productId: string,
  images: ProductImage[], previous: ProductImage[],
): Promise<void> {
  // Unggah foto baru (data URL hasil kompresi) ke Storage.
  const resolved: { path: string; isPrimary: boolean }[] = []
  for (const img of images) {
    if (img.url.startsWith('data:')) {
      const path = await uploadDataUrl(
        client, `products/${productId}/${uid()}.jpg`, img.url)
      resolved.push({ path, isPrimary: img.isPrimary })
    } else {
      const path = img.storagePath ?? storagePathFromUrl(img.url) ?? img.url
      resolved.push({ path, isPrimary: img.isPrimary })
    }
  }
  // Ganti seluruh baris foto (menghindari konflik indeks satu-foto-utama).
  check(await client.from('product_images').delete().eq('product_id', productId))
  if (resolved.length > 0) {
    check(await client.from('product_images').insert(
      resolved.map((r, i) => ({
        product_id: productId, storage_path: r.path,
        is_primary: r.isPrimary, sort_order: i,
      })),
    ))
  }
  // Hapus berkas lama yang tidak lagi dipakai (sejauh aman: abaikan kegagalan).
  const kept = new Set(resolved.map((r) => r.path))
  const removed = previous
    .map((i) => i.storagePath ?? storagePathFromUrl(i.url))
    .filter((p): p is string => !!p && !kept.has(p) && !/^(https?:|data:)/.test(p))
  if (removed.length > 0) {
    const { error } = await client.storage.from('product-images').remove(removed)
    if (error) console.warn('Gagal menghapus foto lama:', friendlySupabaseError(error))
  }
}

export async function archiveProductSupabase(
  client: SupabaseClient, actor: User, product: Product,
): Promise<void> {
  check(await client.from('products')
    .update({ status: 'archived' }).eq('id', product.id))
  await insertAudit(client, actor, 'archive_product', 'product', product.id,
    `Mengarsipkan produk ${product.sku} ${product.name}`)
}

export async function createCategorySupabase(
  client: SupabaseClient, actor: User, name: string, existing: Category[],
): Promise<void> {
  let slug = slugify(name) || `kategori-${uid()}`
  if (existing.some((c) => c.slug === slug)) slug = `${slug}-${uid().slice(0, 4)}`
  const row = check(await client.from('categories').insert({
    name: name.trim(), slug, sort_order: existing.length + 1, is_active: true,
  }).select('id').single()) as Row
  await insertAudit(client, actor, 'create_category', 'category', String(row.id),
    `Menambah kategori ${name.trim()}`)
}

export async function moveCategorySupabase(
  client: SupabaseClient, categories: Category[], id: string, dir: -1 | 1,
): Promise<void> {
  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder)
  const idx = sorted.findIndex((c) => c.id === id)
  const swap = sorted[idx + dir]
  if (!swap) return
  const current = sorted[idx]
  check(await client.from('categories')
    .update({ sort_order: swap.sortOrder }).eq('id', current.id))
  check(await client.from('categories')
    .update({ sort_order: current.sortOrder }).eq('id', swap.id))
}

export async function toggleCategorySupabase(
  client: SupabaseClient, actor: User, category: Category,
): Promise<void> {
  check(await client.from('categories')
    .update({ is_active: !category.isActive }).eq('id', category.id))
  await insertAudit(client, actor, 'toggle_category', 'category', category.id,
    `${category.isActive ? 'Menonaktifkan' : 'Mengaktifkan'} kategori ${category.name}`)
}

export async function deleteCategorySupabase(
  client: SupabaseClient, actor: User, category: Category,
): Promise<void> {
  check(await client.from('categories').delete().eq('id', category.id))
  await insertAudit(client, actor, 'delete_category', 'category', category.id,
    `Menghapus kategori ${category.name}`)
}

export async function adjustStockSupabase(
  client: SupabaseClient, productId: string, changeQty: number,
  reason: 'restock' | 'damaged' | 'lost' | 'correction', note: string,
): Promise<void> {
  check(await client.rpc('adjust_stock', {
    p_product_id: productId, p_change_qty: changeQty,
    p_reason: reason, p_note: note,
  }))
}

export async function updateUserSupabase(
  client: SupabaseClient, actor: User, target: User,
  changes: { role?: Role; isActive?: boolean }, detail: string,
): Promise<void> {
  const patch: Row = {}
  if (changes.role) patch.role = changes.role
  if (changes.isActive !== undefined) patch.is_active = changes.isActive
  check(await client.from('profiles').update(patch).eq('id', target.id))
  await insertAudit(client, actor, 'update_user', 'user', target.id, detail)
}

export async function saveSettingsSupabase(
  client: SupabaseClient, actor: User, settings: StoreSettings,
): Promise<void> {
  let logoPath: string | null = null
  if (settings.logoUrl.startsWith('data:')) {
    logoPath = await uploadDataUrl(client, `settings/logo-${uid()}.jpg`, settings.logoUrl)
  } else if (settings.logoUrl) {
    logoPath = storagePathFromUrl(settings.logoUrl) ?? settings.logoUrl
  }
  check(await client.from('store_settings').update({
    name: settings.name, description: settings.description,
    address: settings.address, opening_hours: settings.openingHours,
    whatsapp_number: settings.whatsappNumber, logo_path: logoPath,
  }).eq('id', 1))
  await insertAudit(client, actor, 'update_settings', 'store_settings', '1',
    'Mengubah pengaturan toko')
}

export interface SaleRpcInput {
  items: { productId: string; quantity: number }[]
  discountAmount: number
  paymentMethod: PaymentMethod
  amountPaid: number
  idempotencyKey: string
}

/** Transaksi kasir lewat RPC create_sale; mengembalikan baris transaksi. */
export async function createSaleSupabase(
  client: SupabaseClient, input: SaleRpcInput,
): Promise<Row> {
  const data = check(await client.rpc('create_sale', {
    p_items: input.items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
    p_discount_amount: input.discountAmount,
    p_payment_method: input.paymentMethod,
    p_amount_paid: input.amountPaid,
    p_idempotency_key: input.idempotencyKey,
  }))
  return data as Row
}

export async function cancelSaleSupabase(
  client: SupabaseClient, transactionId: string, reason: string,
): Promise<void> {
  check(await client.rpc('cancel_sale', {
    p_transaction_id: transactionId, p_reason: reason,
  }))
}
