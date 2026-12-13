import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/store'
import {
  CONDITION_LABEL, MOVEMENT_LABEL, STATUS_LABEL,
  type Category, type Condition, type Product, type ProductStatus, type Role, type User,
} from '../types'
import { buildReport, inventorySummary, adjustStock } from '../lib/core'
import { compressImage, rupiah, slugify, tanggalWaktu, uid } from '../lib/format'
import {
  Badge, ConfirmDialog, EmptyState, ErrorBox, Modal, PageTitle, StatCard,
  SuccessBox, btnDanger, btnPrimary, btnSecondary, cardCls, inputCls, labelCls,
  primaryImage,
} from '../components/ui'

const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
const startOfMonth = (d = new Date()) => { const x = startOfDay(d); x.setDate(1); return x }

export function DashboardPage() {
  const { db } = useStore()
  const now = new Date()
  const today = buildReport(db, startOfDay(now), now)
  const month = buildReport(db, startOfMonth(now), now)
  const inv = inventorySummary(db)
  const recent = db.transactions.slice(0, 5)

  return (
    <div>
      <PageTitle title="Dashboard" subtitle={`Ringkasan ${db.settings.name}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Omzet hari ini" value={rupiah(today.omzet)} hint={`${today.transactionCount} transaksi`} />
        <StatCard label="Omzet bulan ini" value={rupiah(month.omzet)} hint={`${month.transactionCount} transaksi`} />
        <StatCard label="Item tersedia" value={String(inv.availableStock)} hint={`${inv.availableCount} produk di katalog`} />
        <StatCard label="Item terjual bulan ini" value={String(month.itemCount)} hint={`Nilai stok ${rupiah(inv.stockValue)}`} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className={cardCls}>
          <h2 className="mb-3 font-semibold text-gray-900">Transaksi Terakhir</h2>
          {recent.length === 0 ? <p className="text-sm text-gray-500">Belum ada transaksi.</p> : (
            <ul className="divide-y divide-gray-100 text-sm">
              {recent.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-2">
                  <Link to={`/transaksi/${t.code}`} className="font-medium text-brand-700 hover:underline">{t.code}</Link>
                  <span className="text-gray-500">{tanggalWaktu(t.createdAt)}</span>
                  <span className="font-semibold">{rupiah(t.total)}</span>
                  {t.status === 'cancelled'
                    ? <Badge tone="red">Dibatalkan</Badge>
                    : <Badge tone="green">Selesai</Badge>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={cardCls}>
          <h2 className="mb-3 font-semibold text-gray-900">Persediaan</h2>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex justify-between"><span>Tersedia</span><strong>{inv.availableCount} produk</strong></li>
            <li className="flex justify-between"><span>Terjual (habis)</span><strong>{inv.soldCount} produk</strong></li>
            <li className="flex justify-between"><span>Draft</span><strong>{inv.draftCount} produk</strong></li>
            <li className="flex justify-between"><span>Diarsipkan</span><strong>{inv.archivedCount} produk</strong></li>
            <li className="flex justify-between"><span>Nilai stok (harga jual)</span><strong>{rupiah(inv.stockValue)}</strong></li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/admin/produk" className={btnPrimary}>Kelola Produk</Link>
            <Link to="/kasir" className={btnSecondary}>Buka Kasir</Link>
            <Link to="/admin/laporan" className={btnSecondary}>Lihat Laporan</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Produk ---------------- */

interface ProductForm {
  id: string | null
  name: string; categoryId: string; brand: string; size: string; color: string
  condition: Condition; defectNotes: string; description: string
  price: string; costPrice: string; stock: string; status: ProductStatus
  images: Product['images']
}

const emptyForm = (categoryId: string): ProductForm => ({
  id: null, name: '', categoryId, brand: '', size: 'M', color: '',
  condition: 'good', defectNotes: '', description: '',
  price: '', costPrice: '', stock: '1', status: 'draft', images: [],
})

export function ProductsPage() {
  const { db, currentUser, update, audit } = useStore()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [form, setForm] = useState<ProductForm | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [archiveTarget, setArchiveTarget] = useState<Product | null>(null)

  const catName = (id: string) => db.categories.find((c) => c.id === id)?.name ?? '-'
  const list = db.products.filter((p) => {
    const hay = `${p.name} ${p.brand} ${p.sku}`.toLowerCase()
    if (query && !hay.includes(query.toLowerCase())) return false
    if (statusFilter && p.status !== statusFilter) return false
    if (categoryFilter && p.categoryId !== categoryFilter) return false
    return true
  })

  const openEdit = (p: Product) => {
    setError('')
    setForm({
      id: p.id, name: p.name, categoryId: p.categoryId, brand: p.brand, size: p.size,
      color: p.color, condition: p.condition, defectNotes: p.defectNotes,
      description: p.description, price: String(p.price),
      costPrice: p.costPrice === null ? '' : String(p.costPrice),
      stock: String(p.stock), status: p.status, images: p.images,
    })
  }

  const onUpload = async (files: FileList | null) => {
    if (!files || !form) return
    setError('')
    const chosen = [...files].slice(0, 5 - form.images.length)
    try {
      const urls = await Promise.all(chosen.map(compressImage))
      const newImages = urls.map((url, i) => ({
        id: uid(), url, isPrimary: form.images.length === 0 && i === 0,
      }))
      setForm({ ...form, images: [...form.images, ...newImages] })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah foto')
    }
  }

  const save = () => {
    if (!form || !currentUser) return
    setError(''); setSuccess('')
    const price = Number(form.price)
    const cost = form.costPrice === '' ? null : Number(form.costPrice)
    const stock = Number(form.stock)
    if (!form.name.trim()) return setError('Nama produk wajib diisi')
    if (!form.categoryId) return setError('Kategori wajib dipilih')
    if (!form.size.trim()) return setError('Ukuran wajib diisi')
    if (!Number.isFinite(price) || price <= 0) return setError('Harga jual harus lebih dari 0')
    if (cost !== null && (!Number.isFinite(cost) || cost < 0))
      return setError('Harga modal tidak boleh negatif')
    if (!Number.isInteger(stock) || stock < 0) return setError('Stok harus bilangan bulat ≥ 0')
    if (form.condition === 'minor_defect' && !form.defectNotes.trim())
      return setError('Catatan cacat wajib diisi untuk kondisi Ada Cacat Ringan')
    if (form.status === 'available' && !form.images.some((i) => i.isPrimary))
      return setError('Produk tanpa foto utama tidak dapat berstatus Tersedia. Unggah foto dulu atau simpan sebagai Draft.')

    let savedSku = ''
    update((next) => {
      if (form.id) {
        const p = next.products.find((x) => x.id === form.id)!
        savedSku = p.sku
        const stockBefore = p.stock
        Object.assign(p, {
          name: form.name.trim(), categoryId: form.categoryId, brand: form.brand.trim(),
          size: form.size.trim(), color: form.color.trim(), condition: form.condition,
          defectNotes: form.defectNotes.trim(), description: form.description.trim(),
          price, costPrice: cost, stock, status: form.status, images: form.images,
          updatedAt: new Date().toISOString(),
        })
        if (stock !== stockBefore) {
          next.movements.unshift({
            id: uid(), productId: p.id, productSku: p.sku, productName: p.name,
            changeQty: stock - stockBefore, stockBefore, stockAfter: stock,
            reason: 'correction', note: 'Perubahan stok lewat formulir produk', referenceCode: '',
            createdBy: currentUser.id, createdByName: currentUser.name,
            createdAt: new Date().toISOString(),
          })
        }
      } else {
        next.counters.sku += 1
        savedSku = `TL-${String(next.counters.sku).padStart(6, '0')}`
        const product: Product = {
          id: uid(), sku: savedSku, name: form.name.trim(), categoryId: form.categoryId,
          brand: form.brand.trim(), size: form.size.trim(), color: form.color.trim(),
          condition: form.condition, defectNotes: form.defectNotes.trim(),
          description: form.description.trim(), price, costPrice: cost, stock,
          status: form.status, images: form.images, createdBy: currentUser.id,
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        }
        next.products.unshift(product)
        next.movements.unshift({
          id: uid(), productId: product.id, productSku: product.sku, productName: product.name,
          changeQty: stock, stockBefore: 0, stockAfter: stock,
          reason: 'initial', note: '', referenceCode: '',
          createdBy: currentUser.id, createdByName: currentUser.name,
          createdAt: new Date().toISOString(),
        })
      }
    })
    audit(form.id ? 'update_product' : 'create_product', 'product', form.id ?? savedSku,
      `${form.id ? 'Mengubah' : 'Menambah'} produk ${savedSku} ${form.name}`)
    setForm(null)
    setSuccess(`Produk ${savedSku} tersimpan.`)
  }

  const archive = (p: Product) => {
    update((next) => {
      const target = next.products.find((x) => x.id === p.id)!
      target.status = 'archived'
      target.updatedAt = new Date().toISOString()
    })
    audit('archive_product', 'product', p.id, `Mengarsipkan produk ${p.sku} ${p.name}`)
    setArchiveTarget(null)
    setSuccess(`Produk ${p.sku} diarsipkan dan tidak lagi tampil di katalog.`)
  }

  const set = (patch: Partial<ProductForm>) => form && setForm({ ...form, ...patch })

  return (
    <div>
      <PageTitle title="Produk" subtitle="Kelola item thrift, foto, harga, dan stok."
        action={<button className={btnPrimary}
          onClick={() => { setError(''); setForm(emptyForm(db.categories[0]?.id ?? '')) }}>
          + Tambah Produk</button>} />
      <ErrorBox message={error} />
      <SuccessBox message={success} />
      <div className={`${cardCls} mb-4 grid gap-3 sm:grid-cols-3`}>
        <input className={inputCls} placeholder="Cari nama, merek, SKU…" value={query}
          onChange={(e) => setQuery(e.target.value)} />
        <select className={inputCls} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Semua status</option>
          {(Object.keys(STATUS_LABEL) as ProductStatus[]).map((s) =>
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <select className={inputCls} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">Semua kategori</option>
          {db.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {list.length === 0 ? <EmptyState message="Tidak ada produk yang cocok." /> : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3">Produk</th><th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Ukuran/Kondisi</th><th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Modal</th><th className="px-4 py-3">Stok</th>
                <th className="px-4 py-3">Status</th><th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={primaryImage(p)} alt={p.name} className="h-12 w-10 rounded-lg object-cover" />
                      <div><p className="font-medium text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.sku}{p.brand ? ` · ${p.brand}` : ''}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{catName(p.categoryId)}</td>
                  <td className="px-4 py-3">{p.size} · {CONDITION_LABEL[p.condition]}</td>
                  <td className="px-4 py-3 font-medium">{rupiah(p.price)}</td>
                  <td className="px-4 py-3">{p.costPrice === null ? '-' : rupiah(p.costPrice)}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    <Badge tone={p.status === 'available' ? 'green' : p.status === 'sold' ? 'red' : p.status === 'draft' ? 'amber' : 'gray'}>
                      {STATUS_LABEL[p.status]}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button className={btnSecondary} onClick={() => openEdit(p)}>Ubah</button>
                      {p.status !== 'archived' && (
                        <button className={btnSecondary} onClick={() => setArchiveTarget(p)}>Arsipkan</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={form !== null} title={form?.id ? 'Ubah Produk' : 'Tambah Produk'}
        onClose={() => setForm(null)}>
        {form && (
          <div>
            <ErrorBox message={error} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls}>Nama produk *</label>
                <input className={inputCls} value={form.name} onChange={(e) => set({ name: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Kategori *</label>
                <select className={inputCls} value={form.categoryId}
                  onChange={(e) => set({ categoryId: e.target.value })}>
                  {db.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Merek</label>
                <input className={inputCls} value={form.brand} onChange={(e) => set({ brand: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Ukuran *</label>
                <input className={inputCls} value={form.size} onChange={(e) => set({ size: e.target.value })}
                  placeholder="S / M / L / XL / 32" />
              </div>
              <div>
                <label className={labelCls}>Warna</label>
                <input className={inputCls} value={form.color} onChange={(e) => set({ color: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Kondisi</label>
                <select className={inputCls} value={form.condition}
                  onChange={(e) => set({ condition: e.target.value as Condition })}>
                  {(Object.keys(CONDITION_LABEL) as Condition[]).map((c) =>
                    <option key={c} value={c}>{CONDITION_LABEL[c]}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Status</label>
                <select className={inputCls} value={form.status}
                  onChange={(e) => set({ status: e.target.value as ProductStatus })}>
                  <option value="draft">Draft</option>
                  <option value="available">Tersedia</option>
                  <option value="sold">Terjual</option>
                  <option value="archived">Diarsipkan</option>
                </select>
              </div>
              {form.condition === 'minor_defect' && (
                <div className="sm:col-span-2">
                  <label className={labelCls}>Catatan cacat *</label>
                  <input className={inputCls} value={form.defectNotes}
                    onChange={(e) => set({ defectNotes: e.target.value })}
                    placeholder="mis. noda kecil di lengan kiri" />
                </div>
              )}
              <div>
                <label className={labelCls}>Harga jual (Rp) *</label>
                <input type="number" min={0} className={inputCls} value={form.price}
                  onChange={(e) => set({ price: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Harga modal (Rp, rahasia)</label>
                <input type="number" min={0} className={inputCls} value={form.costPrice}
                  onChange={(e) => set({ costPrice: e.target.value })}
                  placeholder="Opsional, hanya admin" />
              </div>
              <div>
                <label className={labelCls}>Stok</label>
                <input type="number" min={0} className={inputCls} value={form.stock}
                  onChange={(e) => set({ stock: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Deskripsi</label>
                <textarea className={inputCls} rows={3} value={form.description}
                  onChange={(e) => set({ description: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Foto produk (maks 5, dikompresi otomatis)</label>
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple
                  className="text-sm" onChange={(e) => onUpload(e.target.files)} />
                {form.images.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {form.images.map((img) => (
                      <div key={img.id} className="w-24">
                        <img src={img.url} alt="Foto produk" className="h-28 w-24 rounded-lg object-cover" />
                        <div className="mt-1 flex flex-col gap-1 text-xs">
                          <button type="button" className={img.isPrimary ? 'font-bold text-brand-700' : 'text-gray-500 hover:underline'}
                            onClick={() => set({
                              images: form.images.map((i) => ({ ...i, isPrimary: i.id === img.id })),
                            })}>
                            {img.isPrimary ? '★ Foto utama' : 'Jadikan utama'}
                          </button>
                          <button type="button" className="text-red-600 hover:underline"
                            onClick={() => {
                              const rest = form.images.filter((i) => i.id !== img.id)
                              if (img.isPrimary && rest.length) rest[0] = { ...rest[0], isPrimary: true }
                              set({ images: rest })
                            }}>Hapus</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button className={btnSecondary} onClick={() => setForm(null)}>Batal</button>
              <button className={btnPrimary} onClick={save}>Simpan Produk</button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={archiveTarget !== null} title="Arsipkan produk?"
        message={archiveTarget ? `Produk ${archiveTarget.sku} ${archiveTarget.name} akan hilang dari katalog. Riwayat transaksinya tetap tersimpan.` : ''}
        confirmLabel="Arsipkan" onCancel={() => setArchiveTarget(null)}
        onConfirm={() => archiveTarget && archive(archiveTarget)} />
    </div>
  )
}

/* ---------------- Kategori ---------------- */

export function CategoriesPage() {
  const { db, update, audit } = useStore()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const sorted = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder)
  const usage = (id: string) => db.products.filter((p) => p.categoryId === id).length

  const add = () => {
    setError(''); setSuccess('')
    if (!name.trim()) return setError('Nama kategori wajib diisi')
    if (db.categories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase()))
      return setError('Kategori dengan nama itu sudah ada')
    const category: Category = {
      id: uid(), name: name.trim(), slug: slugify(name),
      sortOrder: db.categories.length + 1, isActive: true,
    }
    update((next) => { next.categories.push(category) })
    audit('create_category', 'category', category.id, `Menambah kategori ${category.name}`)
    setName('')
    setSuccess(`Kategori ${category.name} ditambahkan.`)
  }

  const move = (cat: Category, dir: -1 | 1) => {
    update((next) => {
      const list = [...next.categories].sort((a, b) => a.sortOrder - b.sortOrder)
      const idx = list.findIndex((c) => c.id === cat.id)
      const swap = list[idx + dir]
      if (!swap) return
      const a = next.categories.find((c) => c.id === cat.id)!
      const b = next.categories.find((c) => c.id === swap.id)!
      ;[a.sortOrder, b.sortOrder] = [b.sortOrder, a.sortOrder]
    })
  }

  const toggle = (cat: Category) => {
    update((next) => {
      const target = next.categories.find((c) => c.id === cat.id)!
      target.isActive = !target.isActive
    })
    audit('toggle_category', 'category', cat.id,
      `${cat.isActive ? 'Menonaktifkan' : 'Mengaktifkan'} kategori ${cat.name}`)
  }

  const remove = (cat: Category) => {
    setError(''); setSuccess('')
    if (usage(cat.id) > 0)
      return setError(`Kategori ${cat.name} masih dipakai ${usage(cat.id)} produk, tidak dapat dihapus. Nonaktifkan saja.`)
    update((next) => { next.categories = next.categories.filter((c) => c.id !== cat.id) })
    audit('delete_category', 'category', cat.id, `Menghapus kategori ${cat.name}`)
    setSuccess(`Kategori ${cat.name} dihapus.`)
  }

  return (
    <div>
      <PageTitle title="Kategori" subtitle="Kategori produk yang tampil sebagai penyaring katalog." />
      <ErrorBox message={error} />
      <SuccessBox message={success} />
      <div className={`${cardCls} mb-4 flex flex-wrap gap-3`}>
        <input className={`${inputCls} max-w-xs`} placeholder="Nama kategori baru" value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className={btnPrimary} onClick={add}>+ Tambah Kategori</button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr><th className="px-4 py-3">Urutan</th><th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Produk</th><th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map((c, i) => (
              <tr key={c.id}>
                <td className="px-4 py-3">
                  <button className="px-1 text-gray-500 disabled:opacity-30" disabled={i === 0}
                    onClick={() => move(c, -1)} aria-label="Naik">↑</button>
                  <button className="px-1 text-gray-500 disabled:opacity-30" disabled={i === sorted.length - 1}
                    onClick={() => move(c, 1)} aria-label="Turun">↓</button>
                </td>
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3">{usage(c.id)}</td>
                <td className="px-4 py-3">
                  {c.isActive ? <Badge tone="green">Aktif</Badge> : <Badge>Nonaktif</Badge>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button className={btnSecondary} onClick={() => toggle(c)}>
                      {c.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button className={btnSecondary} onClick={() => remove(c)}>Hapus</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ---------------- Stok ---------------- */

export function StockPage() {
  const { db, currentUser, commit } = useStore()
  const [productId, setProductId] = useState('')
  const [changeQty, setChangeQty] = useState('')
  const [reason, setReason] = useState<'restock' | 'damaged' | 'lost' | 'correction'>('restock')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const submit = () => {
    if (!currentUser) return
    setError(''); setSuccess('')
    try {
      const next = adjustStock(db, currentUser, productId, Number(changeQty), reason, note)
      commit(next)
      setSuccess('Penyesuaian stok tersimpan dan tercatat sebagai mutasi.')
      setChangeQty(''); setNote('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyesuaikan stok')
    }
  }

  return (
    <div>
      <PageTitle title="Stok & Mutasi" subtitle="Penyesuaian stok manual dan riwayat seluruh perubahan stok." />
      <ErrorBox message={error} />
      <SuccessBox message={success} />
      <div className={`${cardCls} mb-5`}>
        <h2 className="mb-3 font-semibold text-gray-900">Penyesuaian Stok</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className={labelCls}>Produk</label>
            <select className={inputCls} value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">Pilih produk…</option>
              {db.products.map((p) => (
                <option key={p.id} value={p.id}>{p.sku} — {p.name} (stok {p.stock})</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Perubahan (+/−)</label>
            <input type="number" className={inputCls} value={changeQty}
              onChange={(e) => setChangeQty(e.target.value)} placeholder="mis. 3 atau -1" />
          </div>
          <div>
            <label className={labelCls}>Alasan</label>
            <select className={inputCls} value={reason}
              onChange={(e) => setReason(e.target.value as typeof reason)}>
              <option value="restock">Restok</option>
              <option value="damaged">Rusak</option>
              <option value="lost">Hilang</option>
              <option value="correction">Koreksi opname</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Catatan</label>
            <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
        <button className={`${btnPrimary} mt-4`} onClick={submit} disabled={!productId}>
          Simpan Penyesuaian
        </button>
      </div>

      <h2 className="mb-3 font-semibold text-gray-900">Riwayat Mutasi</h2>
      {db.movements.length === 0 ? <EmptyState message="Belum ada mutasi stok." /> : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr><th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Perubahan</th><th className="px-4 py-3">Stok</th>
                <th className="px-4 py-3">Alasan</th><th className="px-4 py-3">Pelaku</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {db.movements.slice(0, 100).map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 whitespace-nowrap">{tanggalWaktu(m.createdAt)}</td>
                  <td className="px-4 py-3">{m.productSku} — {m.productName}</td>
                  <td className={`px-4 py-3 font-semibold ${m.changeQty >= 0 ? 'text-brand-700' : 'text-red-600'}`}>
                    {m.changeQty >= 0 ? '+' : ''}{m.changeQty}
                  </td>
                  <td className="px-4 py-3">{m.stockBefore} → {m.stockAfter}</td>
                  <td className="px-4 py-3">
                    {MOVEMENT_LABEL[m.reason]}
                    {m.referenceCode && <span className="text-gray-400"> · {m.referenceCode}</span>}
                    {m.note && <span className="block text-xs text-gray-400">{m.note}</span>}
                  </td>
                  <td className="px-4 py-3">{m.createdByName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

/* ---------------- Pengguna ---------------- */

export function UsersPage() {
  const { db, currentUser, update, audit } = useStore()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'cashier' as Role })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const add = () => {
    setError(''); setSuccess('')
    if (!form.name.trim() || !form.email.trim() || !form.password)
      return setError('Nama, email, dan kata sandi wajib diisi')
    if (db.users.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase()))
      return setError('Email sudah dipakai akun lain')
    const user: User = {
      id: uid(), name: form.name.trim(), email: form.email.trim().toLowerCase(),
      password: form.password, role: form.role, isActive: true,
      createdAt: new Date().toISOString(),
    }
    update((next) => { next.users.push(user) })
    audit('create_user', 'user', user.id, `Menambah pengguna ${user.name} (${user.role})`)
    setForm({ name: '', email: '', password: '', role: 'cashier' })
    setSuccess(`Pengguna ${user.name} ditambahkan.`)
  }

  const patch = (user: User, changes: Partial<User>, detail: string) => {
    update((next) => {
      const target = next.users.find((u) => u.id === user.id)!
      Object.assign(target, changes)
    })
    audit('update_user', 'user', user.id, detail)
  }

  return (
    <div>
      <PageTitle title="Pengguna Staf" subtitle="Akun administrator dan kasir. Akun nonaktif tidak dapat login." />
      <ErrorBox message={error} />
      <SuccessBox message={success} />
      <div className={`${cardCls} mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5`}>
        <div><label className={labelCls}>Nama</label>
          <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className={labelCls}>Email</label>
          <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className={labelCls}>Kata sandi awal</label>
          <input type="text" className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        <div><label className={labelCls}>Peran</label>
          <select className={inputCls} value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
            <option value="cashier">Kasir</option>
            <option value="admin">Administrator</option>
          </select></div>
        <div className="flex items-end">
          <button className={btnPrimary} onClick={add}>+ Tambah Pengguna</button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr><th className="px-4 py-3">Nama</th><th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Peran</th><th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {db.users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium">{u.name}{u.id === currentUser?.id ? ' (Anda)' : ''}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">
                  <select className={inputCls} value={u.role} disabled={u.id === currentUser?.id}
                    onChange={(e) => patch(u, { role: e.target.value as Role },
                      `Mengubah peran ${u.name} menjadi ${e.target.value}`)}>
                    <option value="cashier">Kasir</option>
                    <option value="admin">Administrator</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  {u.isActive ? <Badge tone="green">Aktif</Badge> : <Badge tone="red">Nonaktif</Badge>}
                </td>
                <td className="px-4 py-3">
                  <button className={btnSecondary} disabled={u.id === currentUser?.id}
                    onClick={() => patch(u, { isActive: !u.isActive },
                      `${u.isActive ? 'Menonaktifkan' : 'Mengaktifkan'} pengguna ${u.name}`)}>
                    {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-gray-400">
        Mode demo lokal menyimpan kata sandi apa adanya di peramban. Di Supabase, kata sandi
        dikelola Supabase Auth dan tidak pernah disimpan seperti ini.
      </p>
    </div>
  )
}

/* ---------------- Pengaturan & Audit ---------------- */

export function SettingsPage() {
  const { db, update, audit, resetDemo } = useStore()
  const [form, setForm] = useState(db.settings)
  const [success, setSuccess] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const save = () => {
    update((next) => { next.settings = { ...form } })
    audit('update_settings', 'store_settings', 'settings', 'Mengubah pengaturan toko')
    setSuccess('Pengaturan toko tersimpan dan langsung tampil di katalog publik.')
  }

  const onLogo = async (files: FileList | null) => {
    if (!files?.[0]) return
    const url = await compressImage(files[0])
    setForm({ ...form, logoUrl: url })
  }

  return (
    <div className="max-w-2xl">
      <PageTitle title="Pengaturan Toko" subtitle="Profil toko yang tampil di katalog publik." />
      <SuccessBox message={success} />
      <div className={cardCls}>
        <div className="grid gap-4">
          <div><label className={labelCls}>Nama toko</label>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className={labelCls}>Deskripsi</label>
            <textarea className={inputCls} rows={3} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div><label className={labelCls}>Alamat</label>
            <input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div><label className={labelCls}>Jam buka</label>
            <input className={inputCls} value={form.openingHours} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} /></div>
          <div><label className={labelCls}>Nomor WhatsApp (format 62…)</label>
            <input className={inputCls} value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} /></div>
          <div>
            <label className={labelCls}>Logo toko</label>
            {form.logoUrl && <img src={form.logoUrl} alt="Logo toko" className="mb-2 h-16 w-16 rounded-xl object-cover" />}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="text-sm"
              onChange={(e) => onLogo(e.target.files)} />
          </div>
        </div>
        <button className={`${btnPrimary} mt-5`} onClick={save}>Simpan Pengaturan</button>
      </div>

      <div className={`${cardCls} mt-5 border-red-200`}>
        <h2 className="font-semibold text-gray-900">Reset Data Demo</h2>
        <p className="mt-1 text-sm text-gray-500">
          Mengembalikan seluruh data lokal ke data contoh awal. Semua perubahan demo akan hilang.
        </p>
        <button className={`${btnDanger} mt-3`} onClick={() => setConfirmReset(true)}>
          Reset Data Demo
        </button>
      </div>
      <ConfirmDialog open={confirmReset} title="Reset data demo?"
        message="Seluruh data lokal (produk, transaksi, pengguna, pengaturan) dikembalikan ke data contoh awal dan Anda akan logout."
        confirmLabel="Ya, Reset" onCancel={() => setConfirmReset(false)}
        onConfirm={() => resetDemo()} />
    </div>
  )
}

export function AuditPage() {
  const { db } = useStore()
  const [query, setQuery] = useState('')
  const list = useMemo(
    () => db.auditLogs.filter((l) =>
      `${l.actorName} ${l.action} ${l.detail}`.toLowerCase().includes(query.toLowerCase())),
    [db, query],
  )
  return (
    <div>
      <PageTitle title="Log Audit" subtitle="Catatan aksi penting staf." />
      <input className={`${inputCls} mb-4 max-w-sm`} placeholder="Cari pelaku, aksi, atau keterangan…"
        value={query} onChange={(e) => setQuery(e.target.value)} />
      {list.length === 0 ? <EmptyState message="Belum ada catatan audit." /> : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr><th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Pelaku</th>
                <th className="px-4 py-3">Aksi</th><th className="px-4 py-3">Keterangan</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.slice(0, 100).map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 whitespace-nowrap">{tanggalWaktu(l.createdAt)}</td>
                  <td className="px-4 py-3">{l.actorName}</td>
                  <td className="px-4 py-3"><Badge tone="blue">{l.action}</Badge></td>
                  <td className="px-4 py-3">{l.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
