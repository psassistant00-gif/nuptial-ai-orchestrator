import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  useEffect(() => {
    (async () => {
      console.log('🔵 CALLBACK STARTED');
      console.log('🔵 URL:', window.location.href);
      
      // let supabase-js read the URL, exchange code, and store tokens
      const { data, error } = await supabase.auth.getSession();
      
      console.log('🔵 getSession result:', {
        hasSession: !!data?.session,
        hasUser: !!data?.session?.user,
        email: data?.session?.user?.email,
        error: error
      });
      
      if (error) {
        console.error('❌ Session error:', error);
        setTimeout(() => window.location.replace('/login'), 1000);
        return;
      }
      
      // Email allow-list check
      const userEmail = data?.session?.user?.email ?? '';
      const allowedEmails = [
        'contactpsplweddings@gmail.com',
        'pankhurisharma18@gmail.com',
        'pankhurysharmandco@gmail.com',
        'psassistant00@gmail.com',
        'psncoweddings@gmail.com',
        'salespsplweddings@gmail.com'
      ];
      
      console.log('🔵 Checking email:', userEmail);
      console.log('🔵 Email in allow-list?', allowedEmails.includes(userEmail));
      
      if (data?.session && !allowedEmails.includes(userEmail)) {
        console.error('❌ Email not authorized:', userEmail);
        console.error('❌ Allowed emails:', allowedEmails);
        await supabase.auth.signOut();
        setTimeout(() => window.location.replace('/login'), 1000);
        return;
      }
      
      console.log('✅ Email authorized! Redirecting to dashboard...');
      const params = new URLSearchParams(window.location.search);
      const next = params.get('next') || '/dashboard';
      console.log('✅ Redirecting to:', next);
      setTimeout(() => window.location.replace(next), 10);
    })();
  }, []);
  
  return <div style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'system-ui' }}>Signing you in…</div>;
}