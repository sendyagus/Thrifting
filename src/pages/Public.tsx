import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../store/store'
import { CONDITION_LABEL, type Condition } from '../types'
import { rupiah } from '../lib/format'
import {
  Badge, EmptyState, PageTitle, ProductCard, btnPrimary, btnSecondary,
  cardCls, inputCls, labelCls, primaryImage,
} from '../components/ui'

const PAGE_SIZE = 24

export function HomePage() {
  const { db } = useStore()
  const available = db.products
    .filter((p) => p.status === 'available' && p.stock > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const catName = (id: string) => db.categories.find((c) => c.id === id)?.name ?? '-'

  return (
    <div>
      <section className="rounded-3xl bg-gradient-to-br from-brand-700 to-brand-500 px-6 py-12 text-white">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{db.settings.name}</h1>
        <p className="mt-3 max-w-2xl text-brand-50">{db.settings.description}</p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-white/20 px-3 py-1">🕘 {db.settings.openingHours}</span>
          <span className="rounded-full bg-white/20 px-3 py-1">📍 {db.settings.address}</span>
        </div>
        <Link to="/katalog" className="mt-6 inline-block rounded-lg bg-white px-5 py-2.5 font-semibold text-brand-800 hover:bg-brand-50">
          Lihat Katalog
        </Link>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Koleksi Terbaru</h2>
          <Link to="/katalog" className="text-sm font-medium text-brand-700 hover:underline">
            Lihat semua →
          </Link>
        </div>
        {available.length === 0 ? (
          <EmptyState message="Belum ada produk tersedia. Silakan kembali lagi nanti." />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {available.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} categoryName={catName(p.categoryId)} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ['♻️', 'Pakai Ulang, Lebih Lestari', 'Setiap item thrift yang terpakai lagi mengurangi limbah tekstil.'],
          ['🔍', 'Lihat Dulu, Baru Datang', 'Cek foto, ukuran, kondisi, dan harga dari rumah sebelum ke toko.'],
          ['🏷️', 'Satu Item, Satu Pemilik', 'Sebagian besar item unik hanya ada satu. Siapa cepat, dia dapat.'],
        ].map(([icon, title, text]) => (
          <div key={title} className={cardCls}>
            <p className="text-3xl">{icon}</p>
            <h3 className="mt-2 font-semibold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-500">{text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

export function CatalogPage() {
  const { db } = useStore()
  const [params, setParams] = useSearchParams()
  const [page, setPage] = useState(1)

  const q = params.get('q') ?? ''
  const category = params.get('kategori') ?? ''
  const size = params.get('ukuran') ?? ''
  const condition = params.get('kondisi') ?? ''
  const minPrice = params.get('min') ?? ''
  const maxPrice = params.get('maks') ?? ''
  const sort = params.get('urut') ?? 'terbaru'

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    setParams(next)
    setPage(1)
  }

  const available = db.products.filter((p) => p.status === 'available' && p.stock > 0)
  const sizes = [...new Set(available.map((p) => p.size))].sort()
  const catName = (id: string) => db.categories.find((c) => c.id === id)?.name ?? '-'

  const filtered = useMemo(() => {
    let list = available.filter((p) => {
      const haystack = `${p.name} ${p.brand} ${p.sku}`.toLowerCase()
      if (q && !haystack.includes(q.toLowerCase())) return false
      if (category && p.categoryId !== category) return false
      if (size && p.size !== size) return false
      if (condition && p.condition !== condition) return false
      if (minPrice && p.price < Number(minPrice)) return false
      if (maxPrice && p.price > Number(maxPrice)) return false
      return true
    })
    if (sort === 'termurah') list = [...list].sort((a, b) => a.price - b.price)
    else if (sort === 'termahal') list = [...list].sort((a, b) => b.price - a.price)
    else list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, q, category, size, condition, minPrice, maxPrice, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilter = q || category || size || condition || minPrice || maxPrice

  return (
    <div>
      <PageTitle title="Katalog Produk" subtitle={`${filtered.length} item tersedia. Pembelian dilakukan langsung di toko.`} />

      <div className={`${cardCls} mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4`}>
        <div className="lg:col-span-2">
          <label className={labelCls} htmlFor="cari">Cari nama, merek, atau kode</label>
          <input id="cari" className={inputCls} value={q} placeholder="mis. kemeja, Uniqlo, TL-000001"
            onChange={(e) => setParam('q', e.target.value)} />
        </div>
        <div>
          <label className={labelCls} htmlFor="kategori">Kategori</label>
          <select id="kategori" className={inputCls} value={category}
            onChange={(e) => setParam('kategori', e.target.value)}>
            <option value="">Semua kategori</option>
            {db.categories.filter((c) => c.isActive)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="urut">Urutkan</label>
          <select id="urut" className={inputCls} value={sort}
            onChange={(e) => setParam('urut', e.target.value)}>
            <option value="terbaru">Terbaru</option>
            <option value="termurah">Harga terendah</option>
            <option value="termahal">Harga tertinggi</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="ukuran">Ukuran</label>
          <select id="ukuran" className={inputCls} value={size}
            onChange={(e) => setParam('ukuran', e.target.value)}>
            <option value="">Semua ukuran</option>
            {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="kondisi">Kondisi</label>
          <select id="kondisi" className={inputCls} value={condition}
            onChange={(e) => setParam('kondisi', e.target.value)}>
            <option value="">Semua kondisi</option>
            {(Object.keys(CONDITION_LABEL) as Condition[]).map((c) => (
              <option key={c} value={c}>{CONDITION_LABEL[c]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="min">Harga minimum (Rp)</label>
          <input id="min" type="number" min={0} className={inputCls} value={minPrice}
            onChange={(e) => setParam('min', e.target.value)} />
        </div>
        <div>
          <label className={labelCls} htmlFor="maks">Harga maksimum (Rp)</label>
          <input id="maks" type="number" min={0} className={inputCls} value={maxPrice}
            onChange={(e) => setParam('maks', e.target.value)} />
        </div>
      </div>

      {hasFilter && (
        <button className={`${btnSecondary} mb-4`} onClick={() => { setParams({}); setPage(1) }}>
          Hapus semua penyaring
        </button>
      )}

      {pageItems.length === 0 ? (
        <EmptyState message="Tidak ada produk yang cocok dengan pencarian/penyaring. Coba longgarkan penyaringnya." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {pageItems.map((p) => (
            <ProductCard key={p.id} product={p} categoryName={catName(p.categoryId)} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button className={btnSecondary} disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Sebelumnya
          </button>
          <span className="text-sm text-gray-600">Halaman {page} dari {totalPages}</span>
          <button className={btnSecondary} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            Berikutnya →
          </button>
        </div>
      )}
    </div>
  )
}

export function ProductDetailPage() {
  const { sku } = useParams()
  const { db } = useStore()
  const product = db.products.find((p) => p.sku === sku)
  const [activeImg, setActiveImg] = useState(0)

  if (!product || product.status === 'draft' || product.status === 'archived') {
    return (
      <div>
        <PageTitle title="Produk tidak ditemukan" />
        <EmptyState message="Produk ini tidak tersedia di katalog." />
        <Link to="/katalog" className={`${btnPrimary} mt-4`}>Kembali ke katalog</Link>
      </div>
    )
  }

  const category = db.categories.find((c) => c.id === product.categoryId)
  const sold = product.status === 'sold' || product.stock <= 0
  const related = db.products.filter(
    (p) => p.id !== product.id && p.categoryId === product.categoryId &&
      p.status === 'available' && p.stock > 0,
  ).slice(0, 4)
  const waText = encodeURIComponent(
    `Halo ${db.settings.name}, saya mau bertanya tentang produk ${product.name} (${product.sku}) seharga ${rupiah(product.price)}. Apakah masih tersedia?`,
  )
  const images = [...product.images].sort(
    (a, b) => Number(b.isPrimary) - Number(a.isPrimary),
  )

  return (
    <div>
      <Link to="/katalog" className="mb-4 inline-block text-sm font-medium text-brand-700 hover:underline">
        ← Kembali ke katalog
      </Link>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
            <img src={images[activeImg]?.url ?? primaryImage(product)} alt={product.name}
              className="aspect-[4/5] w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((img, i) => (
                <button key={img.id} onClick={() => setActiveImg(i)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${i === activeImg ? 'border-brand-600' : 'border-transparent'}`}>
                  <img src={img.url} alt={`${product.name} foto ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-sm text-gray-400">{category?.name} · Kode {product.sku}</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="mt-3 text-3xl font-extrabold text-brand-700">{rupiah(product.price)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sold
              ? <Badge tone="red">Sudah Terjual</Badge>
              : <Badge tone="green">{product.stock > 1 ? `Tersedia, sisa ${product.stock}` : 'Tersedia 1 item'}</Badge>}
            <Badge tone="blue">Kondisi: {CONDITION_LABEL[product.condition]}</Badge>
          </div>
          <dl className="mt-5 space-y-2 text-sm">
            {[
              ['Merek', product.brand || '-'],
              ['Ukuran', product.size],
              ['Warna', product.color || '-'],
              ['Kategori', category?.name ?? '-'],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <dt className="w-24 shrink-0 font-medium text-gray-500">{k}</dt>
                <dd className="text-gray-900">{v}</dd>
              </div>
            ))}
          </dl>
          {product.defectNotes && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <strong>Catatan kondisi:</strong> {product.defectNotes}
            </div>
          )}
          {product.description && (
            <p className="mt-4 text-sm leading-relaxed text-gray-600">{product.description}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {!sold && (
              <a
                href={`https://wa.me/${db.settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${waText}`}
                target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white hover:bg-green-700"
              >
                💬 Tanya via WhatsApp
              </a>
            )}
            <Link to="/tentang" className={btnSecondary}>Info toko & jam buka</Link>
          </div>
          <p className="mt-4 text-xs text-gray-400">
            Pembelian dan pembayaran dilakukan langsung di toko. Item unik tidak dapat
            di-keep/reservasi; ketersediaan mengikuti pembelian di toko.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-gray-900">Produk Terkait</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} categoryName={category?.name ?? '-'} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export function AboutPage() {
  const { db } = useStore()
  const s = db.settings
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title={s.name} subtitle="Informasi toko" />
      <div className={cardCls}>
        <p className="text-sm leading-relaxed text-gray-600">{s.description}</p>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex gap-3"><dt className="w-32 shrink-0 font-medium text-gray-500">📍 Alamat</dt><dd>{s.address}</dd></div>
          <div className="flex gap-3"><dt className="w-32 shrink-0 font-medium text-gray-500">🕘 Jam buka</dt><dd>{s.openingHours}</dd></div>
          <div className="flex gap-3"><dt className="w-32 shrink-0 font-medium text-gray-500">💬 WhatsApp</dt>
            <dd><a className="text-brand-700 hover:underline" target="_blank" rel="noreferrer"
              href={`https://wa.me/${s.whatsappNumber.replace(/[^0-9]/g, '')}`}>+{s.whatsappNumber.replace(/[^0-9]/g, '')}</a></dd></div>
        </dl>
        <Link to="/katalog" className={`${btnPrimary} mt-6`}>Lihat Katalog</Link>
      </div>
    </div>
  )
}

export function LoginPage() {
  const { login, mode } = useStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = await login(email, password)
      navigate(user.role === 'admin' ? '/admin' : '/kasir')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <PageTitle title="Login Staf" subtitle="Khusus administrator dan kasir toko." />
      <form onSubmit={submit} className={cardCls}>
        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <label className={labelCls} htmlFor="email">Email</label>
        <input id="email" type="email" required className={inputCls} value={email}
          onChange={(e) => setEmail(e.target.value)} placeholder="admin@thriftloop.id" />
        <label className={`${labelCls} mt-4`} htmlFor="password">Kata sandi</label>
        <input id="password" type="password" required className={inputCls} value={password}
          onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        <button type="submit" disabled={busy} className={`${btnPrimary} mt-5 w-full`}>
          {busy ? 'Memeriksa…' : 'Masuk'}
        </button>
        {mode === 'demo' ? (
          <div className="mt-5 rounded-lg bg-gray-50 px-4 py-3 text-xs leading-relaxed text-gray-500">
            <strong>Mode Demo — akun contoh:</strong><br />
            Administrator: admin@thriftloop.id / admin123<br />
            Kasir: kasir@thriftloop.id / kasir123
          </div>
        ) : (
          <div className="mt-5 rounded-lg bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-800">
            <strong>Terhubung Supabase.</strong> Masuk dengan akun staf yang dibuat
            administrator di dashboard Supabase (Authentication → Users).
            Akun demo lokal tidak berlaku di mode ini.
          </div>
        )}
      </form>
    </div>
  )
}
