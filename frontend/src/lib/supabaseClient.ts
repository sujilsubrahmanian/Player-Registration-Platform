import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// True only when both env vars are present AND look like real values
// (not the literal placeholders left in .env.example).
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR-PROJECT-REF') &&
    !supabaseAnonKey.includes('YOUR-ANON-PUBLIC-KEY')
)

// If not configured, use harmless placeholder values so createClient()
// never throws and crashes the whole app. Every real Supabase call will
// simply fail gracefully instead — the UI checks isSupabaseConfigured
// first and shows a setup screen before any such call happens.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
)
