import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type ReactNode,
} from 'react'
import type { Database, User } from '../types'
import { buildSeed } from '../data/seed'
import { addAudit } from '../lib/core'

const DB_KEY = 'thriftloop-db-v1'
const SESSION_KEY = 'thriftloop-session-v1'

function loadDb(): Database {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw) as Database
  } catch { /* abaikan, pakai seed */ }
  return buildSeed()
}

interface Store {
  db: Database
  currentUser: User | null
  /** Terapkan perubahan database (hasil fungsi core atau mutasi langsung pada salinan). */
  commit: (next: Database) => void
  update: (fn: (db: Database) => void) => void
  login: (email: string, password: string) => User
  logout: () => void
  resetDemo: () => void
  audit: (action: string, entityType: string, entityId: string, detail: string) => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Database>(loadDb)
  const [sessionId, setSessionId] = useState<string | null>(
    () => localStorage.getItem(SESSION_KEY),
  )

  useEffect(() => {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)) } catch { /* penyimpanan penuh */ }
  }, [db])

  const currentUser = useMemo(() => {
    const user = db.users.find((u) => u.id === sessionId) ?? null
    return user && user.isActive ? user : null
  }, [db, sessionId])

  const commit = useCallback((next: Database) => setDb(next), [])
  const update = useCallback((fn: (db: Database) => void) => {
    setDb((prev) => {
      const next: Database = JSON.parse(JSON.stringify(prev))
      fn(next)
      return next
    })
  }, [])

  const login = useCallback((email: string, password: string): User => {
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    )
    if (!user) throw new Error('Email atau kata sandi salah')
    if (!user.isActive) throw new Error('Akun ini nonaktif. Hubungi administrator.')
    localStorage.setItem(SESSION_KEY, user.id)
    setSessionId(user.id)
    update((next) => addAudit(next, user, 'login', 'user', user.id, `${user.name} login`))
    return user
  }, [db, update])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setSessionId(null)
  }, [])

  const resetDemo = useCallback(() => {
    localStorage.removeItem(DB_KEY)
    localStorage.removeItem(SESSION_KEY)
    setSessionId(null)
    setDb(buildSeed())
  }, [])

  const audit = useCallback(
    (action: string, entityType: string, entityId: string, detail: string) => {
      if (!currentUser) return
      update((next) => addAudit(next, currentUser, action, entityType, entityId, detail))
    },
    [currentUser, update],
  )

  const value: Store = { db, currentUser, commit, update, login, logout, resetDemo, audit }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore harus dipakai di dalam StoreProvider')
  return ctx
}
