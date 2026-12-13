import type {
  AuditLog, Category, Product, ProductImage, StockMovement, StoreSettings,
  Transaction, TransactionItem, User,
} from '../types'

/**
 * Pemetaan baris Supabase (snake_case) ke tipe aplikasi (camelCase).
 * Fungsi-fungsi ini murni agar dapat diuji tanpa server (tests/mappers.test.ts).
 */

export type Row = Record<string, unknown>

const str = (v: unknown, fallback = ''): string =>
  typeof v === 'string' ? v : v == null ? fallback : String(v)
const num = (v: unknown, fallback = 0): number => {
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : fallback
}
const numOrNull = (v: unknown): number | null =>
  v == null ? null : Number.isFinite(Number(v)) ? Number(v) : null
const bool = (v: unknown): boolean => v === true

/** URL publik berkas di bucket product-images; data URI / URL penuh diteruskan apa adanya. */
export function storagePublicUrl(supabaseUrl: string, path: string): string {
  if (!path) return ''
  if (/^(https?:|data:|blob:)/.test(path)) return path
  return `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/product-images/${path.replace(/^\//, '')}`
}

/** Kebalikan storagePublicUrl: ambil path bucket dari URL publik, bila ada. */
export function storagePathFromUrl(url: string): string | null {
  const marker = '/storage/v1/object/public/product-images/'
  const idx = url.indexOf(marker)
  return idx >= 0 ? decodeURIComponent(url.slice(idx + marker.length)) : null
}

export function mapProfile(row: Row): User {
  return {
    id: str(row.id),
    name: str(row.full_name, 'Staf'),
    email: str(row.email),
    password: '', // dikelola Supabase Auth
    role: row.role === 'admin' ? 'admin' : 'cashier',
    isActive: bool(row.is_active),
    createdAt: str(row.created_at),
  }
}

export function mapCategory(row: Row): Category {
  return {
    id: str(row.id),
    name: str(row.name),
    slug: str(row.slug),
    sortOrder: num(row.sort_order),
    isActive: bool(row.is_active),
  }
}

export function mapProductImage(row: Row, supabaseUrl: string): ProductImage {
  const path = str(row.storage_path)
  return {
    id: str(row.id),
    url: storagePublicUrl(supabaseUrl, path),
    isPrimary: bool(row.is_primary),
    storagePath: path,
  }
}

export function mapProduct(row: Row, images: ProductImage[]): Product {
  return {
    id: str(row.id),
    sku: str(row.sku),
    name: str(row.name),
    categoryId: str(row.category_id),
    brand: str(row.brand),
    size: str(row.size),
    color: str(row.color),
    condition: (str(row.condition, 'good') || 'good') as Product['condition'],
    defectNotes: str(row.defect_notes),
    description: str(row.description),
    price: num(row.price),
    // View publik/kasir tidak menyertakan cost_price -> null (tidak pernah bocor).
    costPrice: numOrNull(row.cost_price),
    stock: num(row.stock),
    status: (str(row.status, 'draft') || 'draft') as Product['status'],
    images,
    createdBy: str(row.created_by),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  }
}

export function mapSettings(row: Row, supabaseUrl: string): StoreSettings {
  const logo = str(row.logo_path)
  return {
    name: str(row.name, 'ThriftLoop Store'),
    description: str(row.description),
    address: str(row.address),
    openingHours: str(row.opening_hours),
    whatsappNumber: str(row.whatsapp_number),
    logoUrl: logo ? storagePublicUrl(supabaseUrl, logo) : '',
  }
}

export function mapTransactionItem(row: Row): TransactionItem {
  return {
    productId: str(row.product_id),
    productName: str(row.product_name),
    productSku: str(row.product_sku),
    categoryName: str(row.category_name, '-'),
    unitPrice: num(row.unit_price),
    // View aman kasir tidak menyertakan unit_cost -> null.
    unitCost: numOrNull(row.unit_cost),
    quantity: num(row.quantity),
    lineTotal: num(row.line_total),
  }
}

export function mapTransaction(
  row: Row, items: TransactionItem[], nameOf: (id: string) => string,
): Transaction {
  const cashierId = str(row.cashier_id)
  const cancelledBy = row.cancelled_by == null ? null : str(row.cancelled_by)
  return {
    id: str(row.id),
    code: str(row.code),
    cashierId,
    cashierName: nameOf(cashierId),
    items,
    subtotal: num(row.subtotal),
    discountAmount: num(row.discount_amount),
    total: num(row.total),
    paymentMethod: (str(row.payment_method, 'cash') || 'cash') as Transaction['paymentMethod'],
    amountPaid: num(row.amount_paid),
    changeAmount: num(row.change_amount),
    status: row.status === 'cancelled' ? 'cancelled' : 'completed',
    cancelledBy,
    cancelledByName: cancelledBy ? nameOf(cancelledBy) : null,
    cancelledAt: row.cancelled_at == null ? null : str(row.cancelled_at),
    cancelReason: row.cancel_reason == null ? null : str(row.cancel_reason),
    idempotencyKey: str(row.idempotency_key),
    createdAt: str(row.created_at),
  }
}

