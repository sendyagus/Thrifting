import type { Database, Product } from '../types'
import { placeholderImage } from '../lib/format'
import { cancelSale, createSale } from '../lib/core'

const daysAgo = (d: number, hour = 10): Date => {
  const date = new Date()
  date.setDate(date.getDate() - d)
  date.setHours(hour, 15, 0, 0)
  return date
}

type SeedProduct = [
  name: string, category: string, brand: string, size: string, color: string,
  condition: Product['condition'], defect: string, price: number,
  cost: number | null, stock: number, emoji: string, hue: number,
]

const PRODUCTS: SeedProduct[] = [
  ['Kemeja Flanel Kotak Merah', 'Kemeja', 'Uniqlo', 'L', 'Merah', 'very_good', '', 75000, 35000, 1, '👔', 350],
  ['Kemeja Putih Oxford', 'Kemeja', 'H&M', 'M', 'Putih', 'good', '', 65000, 30000, 1, '👔', 210],
  ['Kaos Grafis Vintage 90an', 'Kaos', 'No Brand', 'L', 'Hitam', 'good', '', 55000, 20000, 1, '👕', 260],
  ['Kaos Polos Earth Tone', 'Kaos', 'Uniqlo', 'M', 'Cokelat', 'like_new', '', 45000, 18000, 5, '👕', 30],
  ['Celana Jeans Slim Biru', 'Celana', "Levi's", '32', 'Biru', 'very_good', '', 120000, 60000, 1, '👖', 220],
  ['Celana Chino Krem', 'Celana', 'Zara', '30', 'Krem', 'good', '', 85000, 40000, 1, '👖', 45],
  ['Dress Bunga Musim Panas', 'Dress', 'Zara', 'S', 'Kuning', 'like_new', '', 95000, 45000, 1, '👗', 50],
  ['Dress Midi Polkadot', 'Dress', 'H&M', 'M', 'Navy', 'minor_defect', 'Noda kecil di bagian bawah, hampir tidak terlihat', 70000, 28000, 1, '👗', 240],
  ['Jaket Denim Klasik', 'Jaket', "Levi's", 'L', 'Biru Muda', 'very_good', '', 150000, 75000, 1, '🧥', 200],
  ['Hoodie Oversize Abu', 'Jaket', 'Champion', 'XL', 'Abu-abu', 'good', '', 110000, 50000, 1, '🧥', 0],
  ['Sweater Rajut Krem', 'Sweater', 'Uniqlo', 'M', 'Krem', 'very_good', '', 90000, null, 1, '🧶', 40],
  ['Cardigan Rajut Pastel', 'Sweater', 'No Brand', 'S', 'Pink', 'like_new', '', 80000, 35000, 1, '🧶', 320],
  ['Rok Plisket Panjang', 'Rok', 'H&M', 'M', 'Hitam', 'good', '', 60000, 25000, 1, '👗', 280],
  ['Blazer Formal Hitam', 'Jaket', 'Zara', 'M', 'Hitam', 'like_new', '', 175000, 90000, 1, '🧥', 230],
  ['Kemeja Biru Muda Lengan Panjang', 'Kemeja', 'Lokal', 'L', 'Cokelat', 'very_good', '', 85000, 40000, 1, '👔', 25],
  ['Celana Kulot Linen', 'Celana', 'Uniqlo', 'M', 'Beige', 'minor_defect', 'Kancing cadangan hilang, kancing utama utuh', 65000, 30000, 1, '👖', 60],
  ['Kaos Polo Putih', 'Kaos', 'No Brand', 'M', 'Putih', 'good', '', 60000, 22000, 1, '👕', 150],
  ['Dress Satin Malam', 'Dress', 'Zara', 'S', 'Merah Marun', 'very_good', '', 140000, 70000, 1, '👗', 345],
]

// Foto dummy dari internet (images.pexels.com), sama dengan supabase/seed.sql.
// Hanya untuk contoh; placeholder SVG dipakai bila URL kosong.
const PHOTOS: string[] = [
  'https://images.pexels.com/photos/7223488/pexels-photo-7223488.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/8460300/pexels-photo-8460300.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/30424490/pexels-photo-30424490/free-photo-of-lassige-mode-mit-urban-graphic-tees.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/8148576/pexels-photo-8148576.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/6764124/pexels-photo-6764124.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/9930081/pexels-photo-9930081.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/8991047/pexels-photo-8991047.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/16564658/pexels-photo-16564658/free-photo-of-woman-in-floral-pattern-dress.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/305533/pexels-photo-305533.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/6339973/pexels-photo-6339973.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/6995902/pexels-photo-6995902.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/11446751/pexels-photo-11446751.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/7391123/pexels-photo-7391123.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/8483676/pexels-photo-8483676.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/7447366/pexels-photo-7447366.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/11716436/pexels-photo-11716436.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/17984105/pexels-photo-17984105.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1755428/pexels-photo-1755428.jpeg?auto=compress&cs=tinysrgb&w=800',
]

