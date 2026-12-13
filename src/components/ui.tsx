import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { CONDITION_LABEL } from '../types'
import { rupiah } from '../lib/format'

export const inputCls =
  'w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm font-medium text-frost shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-md transition placeholder:font-normal placeholder:text-gray-400 focus:border-aurora-teal/60 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-aurora-teal/30'
export const labelCls =
  'mb-1.5 block text-[11px] font-extrabold uppercase tracking-label text-gray-600'
export const btnPrimary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/25 bg-[#FF8A3D] bg-gradient-to-r from-burnt via-[#FF8A3D] to-mustard px-6 py-2.5 text-sm font-extrabold uppercase tracking-wide text-[#200D04] shadow-glow-orange transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0'
export const btnSecondary =
  'glass-soft inline-flex min-h-[44px] items-center justify-center gap-2 !rounded-full px-6 py-2.5 text-sm font-extrabold uppercase tracking-wide text-frost transition hover:-translate-y-0.5 hover:bg-white/10 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0'
export const btnDanger =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/20 bg-red-700 px-6 py-2.5 text-sm font-extrabold uppercase tracking-wide text-white shadow-glass-sm transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60'
export const cardCls = 'glass p-5'

export function PageTitle({ title, subtitle, action }: {
  title: string; subtitle?: string; action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
      <div>
        <h1 className="font-display text-3xl uppercase leading-none tracking-tight text-frost sm:text-4xl">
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
        <p className="aurora-text text-[11px] font-extrabold uppercase tracking-label">{kicker}</p>
        <h2 className="mt-1 font-display text-2xl uppercase leading-none text-frost sm:text-3xl">{title}</h2>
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
      className={`marquee overflow-hidden border-y py-2.5 backdrop-blur-md ${dark ? 'border-white/10 bg-black/40 text-frost' : 'border-aurora-teal/25 bg-white/[0.04] text-frost'}`}
    >
      <div className="marquee-track">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {row.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center whitespace-nowrap font-display text-sm uppercase tracking-wide">
                <span className="px-4">{item}</span>
                <span className={dark ? 'text-burnt-light' : 'text-aurora-teal'}>✦</span>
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
    <div className="stitch-border glass-soft px-4 py-14 text-center">
      <p className="font-display text-lg uppercase text-frost">Rak kosong</p>
      <p className="mx-auto mt-2 max-w-md text-sm font-medium text-gray-600">{message}</p>
    </div>
  )
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null
  return (
    <div role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-100 px-4 py-3 text-sm font-semibold text-red-900 backdrop-blur-md">
      {message}
    </div>
  )
}

export function SuccessBox({ message }: { message: string }) {
  if (!message) return null
  return (
    <div className="mb-4 rounded-2xl border border-brand-200 bg-brand-100 px-4 py-3 text-sm font-semibold text-brand-900 backdrop-blur-md">
      {message}
    </div>
  )
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={cardCls}>
      <p className="text-[11px] font-extrabold uppercase tracking-label text-gray-500">{label}</p>
      <p className="mt-1.5 font-grotesk text-3xl font-bold tabular-nums text-frost">{value}</p>
      {hint && <p className="mt-1 text-xs font-medium text-gray-500">{hint}</p>}
    </div>
  )
}

export function Badge({ children, tone = 'gray' }: {
  children: ReactNode; tone?: 'gray' | 'green' | 'amber' | 'red' | 'blue'
}) {
  const tones = {
    gray: 'bg-white/[0.07] text-frost',
    green: 'bg-moss-dark text-white',
    amber: 'bg-mustard text-[#1A1405]',
    red: 'bg-burnt text-[#200D04]',
    blue: 'bg-aurora-blue/15 text-[#BAE6FD]',
  }
  return (
    <span className={`inline-flex items-center rounded-full border border-white/20 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${tones[tone]}`}>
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
      className="glass glass-shine group block overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:shadow-glow-aurora"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-panel">
        <img
          src={primaryImage(product)}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${sold ? 'grayscale' : ''}`}
        />
        <span className="absolute left-2.5 top-2.5 -rotate-3 rounded-md bg-mustard px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-label text-[#1A1405] shadow-glass-sm">
          {product.stock <= 1 && !sold ? '1 of 1' : 'Preloved'}
        </span>
        <span className="glass-soft absolute right-2.5 top-2.5 !rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-frost">
          {product.size}
        </span>
        {sold && (
          <span className="stamp absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/55 text-lg text-burnt-light backdrop-blur-sm">
            Terjual
          </span>
        )}
        <span className="glass-soft absolute bottom-2.5 left-2.5 translate-y-1 !rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-label text-frost opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
          Lihat detail →
        </span>
      </div>
      <div className="p-4">
        <p className="text-[10px] font-extrabold uppercase tracking-label text-gray-500">
          {categoryName} · {product.sku}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-extrabold leading-snug text-frost">
          {product.name}
        </h3>
        <p className="mt-0.5 text-xs font-semibold text-gray-600">
          {product.brand ? `${product.brand} · ` : ''}{CONDITION_LABEL[product.condition]}
        </p>
        <div className="mt-3 flex items-end justify-between gap-2">
          <span className="price-tag price-tag-aurora inline-block py-1 pr-3 font-grotesk text-lg font-bold tabular-nums shadow-glow-aurora">
            {rupiah(product.price)}
          </span>
          {!sold && product.stock > 1 && (
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-moss-light">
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="glass-strong w-full max-w-sm p-6">
        <h2 className="font-display text-lg uppercase text-frost">{title}</h2>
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
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-md">
      <div className="glass-strong my-6 w-full max-w-2xl p-6">
        <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
          <h2 className="font-display text-lg uppercase text-frost">{title}</h2>
          <button onClick={onClose} aria-label="Tutup"
            className="glass-soft flex h-10 w-10 items-center justify-center !rounded-full font-extrabold text-frost transition hover:bg-burnt hover:text-[#200D04]">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