export function mapMovement(
  row: Row,
  productOf: (id: string) => { sku: string; name: string } | undefined,
  referenceCodeOf: (id: string) => string,
  nameOf: (id: string) => string,
): StockMovement {
  const productId = str(row.product_id)
  const product = productOf(productId)
  const createdBy = str(row.created_by)
  return {
    id: str(row.id),
    productId,
    productSku: product?.sku ?? '-',
    productName: product?.name ?? '-',
    changeQty: num(row.change_qty),
    stockBefore: num(row.stock_before),
    stockAfter: num(row.stock_after),
    reason: (str(row.reason, 'correction') || 'correction') as StockMovement['reason'],
    note: str(row.note),
    referenceCode: row.reference_id == null ? '' : referenceCodeOf(str(row.reference_id)),
    createdBy,
    createdByName: nameOf(createdBy),
    createdAt: str(row.created_at),
  }
}

export function mapAuditLog(row: Row, nameOf: (id: string) => string): AuditLog {
  const detail = row.detail
  let text = ''
  if (typeof detail === 'string') text = detail
  else if (detail && typeof detail === 'object') {
    const d = detail as Row
    text = typeof d.message === 'string' ? d.message : JSON.stringify(d)
  }
  const actorId = str(row.actor_id)
  return {
    id: str(row.id),
    actorId,
    actorName: nameOf(actorId),
    action: str(row.action),
    entityType: str(row.entity_type),
    entityId: str(row.entity_id),
    detail: text,
    createdAt: str(row.created_at),
  }
}

/** Terjemahkan galat Supabase/PostgREST menjadi pesan Bahasa Indonesia yang membantu. */
export function friendlySupabaseError(err: unknown): string {
  const raw = err instanceof Error ? err.message
    : typeof err === 'object' && err !== null && 'message' in err
      ? String((err as Row).message)
      : String(err ?? '')
  const msg = raw.toLowerCase()
  if (msg.includes('invalid login credentials'))
    return 'Email atau kata sandi salah.'
  if (msg.includes('email not confirmed'))
    return 'Email akun belum dikonfirmasi. Minta administrator mengonfirmasi akun di dashboard Supabase (Authentication → Users).'
  if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('load failed'))
    return 'Tidak dapat terhubung ke Supabase. Periksa koneksi internet dan nilai VITE_SUPABASE_URL di .env.local, lalu restart npm run dev.'
  if (msg.includes('relation') && msg.includes('does not exist') ||
      msg.includes('could not find the table') || msg.includes('schema cache'))
    return 'Tabel Supabase belum dibuat. Jalankan migrasi supabase/migrations/20261213000000_init_thriftloop.sql di SQL Editor Supabase, lalu muat ulang halaman.'
  if (msg.includes('invalid api key') || msg.includes('no api key') || msg.includes('jwt'))
    return 'Kunci Supabase tidak valid. Periksa VITE_SUPABASE_ANON_KEY di .env.local (pakai anon key, bukan service_role), lalu restart npm run dev.'
  if (msg.includes('row-level security') || msg.includes('permission denied'))
    return 'Akses ditolak oleh kebijakan keamanan (RLS) Supabase. Pastikan peran akun Anda sesuai dan migrasi terbaru sudah dijalankan.'
  if (msg.includes('duplicate key') && msg.includes('categories'))
    return 'Kategori dengan nama/slug itu sudah ada.'
  if (msg.includes('duplicate key') && msg.includes('sku'))
    return 'SKU sudah dipakai produk lain. Coba simpan lagi.'
  if (msg.includes('foreign key') && msg.includes('categories'))
    return 'Kategori masih dipakai produk sehingga tidak dapat dihapus. Nonaktifkan saja.'
  if (msg.includes('bucket not found'))
    return 'Bucket Storage product-images belum ada. Jalankan ulang bagian storage pada migrasi, atau buat bucket publik bernama product-images di dashboard Supabase.'
  // Pesan dari RPC create_sale/cancel_sale/adjust_stock sudah Bahasa Indonesia.
  return raw || 'Terjadi kesalahan saat menghubungi Supabase.'
}
