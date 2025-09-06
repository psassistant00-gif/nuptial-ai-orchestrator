import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // Disable automatic detection, we'll handle it manually
    debug: true, // Enable debug to troubleshoot OAuth flow
    flowType: 'pkce',
    storage: window.localStorage,
    storageKey: 'sb-banmzimcadqjdjubdnkq-auth-token'
  }
})