import assert from 'node:assert'
import {
  friendlySupabaseError, mapProduct, mapProfile, mapSettings, mapTransaction,
  mapTransactionItem, storagePathFromUrl, storagePublicUrl,
} from '../src/lib/mappers'

let passed = 0
function test(name: string, fn: () => void) {
  fn()
  passed += 1
  console.log(`  ✓ ${name}`)
}

console.log('ThriftLoop mapper tests')

test('produk dari view publik: cost_price tidak ada -> costPrice null', () => {
  const p = mapProduct({
    id: 'p1', sku: 'TL-000001', name: 'Kemeja', category_id: 'c1', brand: null,
    size: 'M', color: null, condition: 'good', defect_notes: null,
    description: null, price: 65000, stock: 1, status: 'available',
    created_at: '2026-12-13T00:00:00Z', updated_at: '2026-12-13T00:00:00Z',
  }, [])
  assert.equal(p.costPrice, null)
  assert.equal(p.brand, '')
  assert.equal(p.price, 65000)
})

test('produk admin: cost_price terbaca', () => {
  const p = mapProduct({
    id: 'p1', sku: 'TL-000001', name: 'Kemeja', category_id: 'c1', size: 'M',
    condition: 'good', price: 65000, cost_price: 30000, stock: 1,
    status: 'available', created_by: 'u1',
    created_at: '', updated_at: '',
  }, [])
  assert.equal(p.costPrice, 30000)
  assert.equal(p.createdBy, 'u1')
})

test('item transaksi view aman kasir: unit_cost tidak ada -> null', () => {
  const item = mapTransactionItem({
    product_id: 'p1', product_name: 'Kemeja', product_sku: 'TL-000001',
    category_name: 'Kemeja', unit_price: 65000, quantity: 1, line_total: 65000,
  })
  assert.equal(item.unitCost, null)
})

test('profil: peran dan status aktif terpetakan, kata sandi kosong', () => {
  const u = mapProfile({
    id: 'u1', email: 'admin@toko.id', full_name: 'Admin Toko',
    role: 'admin', is_active: true, created_at: '2026-12-13T00:00:00Z',
  })
  assert.equal(u.role, 'admin')
  assert.equal(u.isActive, true)
  assert.equal(u.password, '')
  const kasir = mapProfile({ id: 'u2', full_name: 'Kasir', role: 'cashier', is_active: false })
  assert.equal(kasir.role, 'cashier')
  assert.equal(kasir.isActive, false)
})

test('transaksi: nama kasir dan pembatal dari direktori profil', () => {
  const names: Record<string, string> = { u1: 'Kasir Satu', u2: 'Admin' }
  const t = mapTransaction({
    id: 't1', code: 'TRX-20261213-0001', cashier_id: 'u1', subtotal: 65000,
    discount_amount: 0, total: 65000, payment_method: 'qris',
    amount_paid: 65000, change_amount: 0, status: 'cancelled',
    cancelled_by: 'u2', cancelled_at: '2026-12-13T01:00:00Z',
    cancel_reason: 'salah input', idempotency_key: 'k1',
    created_at: '2026-12-13T00:00:00Z',
  }, [], (id) => names[id] ?? 'Staf')
  assert.equal(t.cashierName, 'Kasir Satu')
  assert.equal(t.cancelledByName, 'Admin')
  assert.equal(t.paymentMethod, 'qris')
})

test('URL storage publik dan kebalikannya', () => {
  const url = storagePublicUrl('https://abc.supabase.co/', 'products/p1/foto.jpg')
  assert.equal(url,
    'https://abc.supabase.co/storage/v1/object/public/product-images/products/p1/foto.jpg')
  assert.equal(storagePathFromUrl(url), 'products/p1/foto.jpg')
  assert.equal(storagePublicUrl('https://abc.supabase.co', 'data:image/svg+xml,x'),
    'data:image/svg+xml,x')
  assert.equal(storagePathFromUrl('https://lain.example/foto.jpg'), null)
})

test('pengaturan toko: logo_path menjadi URL publik', () => {
  const s = mapSettings({
    name: 'Toko Saya', description: 'd', address: 'a', opening_hours: '09-20',
    whatsapp_number: '62812', logo_path: 'settings/logo-1.jpg',
  }, 'https://abc.supabase.co')
  assert.equal(s.logoUrl,
    'https://abc.supabase.co/storage/v1/object/public/product-images/settings/logo-1.jpg')
})

test('pesan galat Supabase diterjemahkan membantu', () => {
  assert.match(friendlySupabaseError(new Error('Invalid login credentials')),
    /Email atau kata sandi salah/)
  assert.match(friendlySupabaseError(new Error('relation "public.products" does not exist')),
    /Database belum siap/)
  assert.match(friendlySupabaseError(new Error('Failed to fetch')), /Tidak dapat terhubung ke server/)
  assert.match(friendlySupabaseError(new Error('Stok TL-000001 tidak cukup (tersedia 0)')),
    /tidak cukup/)
})

console.log(`\n${passed} tes mapper lulus.`)
