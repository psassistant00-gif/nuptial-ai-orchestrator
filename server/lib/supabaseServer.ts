import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export const isSupabaseServerConfigured = Boolean(supabaseUrl && supabaseServiceKey)

if (!isSupabaseServerConfigured) {
  console.warn('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Protected API auth will return a configuration error.')
}

export const supabaseAdmin = createClient(supabaseUrl || 'https://example.supabase.co', supabaseServiceKey || 'missing-service-role-key', {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})
