import type {
  Database, PaymentMethod, Product, Transaction, User,
} from '../types'
import { jakartaDateKey, uid } from './format'

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

export function addAudit(
  db: Database, actor: User, action: string,
  entityType: string, entityId: string, detail: string,
): void {
  db.auditLogs.unshift({
    id: uid(), actorId: actor.id, actorName: actor.name,
    action, entityType, entityId, detail, createdAt: new Date().toISOString(),
  })
}

function syncStatus(p: Product): void {
  if (p.status === 'archived' || p.status === 'draft') return
  p.status = p.stock > 0 ? 'available' : 'sold'
}

export interface SaleInput {
  items: { productId: string; quantity: number }[]
  discountAmount: number
  paymentMethod: PaymentMethod
  amountPaid: number
  idempotencyKey: string
  now?: Date
}

/**
 * Penjualan versi lokal dari RPC create_sale (PRD Bab 7.4):
 * memeriksa peran, batas diskon, stok, dan idempotency, lalu menyimpan
 * transaksi + mengurangi stok + menulis mutasi sebagai satu kesatuan.
 * Mengembalikan database baru; database lama tidak diubah.
 */
export function createSale(
  dbIn: Database, cashier: User, input: SaleInput,
): { db: Database; transaction: Transaction; duplicate: boolean } {
  const existing = dbIn.transactions.find((t) => t.idempotencyKey === input.idempotencyKey)
  if (existing) return { db: dbIn, transaction: existing, duplicate: true }

  if (!cashier.isActive) throw new Error('Akun tidak aktif')
  if (input.items.length === 0) throw new Error('Keranjang kosong')

  const db = clone(dbIn)
  const now = input.now ?? new Date()
  const items = input.items.map(({ productId, quantity }) => {
    const product = db.products.find((p) => p.id === productId)
    if (!product) throw new Error('Produk tidak ditemukan')
    if (product.status !== 'available' || product.stock <= 0)
      throw new Error(`Produk ${product.sku} tidak tersedia`)
    if (!Number.isInteger(quantity) || quantity <= 0)
      throw new Error('Jumlah item tidak valid')
    if (quantity > product.stock)
      throw new Error(`Stok ${product.sku} tidak cukup (tersedia ${product.stock})`)
    const category = db.categories.find((c) => c.id === product.categoryId)
    return {
      product,
      quantity,
      snapshot: {
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        categoryName: category?.name ?? '-',
        unitPrice: product.price,
        unitCost: product.costPrice,
        quantity,
        lineTotal: product.price * quantity,
      },
    }
  })

  const subtotal = items.reduce((s, i) => s + i.snapshot.lineTotal, 0)
  const discount = Math.round(input.discountAmount)
  if (discount < 0) throw new Error('Diskon tidak boleh negatif')
  if (discount > subtotal) throw new Error('Diskon melebihi subtotal')
  if (cashier.role === 'cashier' && discount > Math.floor(subtotal * 0.1))
    throw new Error('Kasir hanya boleh memberi diskon maksimal 10%')

  const total = subtotal - discount
  const amountPaid = input.paymentMethod === 'cash' ? Math.round(input.amountPaid) : total
  if (input.paymentMethod === 'cash' && amountPaid < total)
    throw new Error('Uang diterima kurang dari total')

  db.counters.trx += 1
  const code = `TRX-${jakartaDateKey(now).replace(/-/g, '')}-${String(db.counters.trx).padStart(4, '0')}`
  const transaction: Transaction = {
    id: uid(), code,
    cashierId: cashier.id, cashierName: cashier.name,
    items: items.map((i) => i.snapshot),
    subtotal, discountAmount: discount, total,
    paymentMethod: input.paymentMethod,
    amountPaid, changeAmount: amountPaid - total,
    status: 'completed',
    cancelledBy: null, cancelledByName: null, cancelledAt: null, cancelReason: null,
    idempotencyKey: input.idempotencyKey,
    createdAt: now.toISOString(),
  }

  for (const { product, quantity } of items) {
    const before = product.stock
    product.stock -= quantity
    product.updatedAt = now.toISOString()
    syncStatus(product)
    db.movements.unshift({
      id: uid(), productId: product.id, productSku: product.sku, productName: product.name,
      changeQty: -quantity, stockBefore: before, stockAfter: product.stock,
      reason: 'sale', note: '', referenceCode: code,
      createdBy: cashier.id, createdByName: cashier.name, createdAt: now.toISOString(),
    })
  }
  db.transactions.unshift(transaction)
  return { db, transaction, duplicate: false }
}

/** Pembatalan versi lokal dari RPC cancel_sale: admin, beralasan, maks 7 hari. */
export function cancelSale(
  dbIn: Database, admin: User, transactionId: string, reason: string, now = new Date(),
): Database {
  if (admin.role !== 'admin') throw new Error('Hanya administrator yang dapat membatalkan transaksi')
  if (!reason.trim()) throw new Error('Alasan pembatalan wajib diisi')
  const db = clone(dbIn)
  const trx = db.transactions.find((t) => t.id === transactionId)
  if (!trx) throw new Error('Transaksi tidak ditemukan')
  if (trx.status === 'cancelled') throw new Error('Transaksi sudah dibatalkan')
  const ageMs = now.getTime() - new Date(trx.createdAt).getTime()
  if (ageMs > 7 * 24 * 60 * 60 * 1000)
    throw new Error('Transaksi berumur lebih dari 7 hari tidak dapat dibatalkan')

  trx.status = 'cancelled'
  trx.cancelledBy = admin.id
  trx.cancelledByName = admin.name
  trx.cancelledAt = now.toISOString()
  trx.cancelReason = reason.trim()

  for (const item of trx.items) {
    const product = db.products.find((p) => p.id === item.productId)
    if (!product) continue
    const before = product.stock
    product.stock += item.quantity
    product.updatedAt = now.toISOString()
    if (product.status === 'sold') product.status = 'available'
    db.movements.unshift({
      id: uid(), productId: product.id, productSku: product.sku, productName: product.name,
      changeQty: item.quantity, stockBefore: before, stockAfter: product.stock,
      reason: 'sale_cancel', note: reason.trim(), referenceCode: trx.code,
      createdBy: admin.id, createdByName: admin.name, createdAt: now.toISOString(),
    })
  }
  addAudit(db, admin, 'cancel_transaction', 'transaction', trx.id,
    `Membatalkan ${trx.code}: ${reason.trim()}`)
  return db
}

