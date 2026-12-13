import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../store/store'
import { CONDITION_LABEL, type Condition } from '../types'
import { rupiah } from '../lib/format'
import {
  Badge, EmptyState, Marquee, PageTitle, ProductCard, SectionHead, btnPrimary,
  btnSecondary, cardCls, inputCls, labelCls, primaryImage,
} from '../components/ui'

const PAGE_SIZE = 24

export function HomePage() {
  const { db } = useStore()
  const available = db.products
    .filter((p) => p.status === 'available' && p.stock > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const catName = (id: string) => db.categories.find((c) => c.id === id)?.name ?? '-'
  const categories = db.categories
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder)
  const countIn = (id: string) => available.filter((p) => p.categoryId === id).length
  const featured = available.slice(0, 3)

  return (
    <div>
      {/* Hero poster */}
      <section className="glass-strong rise relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-aurora-teal/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-aurora-violet/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute right-10 top-6 h-40 w-40 rounded-full bg-burnt/20 blur-3xl" />
        <div className="relative grid lg:grid-cols-[1.15fr_1fr]">
          <div className="relative px-5 py-10 sm:px-10 sm:py-14">
            <p className="inline-block -rotate-2 rounded-full bg-[#F5B81D] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-label text-[#1A1405] shadow-glass-sm">
              Preloved pilihan · {db.settings.name}
            </p>
            <h1 className="mt-5 font-display text-[13.5vw] uppercase leading-[0.92] tracking-tight text-frost sm:text-6xl lg:text-7xl">
              Satu potong.
              <span className="aurora-text block">Satu pemilik.</span>
            </h1>
            <p className="mt-5 max-w-md text-base font-medium leading-relaxed text-[#E3E8F2]">
              {db.settings.description}
            </p>
            <p className="mt-3 max-w-md text-sm font-semibold text-[#C9D2E0]">
              Cek foto, ukuran, dan kondisinya dari sini. Kalau cocok, gas ke toko —
              item unik tidak menunggu siapa pun.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/katalog" className={btnPrimary}>Gas lihat katalog →</Link>
              <Link to="/tentang" className={btnSecondary}>Info toko</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-dashed border-white/25 pt-4 text-[12px] font-extrabold uppercase tracking-wide text-[#D6DCE7]">
              <span>Buka: {db.settings.openingHours}</span>
              <span className="normal-case tracking-normal">{db.settings.address}</span>
            </div>
            <span className="stamp absolute right-5 top-6 hidden text-sm text-aurora-emerald md:inline-flex">
              Sudah dicek
            </span>
          </div>
          <div className="relative hidden min-h-[420px] overflow-hidden border-l border-white/10 bg-gradient-to-br from-aurora-emerald/25 via-aurora-blue/15 to-aurora-violet/25 lg:block" aria-hidden="true">
            {featured[0] && (
              <img src={primaryImage(featured[0])} alt=""
                className="absolute left-8 top-8 aspect-[4/5] w-56 -rotate-3 rounded-2xl border border-white/25 object-cover shadow-glass" />
            )}
            {featured[1] && (
              <img src={primaryImage(featured[1])} alt=""
                className="absolute right-8 top-24 aspect-[4/5] w-52 rotate-2 rounded-2xl border border-white/25 object-cover shadow-glass" />
            )}
            {featured[2] && (
              <img src={primaryImage(featured[2])} alt=""
                className="absolute bottom-8 left-1/3 aspect-[4/5] w-44 -rotate-1 rounded-2xl border border-white/25 object-cover shadow-glass" />
            )}
            <span className="stamp absolute bottom-6 right-6 bg-black/45 text-base text-burnt-light backdrop-blur-md">1 of 1</span>
            <span className="glass-soft absolute left-6 top-4 !rounded-full px-3 py-1 font-display text-sm uppercase tracking-wide text-frost">
              Baru masuk rak ↓
            </span>
          </div>
        </div>
      </section>

      <div className="rise rise-1 -mx-4 mt-6 sm:-mx-6">
        <Marquee items={[
          'Preloved pilihan', 'Sudah dicuci & dicek', 'Satu potong satu pemilik',
          'Harga jujur di label', 'Siapa cepat dia dapat', 'Beli langsung di toko',
        ]} />
      </div>

      {/* Rak kategori */}
      {categories.length > 0 && (
        <section className="rise rise-2 mt-12">
          <SectionHead kicker="Mau cari apa?" title="Rak kategori" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c, i) => (
              <Link
                key={c.id}
                to={`/katalog?kategori=${c.id}`}
                className={`glass glass-shine group p-5 text-frost transition duration-300 hover:-translate-y-1 ${
                  i % 4 === 0 ? 'hover:shadow-glow-aurora' : i % 4 === 1 ? 'bg-gradient-to-br from-mustard/25 to-transparent hover:shadow-glow-orange' : i % 4 === 2 ? 'bg-gradient-to-br from-aurora-blue/20 to-transparent hover:shadow-glow-aurora' : 'bg-gradient-to-br from-aurora-violet/20 to-transparent hover:shadow-glow-aurora'
                }`}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-label text-mist">
                  Rak {String(i + 1).padStart(2, '0')}
                </span>
                <span className="mt-1 block font-display text-xl uppercase leading-none">{c.name}</span>
                <span className="mt-3 flex items-center justify-between text-[12px] font-extrabold uppercase tracking-wide">
                  {countIn(c.id)} item
                  <span className="transition group-hover:translate-x-1">→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Terbaru */}
      <section className="mt-14">
        <SectionHead
          kicker="Baru digantung"
          title="Koleksi terbaru"
          action={(
            <Link to="/katalog" className="text-[12px] font-extrabold uppercase tracking-wide text-aurora-teal underline decoration-2 underline-offset-4 hover:text-white">
              Lihat semua →
            </Link>
          )}
        />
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

      {/* Kenapa thrift di sini */}
      <section className="glass-strong relative mt-14 overflow-hidden text-frost">
        <div className="grid sm:grid-cols-3">
          {[
            ['01', 'Dicek satu-satu', 'Kondisi tiap potong ditulis apa adanya. Ada cacat ringan? Ditulis di label, bukan disembunyikan.'],
            ['02', 'Lihat dulu, baru datang', 'Foto, ukuran, kondisi, dan harga bisa dicek dari rumah. Ke toko tinggal ambil yang cocok.'],
            ['03', 'Tidak jadi sampah', 'Setiap potong yang dipakai lagi adalah satu potong yang tidak berakhir di tempat pembuangan.'],
          ].map(([no, title, text], i) => (
            <div key={no} className={`p-6 ${i > 0 ? 'border-t border-dashed border-white/20 sm:border-l sm:border-t-0' : ''}`}>
              <p className="aurora-text font-display text-3xl">{no}</p>
              <h3 className="mt-3 font-display text-lg uppercase leading-tight">{title}</h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-frost/75">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Papan info toko */}
      <section className="mt-14 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-stretch">
        <div className="glass p-6">
          <p className="text-[11px] font-extrabold uppercase tracking-label text-burnt">Mampir ke toko</p>
          <h2 className="mt-1 font-display text-2xl uppercase leading-none">{db.settings.name}</h2>
          <div className="mt-4 grid gap-3 text-sm font-semibold text-gray-700 sm:grid-cols-2">
            <p><span className="block text-[10px] font-extrabold uppercase tracking-label text-gray-500">Alamat</span>{db.settings.address}</p>
            <p><span className="block text-[10px] font-extrabold uppercase tracking-label text-gray-500">Jam buka</span>{db.settings.openingHours}</p>
          </div>
        </div>
        <Link
          to="/katalog"
          className="flex items-center justify-center rounded-[1.25rem] border border-white/25 bg-[#FF8A3D] bg-gradient-to-br from-burnt via-[#FF8A3D] to-mustard px-8 py-6 text-center font-display text-xl uppercase leading-tight text-[#200D04] shadow-glow-orange transition hover:-translate-y-0.5 hover:brightness-110"
        >
          Cek rak<br />hari ini →
        </Link>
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
  const categories = db.categories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder)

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
      <PageTitle
        title="Katalog"
        subtitle={`${filtered.length} potong lagi nongkrong di rak. Pembelian langsung di toko, siapa cepat dia dapat.`}
      />

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Saring per kategori">
        <button
          onClick={() => setParam('kategori', '')}
          className={`min-h-[40px] rounded-full px-4 py-1.5 text-[12px] font-extrabold uppercase tracking-wide transition ${
            category === '' ? 'bg-gradient-to-r from-aurora-emerald to-aurora-teal text-[#04150F] shadow-glow-aurora' : 'glass-soft text-frost hover:bg-white/10'
          }`}
        >
          Semua rak
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setParam('kategori', c.id)}
            className={`min-h-[40px] rounded-full px-4 py-1.5 text-[12px] font-extrabold uppercase tracking-wide transition ${
              category === c.id ? 'bg-gradient-to-r from-burnt to-mustard text-[#200D04] shadow-glow-orange' : 'glass-soft text-frost hover:bg-white/10'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="glass mb-5 grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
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
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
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
        <EmptyState message="Tidak ada yang cocok di rak ini. Coba longgarkan penyaringnya, atau cek rak sebelah." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {pageItems.map((p) => (
            <ProductCard key={p.id} product={p} categoryName={catName(p.categoryId)} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button className={btnSecondary} disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Sebelumnya
          </button>
          <span className="glass-soft px-4 py-2 text-sm font-extrabold tabular-nums">
            {page} / {totalPages}
          </span>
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
        <PageTitle title="Tidak ketemu" />
        <EmptyState message="Potong ini tidak ada di katalog. Mungkin sudah diambil pemilik barunya." />
        <Link to="/katalog" className={`${btnPrimary} mt-4`}>Balik ke katalog</Link>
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
      <Link to="/katalog" className="mb-4 inline-block text-[12px] font-extrabold uppercase tracking-wide text-aurora-teal underline decoration-2 underline-offset-4 hover:text-white">
        ← Balik ke katalog
      </Link>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="glass-strong relative overflow-hidden !rounded-[1.75rem] p-0">
            <img src={images[activeImg]?.url ?? primaryImage(product)} alt={product.name}
              className={`aspect-[4/5] w-full object-cover ${sold ? 'grayscale' : ''}`} />
            <span className="absolute left-3 top-3 -rotate-3 rounded-md bg-mustard px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-label text-[#1A1405] shadow-glass-sm">
              {product.stock <= 1 && !sold ? '1 of 1' : 'Preloved'}
            </span>
            {sold && (
              <span className="stamp absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/55 px-4 py-1 text-2xl text-burnt-light backdrop-blur-md">
                Sudah terjual
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((img, i) => (
                <button key={img.id} onClick={() => setActiveImg(i)}
                  aria-label={`Lihat foto ${i + 1}`}
                  className={`h-20 w-16 overflow-hidden rounded-xl border transition ${i === activeImg ? 'border-aurora-teal shadow-glow-aurora' : 'border-white/15 opacity-70 hover:opacity-100'}`}>
                  <img src={img.url} alt={`${product.name} foto ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-label text-gray-500">
            {category?.name} · Kode {product.sku}
          </p>
          <h1 className="mt-2 font-display text-3xl uppercase leading-[1.02] tracking-tight text-frost sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="price-tag inline-block -rotate-1 bg-[#FF8A3D] bg-gradient-to-r from-burnt to-mustard py-1.5 pr-4 font-grotesk text-3xl font-bold tabular-nums text-[#200D04] shadow-glow-orange">
              {rupiah(product.price)}
            </span>
            {sold
              ? <Badge tone="red">Sudah Terjual</Badge>
              : <Badge tone="green">{product.stock > 1 ? `Tersedia, sisa ${product.stock}` : 'Tersedia 1 item'}</Badge>}
          </div>

          {/* Label pakaian */}
          <div className="stitch-border glass-soft mt-6 p-5">
            <p className="text-center font-display text-sm uppercase tracking-wide">ThriftLoop</p>
            <p className="mt-0.5 text-center text-[10px] font-extrabold uppercase tracking-label text-gray-500">
              Label kondisi · dicek satu-satu
            </p>
            <dl className="mt-4 divide-y divide-dashed divide-white/15 text-sm">
              {[
                ['Merek', product.brand || '-'],
                ['Ukuran', product.size],
                ['Warna', product.color || '-'],
                ['Kategori', category?.name ?? '-'],
                ['Kondisi', CONDITION_LABEL[product.condition]],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 py-2">
                  <dt className="text-[11px] font-extrabold uppercase tracking-label text-gray-500">{k}</dt>
                  <dd className="text-right font-extrabold text-frost">{v}</dd>
                </div>
              ))}
            </dl>
            {product.defectNotes && (
              <p className="mt-3 rounded-xl border border-mustard/40 bg-mustard/15 px-3 py-2 text-sm font-semibold text-frost">
                <strong>Catatan jujur:</strong> {product.defectNotes}
              </p>
            )}
          </div>

          {product.description && (
            <p className="mt-5 text-sm font-medium leading-relaxed text-gray-700">{product.description}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {!sold && (
              <a
                href={`https://wa.me/${db.settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${waText}`}
                target="_blank" rel="noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 bg-gradient-to-r from-[#0B5C36] to-moss-dark px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-white shadow-glow-aurora transition hover:-translate-y-0.5 hover:brightness-110"
              >
                Tanya via WhatsApp
              </a>
            )}
            <Link to="/tentang" className={btnSecondary}>Info toko & jam buka</Link>
          </div>
          <p className="mt-4 max-w-md text-xs font-semibold leading-relaxed text-gray-500">
            Pembelian dan pembayaran dilakukan langsung di toko. Item unik tidak dapat
            di-keep/reservasi; ketersediaan mengikuti pembelian di toko.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <SectionHead kicker="Satu rak" title="Masih satu rak" />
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
    <div className="mx-auto max-w-3xl">
      <p className="aurora-text text-[11px] font-extrabold uppercase tracking-label">Papan pengumuman toko</p>
      <h1 className="mt-2 font-display text-4xl uppercase leading-[0.95] tracking-tight text-frost sm:text-5xl">
        {s.name}
      </h1>
      <div className="glass-strong mt-6 p-6 sm:p-8">
        <p className="text-base font-medium leading-relaxed text-gray-700">{s.description}</p>
        <dl className="mt-6 divide-y divide-dashed divide-white/15">
          <div className="flex flex-wrap gap-2 py-4">
            <dt className="w-36 shrink-0 text-[11px] font-extrabold uppercase tracking-label text-gray-500">Alamat</dt>
            <dd className="font-extrabold text-frost">{s.address}</dd>
          </div>
          <div className="flex flex-wrap gap-2 py-4">
            <dt className="w-36 shrink-0 text-[11px] font-extrabold uppercase tracking-label text-gray-500">Jam buka</dt>
            <dd className="font-extrabold text-frost">{s.openingHours}</dd>
          </div>
          <div className="flex flex-wrap gap-2 py-4">
            <dt className="w-36 shrink-0 text-[11px] font-extrabold uppercase tracking-label text-gray-500">WhatsApp</dt>
            <dd>
              <a className="font-extrabold text-aurora-teal underline decoration-2 underline-offset-4 hover:text-white"
                target="_blank" rel="noreferrer"
                href={`https://wa.me/${s.whatsappNumber.replace(/[^0-9]/g, '')}`}>
                +{s.whatsappNumber.replace(/[^0-9]/g, '')}
              </a>
            </dd>
          </div>
        </dl>
        <p className="mt-2 text-sm font-semibold text-gray-600">
          Pembelian langsung di toko. Datang, coba, cocok, bawa pulang.
        </p>
        <Link to="/katalog" className={`${btnPrimary} mt-6`}>Lihat katalog →</Link>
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
    <div className="mx-auto max-w-md">
      <div className="glass-strong rise relative overflow-hidden px-6 py-6 text-frost">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-aurora-teal/30 blur-3xl" />
        <img src="/logo.svg" alt="Logo ThriftLoop" className="relative mb-4 h-20 w-20 rounded-2xl border border-white/20 object-cover shadow-glow-aurora" />
        <p className="aurora-text relative text-[11px] font-extrabold uppercase tracking-label">Ruang belakang toko</p>
        <h1 className="relative mt-1 font-display text-3xl uppercase leading-none">Login staf</h1>
        <p className="relative mt-2 text-sm font-medium text-frost/75">Khusus administrator dan kasir toko.</p>
      </div>
      <form onSubmit={submit} className={`${cardCls} mt-4 p-6`}>
        {error && (
          <div role="alert" className="mb-4 border border-white/15 bg-red-100 px-4 py-3 text-sm font-semibold text-red-900">
            {error}
          </div>
        )}
        <label className={labelCls} htmlFor="email">Email</label>
        <input id="email" type="email" required className={inputCls} value={email}
          onChange={(e) => setEmail(e.target.value)} placeholder="admin@thriftloop.id" />
        <label className={`${labelCls} mt-4`} htmlFor="password">Kata sandi</label>
        <input id="password" type="password" required className={inputCls} value={password}
          onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        <button type="submit" disabled={busy} className={`${btnPrimary} mt-6 w-full`}>
          {busy ? 'Memeriksa…' : 'Masuk →'}
        </button>
        {mode === 'demo' ? (
          <div className="stitch-border mt-6 bg-white/[0.07] px-4 py-3 text-xs font-semibold leading-relaxed text-frost">
            <strong className="uppercase tracking-wide">Mode Demo — akun contoh:</strong><br />
            Administrator: admin@thriftloop.id / admin123<br />
            Kasir: kasir@thriftloop.id / kasir123
          </div>
        ) : (
          <div className="stitch-border mt-6 border-brand-200 bg-brand-100 px-4 py-3 text-xs font-semibold leading-relaxed text-[#D1FAE5]">
            <strong className="uppercase tracking-wide">Terhubung Supabase.</strong> Masuk dengan akun staf yang dibuat
            administrator di dashboard Supabase (Authentication → Users).
            Akun demo lokal tidak berlaku di mode ini.
          </div>
        )}
      </form>
    </div>
  )
}
