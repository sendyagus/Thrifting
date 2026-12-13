import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Klien Supabase hanya aktif bila VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY
 * terisi di .env. Selama kosong, aplikasi memakai mode demo lokal
 * (localStorage) melalui src/store. Lihat README untuk langkah migrasi.
 */
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null

export const isSupabaseConfigured = supabase !== null
