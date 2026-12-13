import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { CONDITION_LABEL } from '../types'
import { rupiah } from '../lib/format'

export const inputCls =
  'w-full border-2 border-ink bg-cream px-3 py-2.5 text-sm font-medium text-ink placeholder:font-normal placeholder:text-gray-400 focus:bg-white focus:outline-none focus:shadow-hard-xs'
export const labelCls =
  'mb-1.5 block text-[11px] font-extrabold uppercase tracking-label text-gray-600'
export const btnPrimary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-ink bg-burnt px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-cream shadow-hard-sm transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard active:translate-x-0 active:translate-y-0 active:shadow-hard-xs disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-x-0 disabled:hover:translate-y-0'
export const btnSecondary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-ink bg-cream px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-ink shadow-hard-sm transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-mustard hover:shadow-hard active:translate-x-0 active:translate-y-0 active:shadow-hard-xs disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-x-0 disabled:hover:translate-y-0'
export const btnDanger =
  'inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-ink bg-red-700 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-white shadow-hard-sm transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard active:translate-x-0 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50'
export const cardCls = 'border-2 border-ink bg-cream p-4 shadow-hard-sm'

export function PageTitle({ title, subtitle, action }: {
  title: string; subtitle?: string; action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b-[3px] border-ink pb-4">
      <div>
        <h1 className="font-display text-3xl uppercase leading-none tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-sm font-medium text-gray-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function SectionHead({ kicker, title, action }: {
  kicker: string; title: string; action?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-label text-burnt">{kicker}</p>
        <h2 className="mt-1 font-display text-2xl uppercase leading-none text-ink sm:text-3xl">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function Marquee({ items, dark = false }: { items: string[]; dark?: boolean }) {
  const row = [...items, ...items, ...items, ...items]
  return (
    <div
      aria-hidden="true"
      className={`marquee overflow-hidden border-y-2 border-ink py-2 ${dark ? 'bg-ink text-paper' : 'bg-mustard text-ink'}`}
    >
      <div className="marquee-track">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {row.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center whitespace-nowrap font-display text-sm uppercase tracking-wide">
                <span className="px-4">{item}</span>
                <span className={dark ? 'text-burnt-light' : 'text-burnt'}>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="stitch-border bg-cream px-4 py-14 text-center">
      <p className="font-display text-lg uppercase text-ink">Rak kosong</p>
      <p className="mx-auto mt-2 max-w-md text-sm font-medium text-gray-600">{message}</p>
    </div>
  )
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null
  return (
    <div role="alert" className="mb-4 border-2 border-ink bg-red-100 px-4 py-3 text-sm font-semibold text-red-900 shadow-hard-xs">
      {message}
    </div>
  )
}

export function SuccessBox({ message }: { message: string }) {
  if (!message) return null
  return (
    <div className="mb-4 border-2 border-ink bg-brand-100 px-4 py-3 text-sm font-semibold text-brand-900 shadow-hard-xs">
      {message}
    </div>
  )
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={cardCls}>
      <p className="text-[11px] font-extrabold uppercase tracking-label text-gray-500">{label}</p>
      <p className="mt-1.5 font-grotesk text-3xl font-bold tabular-nums text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs font-medium text-gray-500">{hint}</p>}
    </div>
  )
}

export function Badge({ children, tone = 'gray' }: {
  children: ReactNode; tone?: 'gray' | 'green' | 'amber' | 'red' | 'blue'
}) {
  const tones = {
    gray: 'bg-paper text-ink',
    green: 'bg-moss text-cream',
    amber: 'bg-mustard text-ink',
    red: 'bg-burnt text-cream',
    blue: 'bg-ink text-paper',
  }
  return (
    <span className={`inline-flex items-center border-[1.5px] border-ink px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function primaryImage(p: Product): string {
  return p.images.find((i) => i.isPrimary)?.url ?? p.images[0]?.url ?? ''
}

export function ProductCard({ product, categoryName }: { product: Product; categoryName: string }) {
  const sold = product.status === 'sold' || product.stock <= 0
  return (
    <Link
      to={`/produk/${product.sku}`}
      className="group block border-2 border-ink bg-cream shadow-hard-sm transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard"
    >
      <div className="relative aspect-[4/5] overflow-hidden border-b-2 border-ink bg-gray-100">
        <img
          src={primaryImage(product)}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${sold ? 'grayscale' : ''}`}
        />
        <span className="absolute left-2 top-2 -rotate-3 border-[1.5px] border-ink bg-mustard px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-label text-ink">
          {product.stock <= 1 && !sold ? '1 of 1' : 'Preloved'}
        </span>
        <span className="absolute right-2 top-2 border-[1.5px] border-ink bg-cream px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-ink">
          {product.size}
        </span>
        {sold && (
          <span className="stamp absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-cream/90 text-lg text-burnt">
            Terjual
          </span>
        )}
        <span className="absolute bottom-2 left-2 translate-y-1 bg-ink px-2 py-1 text-[10px] font-extrabold uppercase tracking-label text-paper opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
          Lihat detail →
        </span>
      </div>
      <div className="p-3">
        <p className="text-[10px] font-extrabold uppercase tracking-label text-gray-500">
          {categoryName} · {product.sku}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-extrabold leading-snug text-ink">
          {product.name}
        </h3>
        <p className="mt-0.5 text-xs font-semibold text-gray-600">
          {product.brand ? `${product.brand} · ` : ''}{CONDITION_LABEL[product.condition]}
        </p>
        <div className="mt-3 flex items-end justify-between gap-2">
          <span className="price-tag inline-block bg-ink py-1 pr-3 font-grotesk text-lg font-bold tabular-nums text-paper">
            {rupiah(product.price)}
          </span>
          {!sold && product.stock > 1 && (
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-moss">
              Sisa {product.stock}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel }: {
  open: boolean; title: string; message: string; confirmLabel: string
  onConfirm: () => void; onCancel: () => void
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4">
      <div className="w-full max-w-sm border-2 border-ink bg-cream p-5 shadow-hard">
        <h2 className="font-display text-lg uppercase text-ink">{title}</h2>
        <p className="mt-2 text-sm font-medium text-gray-700">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className={btnSecondary} onClick={onCancel}>Batal</button>
          <button className={btnDanger} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

export function Modal({ open, title, onClose, children }: {
  open: boolean; title: string; onClose: () => void; children: ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/70 p-4">
      <div className="my-6 w-full max-w-2xl border-2 border-ink bg-cream p-5 shadow-hard">
        <div className="mb-4 flex items-center justify-between border-b-2 border-ink pb-3">
          <h2 className="font-display text-lg uppercase text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Tutup"
            className="flex h-9 w-9 items-center justify-center border-2 border-ink bg-paper font-extrabold text-ink hover:bg-burnt hover:text-cream">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