export function buildSeed(): Database {
  const categories = ['Kemeja', 'Kaos', 'Celana', 'Dress', 'Jaket', 'Sweater', 'Rok'].map(
    (name, i) => ({
      id: `cat-${i + 1}`, name, slug: name.toLowerCase(),
      sortOrder: i + 1, isActive: true,
    }),
  )
  const catId = (name: string) => categories.find((c) => c.name === name)!.id

  const products: Product[] = PRODUCTS.map((p, i) => {
    const [name, category, brand, size, color, condition, defect, price, cost, stock, emoji, hue] = p
    return {
      id: `prod-${i + 1}`,
      sku: `TL-${String(i + 1).padStart(6, '0')}`,
      name, categoryId: catId(category), brand, size, color, condition,
      defectNotes: defect,
      description: `${name} kondisi ${condition === 'like_new' ? 'seperti baru' : 'terawat'}. Sudah dicuci dan siap pakai. Satu item unik, siapa cepat dia dapat.`,
      price, costPrice: cost, stock, status: 'available',
      images: [{ id: `img-${i + 1}`, url: PHOTOS[i] || placeholderImage(emoji, hue, name), isPrimary: true }],
      createdBy: 'user-admin',
      createdAt: daysAgo(10 - (i % 7)).toISOString(),
      updatedAt: daysAgo(10 - (i % 7)).toISOString(),
    }
  })

  let db: Database = {
    users: [
      { id: 'user-admin', name: 'Admin Toko (Contoh)', email: 'admin@thriftloop.id', password: 'admin123', role: 'admin', isActive: true, createdAt: daysAgo(30).toISOString() },
      { id: 'user-kasir', name: 'Kasir Toko (Contoh)', email: 'kasir@thriftloop.id', password: 'kasir123', role: 'cashier', isActive: true, createdAt: daysAgo(30).toISOString() },
      { id: 'user-nonaktif', name: 'Staf Lama (Nonaktif)', email: 'nonaktif@thriftloop.id', password: 'kasir123', role: 'cashier', isActive: false, createdAt: daysAgo(30).toISOString() },
    ],
    categories,
    products,
    movements: products.map((p, i) => ({
      id: `mov-${i + 1}`, productId: p.id, productSku: p.sku, productName: p.name,
      changeQty: p.stock, stockBefore: 0, stockAfter: p.stock,
      reason: 'initial' as const, note: 'Data contoh', referenceCode: '',
      createdBy: 'user-admin', createdByName: 'Admin Toko (Contoh)',
      createdAt: p.createdAt,
    })),
    transactions: [],
    settings: {
      name: 'ThriftLoop Store (Contoh)',
      description: 'Toko thrift contoh untuk demo ThriftLoop. Ganti nama, alamat, dan nomor WhatsApp ini lewat menu Pengaturan setelah login sebagai administrator.',
      address: 'Jl. Contoh No. 1, Bandar Lampung',
      openingHours: 'Senin–Sabtu 09.00–20.00 WIB, Minggu 10.00–18.00 WIB',
      whatsappNumber: '6281200000000',
      logoUrl: '',
    },
    auditLogs: [],
    counters: { sku: products.length, trx: 0 },
  }

  const kasir = db.users[1]
  const admin = db.users[0]
  const sell = (
    items: { productId: string; quantity: number }[],
    discountAmount: number, method: 'cash' | 'qris' | 'transfer',
    amountPaid: number, key: string, when: Date,
  ) => {
    db = createSale(db, kasir, {
      items, discountAmount, paymentMethod: method, amountPaid,
      idempotencyKey: key, now: when,
    }).db
  }

  sell([{ productId: 'prod-17', quantity: 1 }], 0, 'cash', 100000, 'seed-1', daysAgo(4, 11))
  sell([{ productId: 'prod-4', quantity: 2 }, { productId: 'prod-13', quantity: 1 }], 10000, 'qris', 0, 'seed-2', daysAgo(2, 13))
  sell([{ productId: 'prod-11', quantity: 1 }], 0, 'transfer', 0, 'seed-3', daysAgo(1, 15))
  sell([{ productId: 'prod-3', quantity: 1 }], 5000, 'cash', 50000, 'seed-4', daysAgo(0, 10))
  // Satu transaksi dibatalkan agar riwayat dan laporan menunjukkan pengecualiannya.
  sell([{ productId: 'prod-6', quantity: 1 }], 0, 'cash', 100000, 'seed-5', daysAgo(1, 16))
  const cancelled = db.transactions.find((t) => t.idempotencyKey === 'seed-5')!
  db = cancelSale(db, admin, cancelled.id, 'Pelanggan menukar ukuran (contoh)', daysAgo(1, 17))

  return db
}
