import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  const [msg, setMsg] = useState('Connecting...');

  useEffect(() => {
    (async () => {
      try {
        setMsg('Exchanging authorization code for a session...');
        
        // IMPORTANT: use the full URL with ?code=...&state=...
        const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);

        if (error) {
          console.error('exchangeCodeForSession error:', error);
          setMsg('Auth error. Sending you back to login...');
          setTimeout(() => (window.location.href = '/login'), 800);
          return;
        }

        console.log('Session:', data.session);
        
        // Email allow-list check
        const allowedEmails = [
          'pankhurysharmandco@gmail.com', 
          'psassistant00@gmail.com',
          'psncoweddings@gmail.com',
          'salespsplweddings@gmail.com',
          'contactpsplwedding@gmail.com',
          'infopsplweddings@gmail.com',
          'pankurysharma-ndco@gmail.com',
          'pankhurisharma18@gmail.com',
          'pankhurisharma.pspl@gmail.com',
          'pankhurisharma1@gmail.com'
        ];

        if (!allowedEmails.includes(data.session?.user.email ?? '')) {
          console.log('Email not authorized:', data.session?.user.email);
          setMsg('Email not authorized. Redirecting to login...');
          await supabase.auth.signOut();
          setTimeout(() => (window.location.href = '/login'), 800);
          return;
        }

        // Clean the querystring
        window.history.replaceState({}, '', '/auth/callback');

        setMsg('All set! Redirecting to dashboard...');
        window.location.replace('/dashboard');
        
      } catch (e) {
        console.error('Callback fatal:', e);
        setMsg('Unexpected error. Redirecting to login...');
        setTimeout(() => (window.location.href = '/login'), 800);
      }
    })();
  }, []);

  return (
    <div style={{ maxWidth: 480, margin: '15vh auto', fontFamily: 'system-ui, sans-serif' }}>
      <h2>Nuptial AI</h2>
      <p>{msg}</p>
      <small>Debug URL: {window.location.href}</small>
    </div>
  );
}