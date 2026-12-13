import { useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { PAYMENT_LABEL } from '../types'
import { buildReport, inventorySummary } from '../lib/core'
import { jakartaDateKey, rupiah } from '../lib/format'
import {
  EmptyState, PageTitle, StatCard, btnPrimary, cardCls, inputCls, labelCls,
} from '../components/ui'

type Period = 'today' | 'week' | 'month' | 'custom'

function periodRange(period: Period, from: string, to: string): { start: Date; end: Date } {
  const now = new Date()
  const end = new Date(now); end.setHours(23, 59, 59, 999)
  const start = new Date(now); start.setHours(0, 0, 0, 0)
  if (period === 'week') start.setDate(start.getDate() - 6)
  if (period === 'month') start.setDate(1)
  if (period === 'custom') {
    return {
      start: from ? new Date(`${from}T00:00:00`) : start,
      end: to ? new Date(`${to}T23:59:59`) : end,
    }
  }
  return { start, end }
}

export function ReportsPage() {
  const { db } = useStore()
  const [period, setPeriod] = useState<Period>('month')
  const [from, setFrom] = useState(jakartaDateKey(new Date()))
  const [to, setTo] = useState(jakartaDateKey(new Date()))

  const { start, end } = periodRange(period, from, to)
  const report = useMemo(
    () => buildReport(db, start, end),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db, period, from, to],
  )
  const inv = inventorySummary(db)
  const maxDaily = Math.max(1, ...report.daily.map((d) => d.total))

  const exportCsv = () => {
    const rows: string[][] = [
      ['Laporan ThriftLoop', db.settings.name],
      ['Periode', `${jakartaDateKey(start)} s.d. ${jakartaDateKey(end)}`],
      [],
      ['Omzet', String(report.omzet)],
      ['Jumlah transaksi', String(report.transactionCount)],
      ['Item terjual', String(report.itemCount)],
      ['Rata-rata transaksi', String(report.average)],
      ['Laba kotor', String(report.grossProfit)],
      ['Item tanpa harga modal', String(report.itemsWithoutCost)],
      [],
      ['Metode pembayaran', 'Transaksi', 'Total'],
      ...report.byPayment.map((p) => [PAYMENT_LABEL[p.method], String(p.count), String(p.total)]),
      [],
      ['Kategori', 'Item', 'Total'],
      ...report.byCategory.map((c) => [c.name, String(c.qty), String(c.total)]),
      [],
      ['Produk terlaris', 'SKU', 'Item', 'Total'],
      ...report.bestSellers.map((s) => [s.name, s.sku, String(s.qty), String(s.total)]),
      [],
      ['Tanggal', 'Omzet'],
      ...report.daily.map((d) => [d.date, String(d.total)]),
    ]
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `laporan-thriftloop-${jakartaDateKey(start)}-${jakartaDateKey(end)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <PageTitle title="Laporan" subtitle="Penjualan dan persediaan. Transaksi dibatalkan tidak dihitung."
        action={<button className={btnPrimary} onClick={exportCsv}>Ekspor CSV</button>} />

      <div className={`${cardCls} mb-5 flex flex-wrap items-end gap-3`}>
        <div>
          <label className={labelCls}>Periode</label>
          <select className={inputCls} value={period}
            onChange={(e) => setPeriod(e.target.value as Period)}>
            <option value="today">Hari ini</option>
            <option value="week">7 hari terakhir</option>
            <option value="month">Bulan ini</option>
            <option value="custom">Rentang tanggal</option>
          </select>
        </div>
        {period === 'custom' && (
          <>
            <div><label className={labelCls}>Dari</label>
              <input type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} /></div>
            <div><label className={labelCls}>Sampai</label>
              <input type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} /></div>
          </>
        )}
        <p className="text-sm text-gray-500">
          {jakartaDateKey(start)} s.d. {jakartaDateKey(end)} (WIB)
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Omzet" value={rupiah(report.omzet)} />
        <StatCard label="Transaksi" value={String(report.transactionCount)} />
        <StatCard label="Item terjual" value={String(report.itemCount)} />
        <StatCard label="Rata-rata transaksi" value={rupiah(report.average)} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <StatCard label="Laba kotor (khusus admin)" value={rupiah(report.grossProfit)}
          hint={report.itemsWithoutCost > 0
            ? `${report.itemsWithoutCost} item tanpa harga modal tidak dihitung dalam laba`
            : 'Semua item terjual memiliki harga modal'} />
        <StatCard label="Nilai stok tersedia" value={rupiah(inv.stockValue)}
          hint={`${inv.availableStock} item · ${inv.soldCount} terjual · ${inv.archivedCount} diarsipkan · ${inv.draftCount} draft`} />
      </div>

      {report.transactionCount === 0 ? (
        <div className="mt-6"><EmptyState message="Tidak ada transaksi selesai pada periode ini." /></div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className={cardCls}>
            <h2 className="mb-3 font-semibold text-gray-900">Tren Omzet Harian</h2>
            <div className="space-y-2">
              {report.daily.map((d) => (
                <div key={d.date} className="flex items-center gap-3 text-sm">
                  <span className="w-24 shrink-0 text-gray-500">{d.date}</span>
                  <div className="h-4 flex-1 overflow-hidden rounded-full border border-white/10 bg-white/[0.05]">
                    <div className="aurora-bar h-full"
                      style={{ width: `${Math.round(d.total / maxDaily * 100)}%` }} />
                  </div>
                  <span className="w-28 shrink-0 text-right font-medium">{rupiah(d.total)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className={cardCls}>
            <h2 className="mb-3 font-semibold text-gray-900">Per Metode Pembayaran</h2>
            <ul className="divide-y divide-gray-100 text-sm">
              {report.byPayment.map((p) => (
                <li key={p.method} className="flex justify-between py-2">
                  <span>{PAYMENT_LABEL[p.method]} <span className="text-gray-400">({p.count} transaksi)</span></span>
                  <strong>{rupiah(p.total)}</strong>
                </li>
              ))}
            </ul>
            <h2 className="mb-3 mt-6 font-semibold text-gray-900">Per Kategori</h2>
            <ul className="divide-y divide-gray-100 text-sm">
              {report.byCategory.map((c) => (
                <li key={c.name} className="flex justify-between py-2">
                  <span>{c.name} <span className="text-gray-400">({c.qty} item)</span></span>
                  <strong>{rupiah(c.total)}</strong>
                </li>
              ))}
            </ul>
          </div>
          <div className={`${cardCls} lg:col-span-2`}>
            <h2 className="mb-3 font-semibold text-gray-900">Produk Terlaris</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead className="text-left text-gray-500">
                  <tr><th className="py-2">Produk</th><th className="py-2">SKU</th>
                    <th className="py-2">Terjual</th><th className="py-2">Total</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {report.bestSellers.map((s) => (
                    <tr key={s.sku}>
                      <td className="py-2 font-medium">{s.name}</td>
                      <td className="py-2">{s.sku}</td>
                      <td className="py-2">{s.qty}</td>
                      <td className="py-2">{rupiah(s.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
