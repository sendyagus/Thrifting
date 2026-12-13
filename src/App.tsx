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
    return <p className="py-16 text-center text-sm text-gray-500">Memuat sesi…</p>
  }
  if (!currentUser) return <Navigate to="/login" replace />
  if (roles && !roles.includes(currentUser.role)) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/kasir'} replace />
  }
  return <>{children}</>
}

const navCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive
    ? 'bg-brand-600 text-white'
    : 'text-gray-600 hover:bg-gray-100'}`

function Layout({ children }: { children: ReactNode }) {
  const { db, currentUser, logout, mode, loading, loadError, refresh } = useStore()
  const navigate = useNavigate()

  const doLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 font-sans text-gray-900">
      <header className="no-print sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <Link to="/" className="mr-2 flex items-center gap-2">
            {db.settings.logoUrl
              ? <img src={db.settings.logoUrl} alt="Logo" className="h-9 w-9 rounded-xl object-cover" />
              : <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg text-white">♻️</span>}
            <span className="leading-tight">
              <span className="block font-extrabold">ThriftLoop</span>
              <span className="block text-xs text-gray-400">{db.settings.name}</span>
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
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
                <span className="hidden text-sm text-gray-500 sm:block">
                  {currentUser.name} · {currentUser.role === 'admin' ? 'Administrator' : 'Kasir'}
                </span>
                <button onClick={doLogout}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-gray-50">
                  Keluar
                </button>
              </>
            ) : (
              <Link to="/login"
                className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700">
                Login Staf
              </Link>
            )}
          </div>
        </div>
        {mode === 'demo' ? (
          <div className="bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-800">
            <strong>Mode Demo</strong> — data contoh tersimpan di peramban ini.
            Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env.local untuk memakai Supabase.
          </div>
        ) : (
          <div className="bg-brand-50 px-4 py-1.5 text-center text-xs text-brand-800">
            <strong>Terhubung Supabase</strong> — data tersimpan di database Supabase.
          </div>
        )}
        {loadError && (
          <div role="alert" className="bg-red-50 px-4 py-2 text-center text-xs text-red-700">
            {loadError}{' '}
            <button className="font-semibold underline" onClick={() => void refresh().catch(() => undefined)}>
              Coba lagi
            </button>
          </div>
        )}
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {loading
          ? <p className="py-16 text-center text-sm text-gray-500">Memuat data…</p>
          : children}
      </main>
      <footer className="no-print border-t border-gray-200 bg-white px-4 py-5 text-center text-xs text-gray-400">
        ThriftLoop — Website Katalog dan Manajemen Toko Thrift · Team Excellence, IF 24 CDx,
        Universitas Teknokrat Indonesia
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
