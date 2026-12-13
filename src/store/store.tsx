import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react'
import type {
  Category, Database, Product, Role, StoreSettings, Transaction, User,
} from '../types'
import { buildSeed } from '../data/seed'
import {
  addAudit, adjustStock, cancelSale, createSale, type SaleInput,
} from '../lib/core'
import { slugify, uid } from '../lib/format'
import { isSupabaseConfigured, supabase, supabaseUrl } from '../lib/supabase'
import { friendlySupabaseError } from '../lib/mappers'
import {
  adjustStockSupabase, archiveProductSupabase, cancelSaleSupabase,
  createCategorySupabase, createSaleSupabase, deleteCategorySupabase,
  fetchProfile, insertAudit, loadSupabaseDatabase, moveCategorySupabase,
  saveProductSupabase, saveSettingsSupabase, toggleCategorySupabase,
  updateUserSupabase, type ProductInput,
} from '../lib/supabaseData'

const DB_KEY = 'thriftloop-db-v1'
const SESSION_KEY = 'thriftloop-session-v1'

export type AppMode = 'demo' | 'supabase'
export type { ProductInput }

function loadDemoDb(): Database {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw) as Database
  } catch { /* abaikan, pakai seed */ }
  return buildSeed()
}

const EMPTY_DB: Database = {
  users: [], categories: [], products: [], movements: [], transactions: [],
  settings: {
    name: 'ThriftLoop Store', description: '', address: '',
    openingHours: '', whatsappNumber: '', logoUrl: '',
  },
  auditLogs: [], counters: { sku: 0, trx: 0 },
}

interface Store {
  mode: AppMode
  db: Database
  currentUser: User | null
  /** Memuat data awal / sesi Supabase. */
  loading: boolean
  /** Galat memuat data Supabase (Bahasa Indonesia), kosong bila aman. */
  loadError: string
  refresh: () => Promise<void>
  login: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
  resetDemo: () => void
  audit: (action: string, entityType: string, entityId: string, detail: string) => void
  saveProduct: (input: ProductInput) => Promise<string>
  archiveProduct: (product: Product) => Promise<void>
  createCategory: (name: string) => Promise<void>
  moveCategory: (id: string, dir: -1 | 1) => Promise<void>
  toggleCategory: (category: Category) => Promise<void>
  deleteCategory: (category: Category) => Promise<void>
  adjustStockAction: (
    productId: string, changeQty: number,
    reason: 'restock' | 'damaged' | 'lost' | 'correction', note: string,
  ) => Promise<void>
  /** Mode Supabase: akun auth dibuat di dashboard; di sini hanya demo lokal. */
  createUser: (input: { name: string; email: string; password: string; role: Role }) => Promise<void>
  updateUser: (
    target: User, changes: { role?: Role; isActive?: boolean }, detail: string,
  ) => Promise<void>
  saveSettings: (settings: StoreSettings) => Promise<void>
  createSaleAction: (input: SaleInput) => Promise<Transaction>
  cancelSaleAction: (transactionId: string, reason: string) => Promise<void>
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const mode: AppMode = isSupabaseConfigured ? 'supabase' : 'demo'
  const [db, setDb] = useState<Database>(() => (mode === 'demo' ? loadDemoDb() : EMPTY_DB))
  const [sessionId, setSessionId] = useState<string | null>(
    () => (mode === 'demo' ? localStorage.getItem(SESSION_KEY) : null),
  )
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(mode === 'supabase')
  const [loadError, setLoadError] = useState('')
  const userRef = useRef<User | null>(null)
  userRef.current = supabaseUser

  const currentUser = useMemo(() => {
    if (mode === 'supabase') return supabaseUser
    const user = db.users.find((u) => u.id === sessionId) ?? null
    return user && user.isActive ? user : null
  }, [mode, supabaseUser, db, sessionId])

