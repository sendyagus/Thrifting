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
  ['Sneakers Putih Chunky', 'Sepatu', 'No Brand', '42', 'Putih', 'very_good', '', 185000, 90000, 1, '👟', 210],
  ['Sepatu Running Warna Cerah', 'Sepatu', 'No Brand', '43', 'Biru-oranye', 'good', '', 165000, 80000, 1, '👟', 25],
  ['Chelsea Boots Kulit Cokelat', 'Sepatu', 'No Brand', '41', 'Cokelat', 'very_good', '', 275000, 140000, 1, '🥾', 30],
  ['Hoodie Oversize Abu', 'Hoodie & Crewneck', 'Champion', 'XL', 'Abu-abu', 'good', '', 110000, 50000, 1, '🧥', 0],
  ['Sweater Crewneck Putih', 'Hoodie & Crewneck', 'Uniqlo', 'M', 'Putih', 'very_good', '', 80000, 38000, 2, '🧶', 45],
  ['Sweater Rajut Krem', 'Hoodie & Crewneck', 'Uniqlo', 'M', 'Krem', 'very_good', '', 90000, null, 1, '🧶', 40],
  ['Kaos Grafis Vintage 90an', 'Hoodie & Crewneck', 'No Brand', 'L', 'Hitam', 'good', '', 55000, 20000, 1, '👕', 260],
  ['Kaos Polo Putih', 'Hoodie & Crewneck', 'No Brand', 'M', 'Putih', 'good', '', 60000, 22000, 1, '👕', 150],
  ['Celana Jeans Slim Biru', 'Celana & Denim', "Levi's", '32', 'Biru', 'very_good', '', 120000, 60000, 1, '👖', 220],
  ['Celana Chino Krem', 'Celana & Denim', 'Zara', '30', 'Krem', 'good', '', 85000, 40000, 1, '👖', 45],
  ['Celana Cargo Hijau Army', 'Celana & Denim', 'Uniqlo', '32', 'Hijau army', 'very_good', '', 90000, 42000, 2, '👖', 100],
  ['Jaket Denim Klasik', 'Jaket', "Levi's", 'L', 'Biru Muda', 'very_good', '', 150000, 75000, 1, '🧥', 200],
  ['Blazer Formal Hitam', 'Jaket', 'Zara', 'M', 'Hitam', 'like_new', '', 175000, 90000, 1, '🧥', 230],
  ['Jaket Bomber Krem', 'Jaket', 'No Brand', 'L', 'Krem', 'good', '', 130000, 65000, 1, '🧥', 40],
  ['Kemeja Flanel Kotak Abu', 'Kemeja', 'Uniqlo', 'M', 'Abu-abu', 'very_good', '', 65000, 30000, 1, '👔', 350],
  ['Kemeja Putih Oxford', 'Kemeja', 'H&M', 'M', 'Putih', 'good', '', 65000, 30000, 1, '👔', 210],
  ['Kemeja Biru Muda Lengan Panjang', 'Kemeja', 'Uniqlo', 'L', 'Biru muda', 'very_good', '', 70000, 33000, 1, '👔', 205],
  ['Topi Fedora Anyaman', 'Aksesoris', 'No Brand', 'All size', 'Krem', 'very_good', '', 65000, 30000, 1, '🧢', 45],
  ['Ransel Kanvas Cokelat', 'Aksesoris', 'No Brand', 'All size', 'Cokelat', 'good', '', 145000, 70000, 1, '🎒', 30],
  ['Jam Tangan Tali Kulit', 'Aksesoris', 'No Brand', 'All size', 'Cokelat', 'very_good', '', 195000, 95000, 1, '⌚', 35],
]

// Foto dummy dari internet (images.pexels.com), sama dengan supabase/seed.sql.
// Hanya untuk contoh; placeholder SVG dipakai bila URL kosong.
const PHOTOS: string[] = [
  'https://images.pexels.com/photos/2787249/pexels-photo-2787249.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/8858124/pexels-photo-8858124.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/15096509/pexels-photo-15096509/free-photo-of-chelsea-boots.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/6339973/pexels-photo-6339973.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/9558776/pexels-photo-9558776.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/6995902/pexels-photo-6995902.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/30424490/pexels-photo-30424490/free-photo-of-lassige-mode-mit-urban-graphic-tees.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/17984105/pexels-photo-17984105.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/6764124/pexels-photo-6764124.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/9930081/pexels-photo-9930081.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/11716436/pexels-photo-11716436.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/305533/pexels-photo-305533.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/8483676/pexels-photo-8483676.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/21619160/pexels-photo-21619160.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/7223488/pexels-photo-7223488.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/8460300/pexels-photo-8460300.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/7447366/pexels-photo-7447366.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/4394270/pexels-photo-4394270.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/2422476/pexels-photo-2422476.png?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/6328840/pexels-photo-6328840.jpeg?auto=compress&cs=tinysrgb&w=800',
]

export function buildSeed(): Database {
  const categories = [
    ['Sepatu', 'sepatu'],
    ['Hoodie & Crewneck', 'hoodie-crewneck'],
    ['Celana & Denim', 'celana-denim'],
    ['Jaket', 'jaket'],
    ['Kemeja', 'kemeja'],
    ['Aksesoris', 'aksesoris'],
  ].map(([name, slug], i) => ({
    id: `cat-${i + 1}`, name, slug,
    sortOrder: i + 1, isActive: true,
  }))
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

  sell([{ productId: 'prod-8', quantity: 1 }], 0, 'cash', 100000, 'seed-1', daysAgo(4, 11))
  sell([{ productId: 'prod-5', quantity: 1 }, { productId: 'prod-18', quantity: 1 }], 10000, 'qris', 0, 'seed-2', daysAgo(2, 13))
  sell([{ productId: 'prod-6', quantity: 1 }], 0, 'transfer', 0, 'seed-3', daysAgo(1, 15))
  sell([{ productId: 'prod-7', quantity: 1 }], 5000, 'cash', 50000, 'seed-4', daysAgo(0, 10))
  // Satu transaksi dibatalkan agar riwayat dan laporan menunjukkan pengecualiannya.
  sell([{ productId: 'prod-10', quantity: 1 }], 0, 'cash', 100000, 'seed-5', daysAgo(1, 16))
  const cancelled = db.transactions.find((t) => t.idempotencyKey === 'seed-5')!
  db = cancelSale(db, admin, cancelled.id, 'Pelanggan menukar ukuran (contoh)', daysAgo(1, 17))

  return db
}
