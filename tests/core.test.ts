import assert from 'node:assert'
import { buildSeed } from '../src/data/seed'
import { adjustStock, buildReport, cancelSale, createSale } from '../src/lib/core'

let passed = 0
function test(name: string, fn: () => void) {
  fn()
  passed += 1
  console.log(`  ✓ ${name}`)
}

const db0 = buildSeed()
const admin = db0.users.find((u) => u.role === 'admin')!
const kasir = db0.users.find((u) => u.email === 'kasir@thriftloop.id')!
const now = new Date()

console.log('ThriftLoop core tests')

test('seed: minimal 12 produk dan ada transaksi contoh', () => {
  assert.ok(db0.products.length >= 12)
  assert.ok(db0.transactions.length >= 4)
  assert.ok(db0.transactions.some((t) => t.status === 'cancelled'))
})

test('penjualan mengurangi stok dan status habis menjadi sold', () => {
  const target = db0.products.find((p) => p.status === 'available' && p.stock === 1)!
  const { db, transaction } = createSale(db0, kasir, {
    items: [{ productId: target.id, quantity: 1 }],
    discountAmount: 0, paymentMethod: 'cash',
    amountPaid: target.price, idempotencyKey: 'test-sale-1', now,
  })
  const after = db.products.find((p) => p.id === target.id)!
  assert.equal(after.stock, 0)
  assert.equal(after.status, 'sold')
  assert.equal(transaction.total, target.price)
  assert.ok(db.movements.some((m) => m.referenceCode === transaction.code && m.changeQty === -1))
  // Database asal tidak berubah.
  assert.equal(db0.products.find((p) => p.id === target.id)!.stock, 1)
})

test('oversell ditolak', () => {
  const target = db0.products.find((p) => p.status === 'available' && p.stock === 1)!
  assert.throws(
    () => createSale(db0, kasir, {
      items: [{ productId: target.id, quantity: 2 }],
      discountAmount: 0, paymentMethod: 'cash',
      amountPaid: target.price * 2, idempotencyKey: 'test-oversell', now,
    }),
    /tidak cukup/,
  )
})

test('diskon kasir di atas 10% ditolak, 10% diterima, admin bebas', () => {
  const target = db0.products.find((p) => p.status === 'available' && p.stock === 1)!
  assert.throws(
    () => createSale(db0, kasir, {
      items: [{ productId: target.id, quantity: 1 }],
      discountAmount: Math.floor(target.price * 0.15), paymentMethod: 'qris',
      amountPaid: 0, idempotencyKey: 'test-diskon-15', now,
    }),
    /maksimal 10%/,
  )
  const ok = createSale(db0, kasir, {
    items: [{ productId: target.id, quantity: 1 }],
    discountAmount: Math.floor(target.price * 0.1), paymentMethod: 'qris',
    amountPaid: 0, idempotencyKey: 'test-diskon-10', now,
  })
  assert.equal(ok.transaction.discountAmount, Math.floor(target.price * 0.1))
  const adminSale = createSale(db0, admin, {
    items: [{ productId: target.id, quantity: 1 }],
    discountAmount: Math.floor(target.price * 0.5), paymentMethod: 'qris',
    amountPaid: 0, idempotencyKey: 'test-diskon-admin', now,
  })
  assert.ok(adminSale.transaction.total < target.price)
})

test('uang diterima kurang ditolak dan kembalian benar', () => {
  const target = db0.products.find((p) => p.status === 'available' && p.stock === 1)!
  assert.throws(
    () => createSale(db0, kasir, {
      items: [{ productId: target.id, quantity: 1 }],
      discountAmount: 0, paymentMethod: 'cash',
      amountPaid: target.price - 1000, idempotencyKey: 'test-kurang', now,
    }),
    /kurang/,
  )
  const { transaction } = createSale(db0, kasir, {
    items: [{ productId: target.id, quantity: 1 }],
    discountAmount: 0, paymentMethod: 'cash',
    amountPaid: target.price + 5000, idempotencyKey: 'test-kembalian', now,
  })
  assert.equal(transaction.changeAmount, 5000)
})

test('idempotency: klik ganda tidak membuat transaksi ganda', () => {
  const target = db0.products.find((p) => p.status === 'available' && p.stock === 1)!
  const input = {
    items: [{ productId: target.id, quantity: 1 }],
    discountAmount: 0, paymentMethod: 'cash' as const,
    amountPaid: target.price, idempotencyKey: 'test-idem', now,
  }
  const first = createSale(db0, kasir, input)
  const second = createSale(first.db, kasir, input)
  assert.equal(second.duplicate, true)
  assert.equal(second.transaction.code, first.transaction.code)
  assert.equal(
    second.db.transactions.filter((t) => t.idempotencyKey === 'test-idem').length, 1,
  )
})

test('pembatalan mengembalikan stok; kasir tidak boleh membatalkan', () => {
  const target = db0.products.find((p) => p.status === 'available' && p.stock === 1)!
  const { db, transaction } = createSale(db0, kasir, {
    items: [{ productId: target.id, quantity: 1 }],
    discountAmount: 0, paymentMethod: 'cash',
    amountPaid: target.price, idempotencyKey: 'test-cancel', now,
  })
  assert.throws(() => cancelSale(db, kasir, transaction.id, 'coba', now), /administrator/)
  assert.throws(() => cancelSale(db, admin, transaction.id, '  ', now), /wajib/)
  const after = cancelSale(db, admin, transaction.id, 'Pelanggan batal', now)
  const product = after.products.find((p) => p.id === target.id)!
  assert.equal(product.stock, 1)
  assert.equal(product.status, 'available')
  assert.equal(
    after.transactions.find((t) => t.id === transaction.id)!.status, 'cancelled',
  )
  assert.ok(after.movements.some(
    (m) => m.referenceCode === transaction.code && m.reason === 'sale_cancel',
  ))
  assert.ok(after.auditLogs.some((l) => l.action === 'cancel_transaction'))
})

test('pembatalan transaksi lebih dari 7 hari ditolak', () => {
  const target = db0.products.find((p) => p.status === 'available' && p.stock === 1)!
  const old = new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000)
  const { db, transaction } = createSale(db0, kasir, {
    items: [{ productId: target.id, quantity: 1 }],
    discountAmount: 0, paymentMethod: 'cash',
    amountPaid: target.price, idempotencyKey: 'test-cancel-old', now: old,
  })
  assert.throws(() => cancelSale(db, admin, transaction.id, 'terlambat', now), /7 hari/)
})

test('omzet laporan mengecualikan transaksi batal', () => {
  const from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const report = buildReport(db0, from, now)
  const manual = db0.transactions
    .filter((t) => t.status === 'completed')
    .reduce((s, t) => s + t.total, 0)
  assert.equal(report.omzet, manual)
  assert.ok(report.transactionCount >= 4)
  assert.ok(report.itemsWithoutCost >= 1) // sweater contoh tanpa harga modal terjual
})

test('penyesuaian stok tercatat dan stok negatif ditolak', () => {
  const target = db0.products.find((p) => p.status === 'available' && p.stock === 1)!
  const after = adjustStock(db0, admin, target.id, 2, 'restock', 'stok tambahan')
  assert.equal(after.products.find((p) => p.id === target.id)!.stock, 3)
  assert.throws(() => adjustStock(db0, admin, target.id, -5, 'lost', ''), /negatif/)
  assert.throws(() => adjustStock(db0, kasir, target.id, 1, 'restock', ''), /administrator/)
})

console.log(`\n${passed} tes lulus.`)