  /* ---------------- mode demo: persist ke localStorage ---------------- */
  useEffect(() => {
    if (mode !== 'demo') return
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)) } catch { /* penyimpanan penuh */ }
  }, [mode, db])

  /* ---------------- mode Supabase: sesi + muat data ---------------- */
  const refresh = useCallback(async (): Promise<void> => {
    if (mode !== 'supabase' || !supabase) return
    const data = await loadSupabaseDatabase(supabase, supabaseUrl, userRef.current)
    setDb(data)
  }, [mode])

  useEffect(() => {
    if (mode !== 'supabase' || !supabase) return
    const client = supabase
    let cancelled = false

    const applySession = async (userId: string | null) => {
      try {
        let profile: User | null = null
        if (userId) {
          profile = await fetchProfile(client, userId)
          if (profile && !profile.isActive) {
            await client.auth.signOut()
            profile = null
            if (!cancelled) {
              setLoadError('Akun ini nonaktif. Hubungi administrator.')
            }
          } else if (!profile) {
            await client.auth.signOut()
            if (!cancelled) {
              setLoadError(
                'Profil staf untuk akun ini belum ada di tabel profiles. ' +
                'Jalankan migrasi terbaru (trigger profiles) atau supabase/bootstrap_admin.sql, lalu login lagi.',
              )
            }
          }
        }
        if (cancelled) return
        setSupabaseUser(profile)
        userRef.current = profile
        const data = await loadSupabaseDatabase(client, supabaseUrl, profile)
        if (!cancelled) {
          setDb(data)
          if (profile) setLoadError('')
        }
      } catch (err) {
        if (!cancelled) setLoadError(friendlySupabaseError(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    client.auth.getSession()
      .then(({ data }) => applySession(data.session?.user.id ?? null))
      .catch((err) => {
        if (!cancelled) {
          setLoadError(friendlySupabaseError(err))
          setLoading(false)
        }
      })

    const { data: sub } = client.auth.onAuthStateChange((event, session) => {
      // INITIAL_SESSION sudah ditangani getSession di atas.
      if (event === 'INITIAL_SESSION') return
      void applySession(session?.user.id ?? null)
    })
    return () => { cancelled = true; sub.subscription.unsubscribe() }
  }, [mode])

  /* ---------------- aksi bersama ---------------- */
  const updateDemo = useCallback((fn: (db: Database) => void) => {
    setDb((prev) => {
      const next: Database = JSON.parse(JSON.stringify(prev))
      fn(next)
      return next
    })
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    if (mode === 'supabase' && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(), password,
      })
      if (error) throw new Error(friendlySupabaseError(error))
      const profile = await fetchProfile(supabase, data.user.id)
      if (!profile) {
        await supabase.auth.signOut()
        throw new Error(
          'Profil staf untuk akun ini belum ada di tabel profiles. ' +
          'Jalankan migrasi terbaru atau supabase/bootstrap_admin.sql, lalu login lagi.',
        )
      }
      if (!profile.isActive) {
        await supabase.auth.signOut()
        throw new Error('Akun ini nonaktif. Hubungi administrator.')
      }
      setSupabaseUser(profile)
      userRef.current = profile
      await insertAudit(supabase, profile, 'login', 'user', profile.id,
        `${profile.name} login`)
      await refresh()
      return profile
    }
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    )
    if (!user) throw new Error('Email atau kata sandi salah')
    if (!user.isActive) throw new Error('Akun ini nonaktif. Hubungi administrator.')
    localStorage.setItem(SESSION_KEY, user.id)
    setSessionId(user.id)
    updateDemo((next) => addAudit(next, user, 'login', 'user', user.id, `${user.name} login`))
    return user
  }, [mode, db, refresh, updateDemo])

  const logout = useCallback(async (): Promise<void> => {
    if (mode === 'supabase' && supabase) {
      await supabase.auth.signOut()
      setSupabaseUser(null)
      userRef.current = null
      await refresh().catch(() => undefined)
      return
    }
    localStorage.removeItem(SESSION_KEY)
    setSessionId(null)
  }, [mode, refresh])

  const resetDemo = useCallback(() => {
    if (mode !== 'demo') return
    localStorage.removeItem(DB_KEY)
    localStorage.removeItem(SESSION_KEY)
    setSessionId(null)
    setDb(buildSeed())
  }, [mode])

  const audit = useCallback(
    (action: string, entityType: string, entityId: string, detail: string) => {
      if (!currentUser) return
      if (mode === 'supabase' && supabase) {
        void insertAudit(supabase, currentUser, action, entityType, entityId, detail)
        return
      }
      updateDemo((next) => addAudit(next, currentUser, action, entityType, entityId, detail))
    },
    [mode, currentUser, updateDemo],
  )

  const requireUser = (): User => {
    if (!currentUser) throw new Error('Anda belum login')
    return currentUser
  }

  const saveProduct = useCallback(async (input: ProductInput): Promise<string> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      const previous = input.id ? db.products.find((p) => p.id === input.id) : undefined
      const sku = await saveProductSupabase(supabase, actor, input, previous)
      await refresh()
      return sku
    }
    let savedSku = ''
    updateDemo((next) => {
      if (input.id) {
        const p = next.products.find((x) => x.id === input.id)!
        savedSku = p.sku
        const stockBefore = p.stock
        Object.assign(p, {
          name: input.name.trim(), categoryId: input.categoryId, brand: input.brand.trim(),
          size: input.size.trim(), color: input.color.trim(), condition: input.condition,
          defectNotes: input.defectNotes.trim(), description: input.description.trim(),
          price: input.price, costPrice: input.costPrice, stock: input.stock,
          status: input.status, images: input.images,
          updatedAt: new Date().toISOString(),
        })
        if (input.stock !== stockBefore) {
          next.movements.unshift({
            id: uid(), productId: p.id, productSku: p.sku, productName: p.name,
            changeQty: input.stock - stockBefore, stockBefore, stockAfter: input.stock,
            reason: 'correction', note: 'Perubahan stok lewat formulir produk',
            referenceCode: '', createdBy: actor.id, createdByName: actor.name,
            createdAt: new Date().toISOString(),
          })
        }
      } else {
        next.counters.sku += 1
        savedSku = `TL-${String(next.counters.sku).padStart(6, '0')}`
        const product: Product = {
          id: uid(), sku: savedSku, name: input.name.trim(), categoryId: input.categoryId,
          brand: input.brand.trim(), size: input.size.trim(), color: input.color.trim(),
          condition: input.condition, defectNotes: input.defectNotes.trim(),
          description: input.description.trim(), price: input.price,
          costPrice: input.costPrice, stock: input.stock, status: input.status,
          images: input.images, createdBy: actor.id,
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        }
        next.products.unshift(product)
        next.movements.unshift({
          id: uid(), productId: product.id, productSku: product.sku,
          productName: product.name, changeQty: input.stock, stockBefore: 0,
          stockAfter: input.stock, reason: 'initial', note: '', referenceCode: '',
          createdBy: actor.id, createdByName: actor.name,
          createdAt: new Date().toISOString(),
        })
      }
    })
    audit(input.id ? 'update_product' : 'create_product', 'product',
      input.id ?? savedSku,
      `${input.id ? 'Mengubah' : 'Menambah'} produk ${savedSku} ${input.name}`)
    return savedSku
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, db, currentUser, refresh, updateDemo, audit])

  const archiveProduct = useCallback(async (product: Product): Promise<void> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      await archiveProductSupabase(supabase, actor, product)
      await refresh()
      return
    }
    updateDemo((next) => {
      const target = next.products.find((x) => x.id === product.id)!
      target.status = 'archived'
      target.updatedAt = new Date().toISOString()
    })
    audit('archive_product', 'product', product.id,
      `Mengarsipkan produk ${product.sku} ${product.name}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, currentUser, refresh, updateDemo, audit])

  const createCategory = useCallback(async (name: string): Promise<void> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      await createCategorySupabase(supabase, actor, name, db.categories)
      await refresh()
      return
    }
    const category: Category = {
      id: uid(), name: name.trim(), slug: slugify(name),
      sortOrder: db.categories.length + 1, isActive: true,
    }
    updateDemo((next) => { next.categories.push(category) })
    audit('create_category', 'category', category.id, `Menambah kategori ${category.name}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, db, currentUser, refresh, updateDemo, audit])

  const moveCategory = useCallback(async (id: string, dir: -1 | 1): Promise<void> => {
    if (mode === 'supabase' && supabase) {
      await moveCategorySupabase(supabase, db.categories, id, dir)
      await refresh()
      return
    }
    updateDemo((next) => {
      const list = [...next.categories].sort((a, b) => a.sortOrder - b.sortOrder)
      const idx = list.findIndex((c) => c.id === id)
      const swap = list[idx + dir]
      if (!swap) return
      const a = next.categories.find((c) => c.id === id)!
      const b = next.categories.find((c) => c.id === swap.id)!
      ;[a.sortOrder, b.sortOrder] = [b.sortOrder, a.sortOrder]
    })
  }, [mode, db, refresh, updateDemo])

  const toggleCategory = useCallback(async (category: Category): Promise<void> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      await toggleCategorySupabase(supabase, actor, category)
      await refresh()
      return
    }
    updateDemo((next) => {
      const target = next.categories.find((c) => c.id === category.id)!
      target.isActive = !target.isActive
    })
    audit('toggle_category', 'category', category.id,
      `${category.isActive ? 'Menonaktifkan' : 'Mengaktifkan'} kategori ${category.name}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, currentUser, refresh, updateDemo, audit])

  const deleteCategory = useCallback(async (category: Category): Promise<void> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      await deleteCategorySupabase(supabase, actor, category)
      await refresh()
      return
    }
    updateDemo((next) => {
      next.categories = next.categories.filter((c) => c.id !== category.id)
    })
    audit('delete_category', 'category', category.id, `Menghapus kategori ${category.name}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, currentUser, refresh, updateDemo, audit])

  const adjustStockAction = useCallback(async (
    productId: string, changeQty: number,
    reason: 'restock' | 'damaged' | 'lost' | 'correction', note: string,
  ): Promise<void> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      await adjustStockSupabase(supabase, productId, changeQty, reason, note)
      await refresh()
      return
    }
    setDb(adjustStock(db, actor, productId, changeQty, reason, note))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, db, currentUser, refresh])

  const createUser = useCallback(async (input: {
    name: string; email: string; password: string; role: Role
  }): Promise<void> => {
    if (mode === 'supabase') {
      throw new Error(
        'Akun staf baru dibuat di dashboard Supabase (Authentication → Users → Add user). ' +
        'Setelah dibuat, akun otomatis muncul di daftar ini dengan peran Kasir; ' +
        'ubah perannya di sini bila perlu. Lihat docs/SUPABASE-SETUP.md.',
      )
    }
    const user: User = {
      id: uid(), name: input.name.trim(), email: input.email.trim().toLowerCase(),
      password: input.password, role: input.role, isActive: true,
      createdAt: new Date().toISOString(),
    }
    updateDemo((next) => { next.users.push(user) })
    audit('create_user', 'user', user.id, `Menambah pengguna ${user.name} (${user.role})`)
  }, [mode, updateDemo, audit])

  const updateUser = useCallback(async (
    target: User, changes: { role?: Role; isActive?: boolean }, detail: string,
  ): Promise<void> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      await updateUserSupabase(supabase, actor, target, changes, detail)
      await refresh()
      return
    }
    updateDemo((next) => {
      const t = next.users.find((u) => u.id === target.id)!
      Object.assign(t, changes)
    })
    audit('update_user', 'user', target.id, detail)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, currentUser, refresh, updateDemo, audit])

  const saveSettings = useCallback(async (settings: StoreSettings): Promise<void> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      await saveSettingsSupabase(supabase, actor, settings)
      await refresh()
      return
    }
    updateDemo((next) => { next.settings = { ...settings } })
    audit('update_settings', 'store_settings', 'settings', 'Mengubah pengaturan toko')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, currentUser, refresh, updateDemo, audit])

  const createSaleAction = useCallback(async (input: SaleInput): Promise<Transaction> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      const row = await createSaleSupabase(supabase, input)
      const data = await loadSupabaseDatabase(supabase, supabaseUrl, actor)
      setDb(data)
      const trx = data.transactions.find((t) => t.id === String(row.id))
      if (!trx) throw new Error('Transaksi tersimpan tetapi belum terbaca. Buka Riwayat Transaksi.')
      return trx
    }
    const result = createSale(db, actor, input)
    setDb(result.db)
    return result.transaction
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, db, currentUser])

  const cancelSaleAction = useCallback(async (
    transactionId: string, reason: string,
  ): Promise<void> => {
    const actor = requireUser()
    if (mode === 'supabase' && supabase) {
      await cancelSaleSupabase(supabase, transactionId, reason)
      await refresh()
      return
    }
    setDb(cancelSale(db, actor, transactionId, reason))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, db, currentUser, refresh])

  const value: Store = {
    mode, db, currentUser, loading, loadError, refresh, login, logout, resetDemo,
    audit, saveProduct, archiveProduct, createCategory, moveCategory,
    toggleCategory, deleteCategory, adjustStockAction, createUser, updateUser,
    saveSettings, createSaleAction, cancelSaleAction,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore harus dipakai di dalam StoreProvider')
  return ctx
}
