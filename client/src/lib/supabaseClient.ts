import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL!;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY!;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false, // Disabled since we're not using OAuth
    flowType: 'pkce'
  }
});

// Expose for console debugging
if (typeof window !== 'undefined') {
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

console.debug('[boot] Email/password auth enabled');
