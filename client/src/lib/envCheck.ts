export interface EnvStatus {
  VITE_SUPABASE_URL: boolean;
  VITE_SUPABASE_ANON_KEY: boolean;
  redirectUri: string;
  missing: string[];
}

export function checkEnv(): EnvStatus {
  const productionUrl = (import.meta.env.VITE_PUBLIC_SITE_URL as string) || window.location.origin;
  const status: EnvStatus = {
    VITE_SUPABASE_URL: !!import.meta.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
    redirectUri: `${productionUrl}/auth/callback`,
    missing: []
  };

  if (!status.VITE_SUPABASE_URL) status.missing.push('VITE_SUPABASE_URL');
  if (!status.VITE_SUPABASE_ANON_KEY) status.missing.push('VITE_SUPABASE_ANON_KEY');

  console.log('[env-check]', {
    VITE_SUPABASE_URL: status.VITE_SUPABASE_URL ? 'present' : 'MISSING',
    VITE_SUPABASE_ANON_KEY: status.VITE_SUPABASE_ANON_KEY ? 'present' : 'MISSING',
    redirectUri: status.redirectUri
  });

  return status;
}
