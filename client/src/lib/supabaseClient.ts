import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

if (!isSupabaseConfigured) {
  console.error('[boot] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Auth will not work until these are set.');
}

export const supabase = createClient(
  SUPABASE_URL || 'https://example.supabase.co',
  SUPABASE_ANON_KEY || 'missing-anon-key',
{
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    flowType: 'pkce'
  }
});

// Expose anon-client debugging only in local development.
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as any).supabase = supabase;
  (window as any).__authProbe = async () => {
    const s = await supabase.auth.getSession();
    const u = await supabase.auth.getUser();
    console.log('[probe]', {
      origin: location.origin,
      hasSession: !!s.data.session,
      user: u.data?.user?.email,
      sErr: s.error,
      uErr: u.error
    });
  };
}

console.debug('[boot] Supabase auth client loaded');
