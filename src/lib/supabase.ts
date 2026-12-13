import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()

/**
 * Mode aplikasi ditentukan env:
 * - VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY terisi -> mode Supabase
 *   (auth, database, storage nyata; lihat docs/SUPABASE-SETUP.md).
 * - Salah satu kosong -> mode demo lokal (localStorage) seperti sebelumnya.
 * Pakai anon key saja; service_role dilarang masuk frontend/repositori.
 */
export const supabaseUrl = url ?? ''
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null

export const isSupabaseConfigured = supabase !== null
