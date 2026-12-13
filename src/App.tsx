import type { ReactNode } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { StoreProvider, useStore } from './store/store'
import type { Role } from './types'
import { AboutPage, CatalogPage, HomePage, LoginPage, ProductDetailPage } from './pages/Public'
import {
  AuditPage, CategoriesPage, DashboardPage, ProductsPage, SettingsPage,
  StockPage, UsersPage,
} from './pages/Admin'
import { PosPage, TransactionDetailPage, TransactionsPage } from './pages/Pos'
import { ReportsPage } from './pages/Reports'

function RequireAuth({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { currentUser, loading } = useStore()
  if (loading) {
    return <p className="py-16 text-center text-sm font-bold uppercase tracking-label text-gray-500">Memuat sesi…</p>
  }
  if (!currentUser) return <Navigate to="/login" replace />
  if (roles && !roles.includes(currentUser.role)) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/kasir'} replace />
  }
  return <>{children}</>
}

const navCls = ({ isActive }: { isActive: boolean }) =>
  `px-2.5 py-1.5 text-[12px] font-extrabold uppercase tracking-wide transition ${isActive
    ? 'bg-ink text-paper'
    : 'text-ink hover:bg-mustard'}`

function Layout({ children }: { children: ReactNode }) {
  const { db, currentUser, logout, mode, loading, loadError, refresh } = useStore()
  const navigate = useNavigate()

  const doLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="paper-grain flex min-h-screen flex-col font-sans text-ink">
      <header className="no-print sticky top-0 z-40 border-b-[3px] border-ink bg-paper">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
          <Link to="/" className="mr-1 flex items-center gap-2.5" aria-label="ThriftLoop, ke beranda">
            {db.settings.logoUrl
              ? <img src={db.settings.logoUrl} alt="Logo" className="h-10 w-10 border-2 border-ink object-cover" />
              : (
                <span className="flex h-10 w-10 -rotate-3 items-center justify-center border-2 border-ink bg-burnt font-display text-sm text-cream shadow-hard-xs">
                  TL
                </span>
              )}
            <span className="leading-none">
              <span className="block font-display text-lg uppercase tracking-tight">
                Thrift<span className="text-burnt">Loop</span>
              </span>
              <span className="mt-1 block max-w-[180px] truncate text-[10px] font-extrabold uppercase tracking-label text-gray-500">
                {db.settings.name}
              </span>
            </span>
          </Link>
          <nav className="order-3 flex w-full flex-wrap items-center gap-0.5 lg:order-none lg:w-auto" aria-label="Navigasi utama">
            <NavLink to="/" end className={navCls}>Beranda</NavLink>
            <NavLink to="/katalog" className={navCls}>Katalog</NavLink>
            <NavLink to="/tentang" className={navCls}>Info Toko</NavLink>
            {currentUser && <NavLink to="/kasir" className={navCls}>Kasir</NavLink>}
            {currentUser && <NavLink to="/transaksi" className={navCls}>Transaksi</NavLink>}
            {currentUser?.role === 'admin' && (
              <>
                <NavLink to="/admin" end className={navCls}>Dashboard</NavLink>
                <NavLink to="/admin/produk" className={navCls}>Produk</NavLink>
                <NavLink to="/admin/kategori" className={navCls}>Kategori</NavLink>
                <NavLink to="/admin/stok" className={navCls}>Stok</NavLink>
                <NavLink to="/admin/laporan" className={navCls}>Laporan</NavLink>
                <NavLink to="/admin/pengguna" className={navCls}>Pengguna</NavLink>
                <NavLink to="/admin/pengaturan" className={navCls}>Pengaturan</NavLink>
                <NavLink to="/admin/audit" className={navCls}>Audit</NavLink>
              </>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {currentUser ? (
              <>
                <span className="hidden text-right leading-tight md:block">
                  <span className="block text-sm font-extrabold">{currentUser.name}</span>
                  <span className="block text-[10px] font-extrabold uppercase tracking-label text-gray-500">
                    {currentUser.role === 'admin' ? 'Administrator' : 'Kasir'}
                  </span>
                </span>
                <button onClick={doLogout}
                  className="border-2 border-ink bg-cream px-3 py-1.5 text-[12px] font-extrabold uppercase tracking-wide shadow-hard-xs transition hover:bg-ink hover:text-paper">
                  Keluar
                </button>
              </>
            ) : (
              <Link to="/login"
                className="border-2 border-ink bg-ink px-3.5 py-1.5 text-[12px] font-extrabold uppercase tracking-wide text-paper shadow-hard-xs transition hover:bg-burnt">
                Login Staf
              </Link>
            )}
          </div>
        </div>
        {mode === 'demo' ? (
          <div className="border-t-2 border-ink bg-mustard px-4 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-ink">
            <strong>Mode Demo</strong> — data contoh tersimpan di peramban ini.
            Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env.local untuk memakai Supabase.
          </div>
        ) : (
          <div className="border-t-2 border-ink bg-moss px-4 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-cream">
            <strong>Terhubung Supabase</strong> — data tersimpan di database Supabase.
          </div>
        )}
        {loadError && (
          <div role="alert" className="border-t-2 border-ink bg-red-700 px-4 py-2 text-center text-xs font-bold text-white">
            {loadError}{' '}
            <button className="underline" onClick={() => void refresh().catch(() => undefined)}>
              Coba lagi
            </button>
          </div>
        )}
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {loading
          ? <p className="py-16 text-center text-sm font-bold uppercase tracking-label text-gray-500">Memuat data…</p>
          : children}
      </main>
      <footer className="no-print ink-grain mt-10 border-t-[3px] border-ink text-paper">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6">
          <p className="font-display text-[13vw] uppercase leading-[0.85] tracking-tight sm:text-7xl lg:text-8xl">
            Thrift<span className="text-burnt-light">Loop</span>
          </p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t-2 border-dashed border-paper/40 pt-5">
            <p className="max-w-md text-sm font-medium text-paper/80">
              Satu potong, satu pemilik. Preloved pilihan yang sudah dicek kondisinya,
              siap dipakai lagi — bukan dibuang.
            </p>
            <nav className="flex gap-4 text-[12px] font-extrabold uppercase tracking-wide" aria-label="Navigasi kaki">
              <Link to="/katalog" className="hover:text-mustard">Katalog</Link>
              <Link to="/tentang" className="hover:text-mustard">Info Toko</Link>
              <Link to="/login" className="hover:text-mustard">Login Staf</Link>
            </nav>
          </div>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-label text-paper/50">
            Website Katalog dan Manajemen Toko Thrift · Team Excellence, IF 24 CDx,
            Universitas Teknokrat Indonesia
          </p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/katalog" element={<CatalogPage />} />
          <Route path="/produk/:sku" element={<ProductDetailPage />} />
          <Route path="/tentang" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/kasir" element={<RequireAuth><PosPage /></RequireAuth>} />
          <Route path="/transaksi" element={<RequireAuth><TransactionsPage /></RequireAuth>} />
          <Route path="/transaksi/:code" element={<RequireAuth><TransactionDetailPage /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth roles={['admin']}><DashboardPage /></RequireAuth>} />
          <Route path="/admin/produk" element={<RequireAuth roles={['admin']}><ProductsPage /></RequireAuth>} />
          <Route path="/admin/kategori" element={<RequireAuth roles={['admin']}><CategoriesPage /></RequireAuth>} />
          <Route path="/admin/stok" element={<RequireAuth roles={['admin']}><StockPage /></RequireAuth>} />
          <Route path="/admin/laporan" element={<RequireAuth roles={['admin']}><ReportsPage /></RequireAuth>} />
          <Route path="/admin/pengguna" element={<RequireAuth roles={['admin']}><UsersPage /></RequireAuth>} />
          <Route path="/admin/pengaturan" element={<RequireAuth roles={['admin']}><SettingsPage /></RequireAuth>} />
          <Route path="/admin/audit" element={<RequireAuth roles={['admin']}><AuditPage /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </StoreProvider>
  )
}
