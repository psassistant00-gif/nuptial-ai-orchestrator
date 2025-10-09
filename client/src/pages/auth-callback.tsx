import { useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function AuthCallback() {
  useEffect(() => {
    (async () => {
      console.debug('[callback] Starting auth processing...');
      console.debug('[callback] URL:', window.location.href);
      
      // Get session - detectSessionInUrl should parse hash/code automatically
      const { data, error } = await supabase.auth.getSession();
      console.debug('[callback] getSession', { 
        hasSession: !!data?.session, 
        email: data?.session?.user?.email,
        error 
      });

      // If implicit flow sent tokens in hash and they weren't parsed yet, give detectSessionInUrl one more tick
      if (!data.session && window.location.hash.includes('access_token')) {
        console.debug('[callback] Hash detected but no session yet, waiting...');
        await new Promise(resolve => setTimeout(resolve, 200));
        const { data: retryData } = await supabase.auth.getSession();
        console.debug('[callback] Retry getSession', { hasSession: !!retryData?.session });
        
        if (retryData?.session) {
          return redirectWithEmailCheck(retryData.session);
        }
      }

      if (error || !data?.session) {
        console.error('[callback] No session found, redirecting to login', error);
        setTimeout(() => window.location.replace('/login'), 1000);
        return;
      }

      redirectWithEmailCheck(data.session);
    })();
  }, []);

  const redirectWithEmailCheck = (session: any) => {
    const userEmail = session.user.email ?? '';
    const allowedEmails = [
      'contactpsplweddings@gmail.com',
      'pankhurisharma18@gmail.com',
      'pankhurisharma12@gmail.com',
      'pankhurysharmandco@gmail.com',
      'psassistant00@gmail.com',
      'psncoweddings@gmail.com',
      'salespsplweddings@gmail.com'
    ];

    console.debug('[callback] Checking email:', userEmail);
    console.debug('[callback] Email in allow-list?', allowedEmails.includes(userEmail));

    if (!allowedEmails.includes(userEmail)) {
      console.error('[callback] Email not authorized:', userEmail);
      supabase.auth.signOut().then(() => {
        setTimeout(() => window.location.replace('/login'), 1000);
      });
      return;
    }

    console.debug('[callback] ✅ Email authorized! Redirecting...');
    const params = new URLSearchParams(window.location.search);
    const next = params.get('next') || '/dashboard';
    console.debug('[callback] Redirecting to:', next);
    
    // Small delay to ensure session is fully persisted
    setTimeout(() => window.location.replace(next), 300);
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'system-ui' }}>
      <div style={{ marginBottom: '20px', fontSize: '18px' }}>Signing you in…</div>
      <div style={{ fontSize: '12px', color: '#666' }}>Please wait while we verify your account</div>
    </div>
  );
}
