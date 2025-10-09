import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  useEffect(() => {
    (async () => {
      // let supabase-js read the URL, exchange code, and store tokens
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session error:', error);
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
      
      if (data?.session && !allowedEmails.includes(userEmail)) {
        console.error('Email not authorized:', userEmail);
        await supabase.auth.signOut();
        setTimeout(() => window.location.replace('/login'), 1000);
        return;
      }
      
      const params = new URLSearchParams(window.location.search);
      const next = params.get('next') || '/dashboard';
      setTimeout(() => window.location.replace(next), 10);
    })();
  }, []);
  
  return <div style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'system-ui' }}>Signing you in…</div>;
}