import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/store'
import { PAYMENT_LABEL, type PaymentMethod, type Transaction } from '../types'
import { rupiah, tanggalWaktu, uid } from '../lib/format'
import {
  Badge, ConfirmDialog, EmptyState, ErrorBox, PageTitle, SuccessBox,
  btnDanger, btnPrimary, btnSecondary, cardCls, inputCls, labelCls, primaryImage,
} from '../components/ui'

interface CartLine { productId: string; quantity: number }

export function PosPage() {
  const { db, currentUser, createSaleAction } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [discountMode, setDiscountMode] = useState<'percent' | 'amount'>('percent')
  const [discountValue, setDiscountValue] = useState('0')
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [amountPaid, setAmountPaid] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const idempotencyRef = useRef(uid())

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return db.products
      .filter((p) => p.status === 'available' && p.stock > 0)
      .filter((p) => !q || `${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(q))
      .slice(0, 30)
  }, [db, query])

  const lines = cart.map((line) => ({
    ...line,
    product: db.products.find((p) => p.id === line.productId)!,
  })).filter((l) => l.product)
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0)
  const discountAmount = discountMode === 'percent'
    ? Math.round(subtotal * (Number(discountValue) || 0) / 100)
    : Math.round(Number(discountValue) || 0)
  const total = Math.max(0, subtotal - discountAmount)
  const paid = Number(amountPaid) || 0
  const change = method === 'cash' ? paid - total : 0
  const maxDiscountPercent = currentUser?.role === 'admin' ? 100 : 10

  const addToCart = (productId: string) => {
    setError('')
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === productId)
      const product = db.products.find((p) => p.id === productId)!
      if (existing) {
        if (existing.quantity >= product.stock) {
          setError(`Stok ${product.sku} hanya ${product.stock}`)
          return prev
        }
        return prev.map((l) => l.productId === productId
          ? { ...l, quantity: l.quantity + 1 } : l)
      }
      return [...prev, { productId, quantity: 1 }]
    })
  }

  const setQty = (productId: string, qty: number) => {
    const product = db.products.find((p) => p.id === productId)!
    if (qty > product.stock) {
      setError(`Jumlah melebihi stok ${product.sku} (tersedia ${product.stock})`)
      qty = product.stock
    }
    setCart((prev) => qty <= 0
      ? prev.filter((l) => l.productId !== productId)
      : prev.map((l) => l.productId === productId ? { ...l, quantity: qty } : l))
  }

  const save = async () => {
    if (!currentUser || saving) return
    setError('')
    if (discountMode === 'percent' && (Number(discountValue) || 0) > maxDiscountPercent) {
      setError(`Diskon maksimal untuk peran Anda adalah ${maxDiscountPercent}%`)
      return
    }
    setSaving(true)
    try {
      const transaction = await createSaleAction({
        items: cart,
        discountAmount,
        paymentMethod: method,
        amountPaid: paid,
        idempotencyKey: idempotencyRef.current,
      })
      navigate(`/transaksi/${transaction.code}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan transaksi')
      setSaving(false)
    }
  }

  return (
    <div>
      <PageTitle title="Kasir" subtitle="Catat penjualan langsung di toko. Stok berkurang otomatis setelah transaksi tersimpan." />
      <ErrorBox message={error} />
      <div className="grid gap-5 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <input className={inputCls} autoFocus placeholder="Cari SKU, nama, atau merek…"
            value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {results.map((p) => (
              <button key={p.id} onClick={() => addToCart(p.id)}
                className="glass glass-shine overflow-hidden text-left transition duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:shadow-glow-aurora">
                <img src={primaryImage(p)} alt={p.name} className="aspect-[4/3] w-full object-cover" />
                <div className="p-3">
                  <p className="text-xs text-gray-400">{p.sku} · Ukuran {p.size}</p>
                  <p className="line-clamp-2 text-sm font-semibold text-gray-900">{p.name}</p>
                  <p className="mt-1 flex items-center justify-between">
                    <span className="font-bold text-brand-700">{rupiah(p.price)}</span>
                    <Badge tone="green">Stok {p.stock}</Badge>
                  </p>
                </div>
              </button>
            ))}
          </div>
          {results.length === 0 && (
            <div className="mt-4"><EmptyState message="Tidak ada produk tersedia yang cocok." /></div>
          )}
        </section>

        <section className={`${cardCls} h-fit lg:col-span-2`}>
          <h2 className="font-display text-lg uppercase text-frost">Keranjang</h2>
          {lines.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">Klik produk di sebelah kiri untuk menambahkannya.</p>
          ) : (
            <ul className="mt-3 divide-y divide-gray-100">
              {lines.map(({ product, quantity }) => (
                <li key={product.id} className="py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{product.name}</p>
                      <p className="text-xs text-gray-400">{product.sku} · {rupiah(product.price)}</p>
                    </div>
                    <p className="text-sm font-semibold">{rupiah(product.price * quantity)}</p>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button className={btnSecondary} onClick={() => setQty(product.id, quantity - 1)}>−</button>
                    <input type="number" min={0} max={product.stock} value={quantity}
                      className="w-16 rounded-xl border border-white/15 bg-white/[0.06] px-2 py-2 text-center text-sm font-bold text-frost backdrop-blur-md focus:border-aurora-teal/60 focus:outline-none"
                      onChange={(e) => setQty(product.id, Number(e.target.value))} />
                    <button className={btnSecondary} onClick={() => setQty(product.id, quantity + 1)}>+</button>
                    <span className="text-xs text-gray-400">stok {product.stock}</span>
                    <button className="ml-auto text-sm text-red-600 hover:underline"
                      onClick={() => setQty(product.id, 0)}>Hapus</button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span><strong>{rupiah(subtotal)}</strong>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls}>Diskon</label>
                <div className="flex">
                  <input type="number" min={0} className={inputCls} value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)} />
                  <select className="ml-2 min-h-[40px] rounded-xl border border-white/15 bg-white/[0.06] px-2 text-sm font-bold text-frost backdrop-blur-md focus:border-aurora-teal/60 focus:outline-none"
                    value={discountMode}
                    onChange={(e) => setDiscountMode(e.target.value as 'percent' | 'amount')}>
                    <option value="percent">%</option>
                    <option value="amount">Rp</option>
                  </select>
                </div>
                <p className="mt-1 text-xs text-gray-400">
                  Maks {maxDiscountPercent}% untuk {currentUser?.role === 'admin' ? 'administrator' : 'kasir'}
                  {discountAmount > 0 ? ` · potongan ${rupiah(discountAmount)}` : ''}
                </p>
              </div>
              <div>
                <label className={labelCls}>Metode pembayaran</label>
                <select className={inputCls} value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                  <option value="cash">Tunai</option>
                  <option value="qris">QRIS</option>
                  <option value="transfer">Transfer</option>
                </select>
              </div>
            </div>
            {method === 'cash' && (
              <div>
                <label className={labelCls}>Uang diterima (Rp)</label>
                <input type="number" min={0} className={inputCls} value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)} placeholder={String(total)} />
              </div>
            )}
            <div className="flex items-end justify-between">
              <span className="text-sm text-gray-500">Total bayar</span>
              <span className="aurora-text font-grotesk text-4xl font-bold tabular-nums">{rupiah(total)}</span>
            </div>
            {method === 'cash' && cart.length > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Kembalian</span>
                <strong className={change < 0 ? 'text-red-600' : 'text-brand-700'}>
                  {change < 0 ? `Kurang ${rupiah(-change)}` : rupiah(change)}
                </strong>
              </div>
            )}
            <button className={`${btnPrimary} w-full py-3 text-base`} disabled={cart.length === 0 || saving}
              onClick={() => void save()}>
              {saving ? 'Menyimpan…' : 'Simpan Transaksi'}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export function TransactionsPage() {
  const { db, currentUser } = useStore()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [method, setMethod] = useState('')
  const [date, setDate] = useState('')

  const visible = db.transactions.filter((t) => {
    if (currentUser?.role === 'cashier' && t.cashierId !== currentUser.id) return false
    if (query && !t.code.toLowerCase().includes(query.toLowerCase())) return false
    if (status && t.status !== status) return false
    if (method && t.paymentMethod !== method) return false
    if (date && !t.createdAt.startsWith(date)) return false
    return true
  })

  return (
    <div>
      <PageTitle title="Riwayat Transaksi"
        subtitle={currentUser?.role === 'cashier'
          ? 'Transaksi yang Anda buat sendiri.'
          : 'Seluruh transaksi toko.'} />
      <div className={`${cardCls} mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4`}>
        <input className={inputCls} placeholder="Cari kode transaksi…" value={query}
          onChange={(e) => setQuery(e.target.value)} />
        <input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
        <select className={inputCls} value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="">Semua metode</option>
          <option value="cash">Tunai</option><option value="qris">QRIS</option>
          <option value="transfer">Transfer</option>
        </select>
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Semua status</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </div>
      {visible.length === 0 ? <EmptyState message="Tidak ada transaksi yang cocok." /> : (
        <div className="glass overflow-x-auto !p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-white/[0.05] text-left">
              <tr><th className="px-4 py-3">Kode</th><th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Kasir</th><th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Metode</th><th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visible.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3">
                    <Link to={`/transaksi/${t.code}`} className="font-medium text-brand-700 hover:underline">
                      {t.code}</Link>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{tanggalWaktu(t.createdAt)}</td>
                  <td className="px-4 py-3">{t.cashierName}</td>
                  <td className="px-4 py-3">{t.items.reduce((s, i) => s + i.quantity, 0)}</td>
                  <td className="px-4 py-3">{PAYMENT_LABEL[t.paymentMethod]}</td>
                  <td className="px-4 py-3 font-semibold">{rupiah(t.total)}</td>
                  <td className="px-4 py-3">
                    {t.status === 'cancelled'
                      ? <Badge tone="red">Dibatalkan</Badge>
                      : <Badge tone="green">Selesai</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function Receipt({ transaction, storeName }: { transaction: Transaction; storeName: string }) {
  const t = transaction
  return (
    <div id="struk" className="mx-auto max-w-sm rounded-md bg-white p-5 font-mono text-sm text-[#16130E] shadow-glass">
      <div className="text-center">
        <p className="text-base font-bold">{storeName}</p>
        <p className="text-xs text-gray-500">{t.code}</p>
        <p className="text-xs text-gray-500">{tanggalWaktu(t.createdAt)}</p>
        <p className="text-xs text-gray-500">Kasir: {t.cashierName}</p>
        {t.status === 'cancelled' && (
          <p className="mt-2 font-bold text-red-600">*** DIBATALKAN ***</p>
        )}
      </div>
      <div className="my-3 border-t border-dashed border-gray-300" />
      {t.items.map((i) => (
        <div key={i.productSku} className="mb-2">
          <p>{i.productName}</p>
          <div className="flex justify-between text-gray-600">
            <span>{i.quantity} × {rupiah(i.unitPrice)}</span>
            <span>{rupiah(i.lineTotal)}</span>
          </div>
        </div>
      ))}
      <div className="my-3 border-t border-dashed border-gray-300" />
      <div className="space-y-1">
        <div className="flex justify-between"><span>Subtotal</span><span>{rupiah(t.subtotal)}</span></div>
        {t.discountAmount > 0 && (
          <div className="flex justify-between"><span>Diskon</span><span>-{rupiah(t.discountAmount)}</span></div>
        )}
        <div className="flex justify-between font-bold"><span>Total</span><span>{rupiah(t.total)}</span></div>
        <div className="flex justify-between">
          <span>{PAYMENT_LABEL[t.paymentMethod]}</span><span>{rupiah(t.amountPaid)}</span>
        </div>
        {t.paymentMethod === 'cash' && (
          <div className="flex justify-between"><span>Kembalian</span><span>{rupiah(t.changeAmount)}</span></div>
        )}
      </div>
      <div className="my-3 border-t border-dashed border-gray-300" />
      <p className="text-center text-xs text-gray-500">
        Terima kasih sudah berbelanja!<br />Barang thrift unik, mohon periksa kembali sebelum pulang.
      </p>
    </div>
  )
}

export function TransactionDetailPage() {
  const { code } = useParams()
  const { db, currentUser, cancelSaleAction } = useStore()
  const [reason, setReason] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const t = db.transactions.find((x) => x.code === code)

  if (!t || (currentUser?.role === 'cashier' && t.cashierId !== currentUser.id)) {
    return (
      <div>
        <PageTitle title="Transaksi tidak ditemukan" />
        <EmptyState message="Transaksi ini tidak ada atau bukan milik Anda." />
        <Link to="/transaksi" className={`${btnPrimary} mt-4`}>Kembali ke riwayat</Link>
      </div>
    )
  }

  const doCancel = async () => {
    if (!currentUser) return
    setError(''); setSuccess('')
    try {
      await cancelSaleAction(t.id, reason)
      setConfirmCancel(false)
      setSuccess('Transaksi dibatalkan, stok dikembalikan, dan tercatat di mutasi serta log audit.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membatalkan transaksi')
      setConfirmCancel(false)
    }
  }

  return (
    <div>
      <div className="no-print">
        <PageTitle title={`Transaksi ${t.code}`}
          subtitle={`${tanggalWaktu(t.createdAt)} · Kasir ${t.cashierName}`}
          action={
            <div className="flex gap-2">
              <Link to="/transaksi" className={btnSecondary}>Riwayat</Link>
              <Link to="/kasir" className={btnSecondary}>Transaksi Baru</Link>
              <button className={btnPrimary} onClick={() => window.print()}>Cetak Struk</button>
            </div>
          } />
        <ErrorBox message={error} />
        <SuccessBox message={success} />
        {t.status === 'cancelled' && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-100 px-4 py-3 text-sm font-semibold text-red-900 backdrop-blur-md">
            Dibatalkan oleh {t.cancelledByName} pada {t.cancelledAt ? tanggalWaktu(t.cancelledAt) : '-'}.
            Alasan: {t.cancelReason}
          </div>
        )}
      </div>

      <Receipt transaction={t} storeName={db.settings.name} />

      {currentUser?.role === 'admin' && t.status === 'completed' && (
        <div className={`${cardCls} no-print mx-auto mt-6 max-w-sm border-red-200`}>
          <h2 className="font-semibold text-gray-900">Batalkan Transaksi</h2>
          <p className="mt-1 text-sm text-gray-500">
            Hanya administrator, wajib beralasan, maksimal 7 hari setelah transaksi.
            Stok item akan dikembalikan.
          </p>
          <label className={`${labelCls} mt-3`}>Alasan pembatalan</label>
          <input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)}
            placeholder="mis. pelanggan menukar ukuran" />
          <button className={`${btnDanger} mt-3 w-full`} disabled={!reason.trim()}
            onClick={() => setConfirmCancel(true)}>
            Batalkan Transaksi
          </button>
        </div>
      )}
      <ConfirmDialog open={confirmCancel} title="Batalkan transaksi ini?"
        message={`Transaksi ${t.code} senilai ${rupiah(t.total)} akan dibatalkan dan stok dikembalikan. Tindakan ini tercatat di log audit.`}
        confirmLabel="Ya, Batalkan" onCancel={() => setConfirmCancel(false)} onConfirm={() => void doCancel()} />
    </div>
  )
}
