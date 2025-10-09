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
    detectSessionInUrl: true, // Let Supabase detect OAuth callback automatically
    debug: true, // Enable debug to troubleshoot OAuth flow
    flowType: 'pkce',
    storage: window.localStorage,
    storageKey: 'sb-banmzimcadqjdjubdnkq-auth-token'
  }
})

// Safety check: If we have OAuth code but not on callback page, redirect there
;(() => {
  const params = new URLSearchParams(window.location.search);
  const hasCode = params.get('code');
  const isCallbackPage = window.location.pathname === '/auth/callback';
  
  if (hasCode && !isCallbackPage) {
    console.log('⚠️ OAuth code detected on wrong page, redirecting to callback...');
    window.location.replace(`/auth/callback${window.location.search}`);
  }
})()