/** Penyesuaian stok manual oleh administrator, wajib beralasan. */
export function adjustStock(
  dbIn: Database, admin: User, productId: string,
  changeQty: number, reason: 'restock' | 'damaged' | 'lost' | 'correction', note: string,
): Database {
  if (admin.role !== 'admin') throw new Error('Hanya administrator yang dapat menyesuaikan stok')
  if (!Number.isInteger(changeQty) || changeQty === 0)
    throw new Error('Perubahan stok harus bilangan bulat bukan nol')
  const db = clone(dbIn)
  const product = db.products.find((p) => p.id === productId)
  if (!product) throw new Error('Produk tidak ditemukan')
  const before = product.stock
  const after = before + changeQty
  if (after < 0) throw new Error('Stok tidak boleh negatif')
  product.stock = after
  product.updatedAt = new Date().toISOString()
  syncStatus(product)
  db.movements.unshift({
    id: uid(), productId: product.id, productSku: product.sku, productName: product.name,
    changeQty, stockBefore: before, stockAfter: after,
    reason, note: note.trim(), referenceCode: '',
    createdBy: admin.id, createdByName: admin.name, createdAt: new Date().toISOString(),
  })
  addAudit(db, admin, 'adjust_stock', 'product', product.id,
    `Stok ${product.sku} ${before} -> ${after} (${reason})`)
  return db
}

export interface Report {
  omzet: number
  transactionCount: number
  itemCount: number
  average: number
  byPayment: { method: PaymentMethod; count: number; total: number }[]
  byCategory: { name: string; qty: number; total: number }[]
  bestSellers: { name: string; sku: string; qty: number; total: number }[]
  grossProfit: number
  itemsWithoutCost: number
  daily: { date: string; total: number }[]
}

/** Laporan penjualan; transaksi dibatalkan tidak dihitung (FR-41). */
export function buildReport(db: Database, from: Date, to: Date): Report {
  const trxs = db.transactions.filter((t) => {
    const at = new Date(t.createdAt)
    return t.status === 'completed' && at >= from && at <= to
  })
  const omzet = trxs.reduce((s, t) => s + t.total, 0)
  const itemCount = trxs.reduce((s, t) => s + t.items.reduce((a, i) => a + i.quantity, 0), 0)

  const paymentMap = new Map<PaymentMethod, { count: number; total: number }>()
  const categoryMap = new Map<string, { qty: number; total: number }>()
  const sellerMap = new Map<string, { name: string; sku: string; qty: number; total: number }>()
  const dailyMap = new Map<string, number>()
  let grossProfit = 0
  let itemsWithoutCost = 0

  for (const t of trxs) {
    const p = paymentMap.get(t.paymentMethod) ?? { count: 0, total: 0 }
    p.count += 1; p.total += t.total
    paymentMap.set(t.paymentMethod, p)
    const key = jakartaDateKey(new Date(t.createdAt))
    dailyMap.set(key, (dailyMap.get(key) ?? 0) + t.total)
    // Diskon dialokasikan proporsional untuk laba kotor per item.
    const discountRatio = t.subtotal > 0 ? t.discountAmount / t.subtotal : 0
    for (const i of t.items) {
      const c = categoryMap.get(i.categoryName) ?? { qty: 0, total: 0 }
      c.qty += i.quantity; c.total += i.lineTotal
      categoryMap.set(i.categoryName, c)
      const s = sellerMap.get(i.productSku) ??
        { name: i.productName, sku: i.productSku, qty: 0, total: 0 }
      s.qty += i.quantity; s.total += i.lineTotal
      sellerMap.set(i.productSku, s)
      if (i.unitCost === null) {
        itemsWithoutCost += i.quantity
      } else {
        grossProfit += Math.round(i.lineTotal * (1 - discountRatio)) - i.unitCost * i.quantity
      }
    }
  }

  return {
    omzet,
    transactionCount: trxs.length,
    itemCount,
    average: trxs.length ? Math.round(omzet / trxs.length) : 0,
    byPayment: [...paymentMap.entries()].map(([method, v]) => ({ method, ...v })),
    byCategory: [...categoryMap.entries()]
      .map(([name, v]) => ({ name, ...v })).sort((a, b) => b.total - a.total),
    bestSellers: [...sellerMap.values()].sort((a, b) => b.qty - a.qty).slice(0, 10),
    grossProfit,
    itemsWithoutCost,
    daily: [...dailyMap.entries()].sort().map(([date, total]) => ({ date, total })),
  }
}

export function inventorySummary(db: Database) {
  const available = db.products.filter((p) => p.status === 'available')
  return {
    availableCount: available.length,
    availableStock: available.reduce((s, p) => s + p.stock, 0),
    soldCount: db.products.filter((p) => p.status === 'sold').length,
    archivedCount: db.products.filter((p) => p.status === 'archived').length,
    draftCount: db.products.filter((p) => p.status === 'draft').length,
    stockValue: available.reduce((s, p) => s + p.price * p.stock, 0),
  }
}
