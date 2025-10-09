import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  const [msg, setMsg] = useState('Connecting...');
  const [debugInfo, setDebugInfo] = useState<string>('');

  useEffect(() => {
    (async () => {
      console.log('=== AUTH CALLBACK STARTED ===');
      console.log('Full URL:', window.location.href);
      
      try {
        setMsg('Exchanging authorization code for a session...');
        setDebugInfo(`URL: ${window.location.href}`);
        
        // IMPORTANT: use the full URL with ?code=...&state=...
        const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);

        console.log('Exchange result:', { data, error });

        if (error) {
          console.error('❌ exchangeCodeForSession error:', error);
          setMsg(`Auth error: ${error.message}`);
          setDebugInfo(`Error: ${error.message} | Code: ${error.code || 'N/A'}`);
          setTimeout(() => (window.location.href = '/login'), 3000);
          return;
        }

        if (!data.session) {
          console.error('❌ No session returned!');
          setMsg('No session created. Redirecting...');
          setDebugInfo('Session is null');
          setTimeout(() => (window.location.href = '/login'), 3000);
          return;
        }

        console.log('✅ Session created:', data.session);
        console.log('User email:', data.session.user.email);
        
        // Email allow-list check - must match Google OAuth test users exactly
        const allowedEmails = [
          'contactpsplweddings@gmail.com',
          'pankhurisharma18@gmail.com',
          'pankhurysharmandco@gmail.com',
          'psassistant00@gmail.com',
          'psncoweddings@gmail.com',
          'salespsplweddings@gmail.com'
        ];

        const userEmail = data.session.user.email ?? '';
        console.log('Checking email:', userEmail);
        console.log('Against allowed list:', allowedEmails);

        if (!allowedEmails.includes(userEmail)) {
          console.error('❌ Email not in allow-list:', userEmail);
          setMsg(`Email not authorized: ${userEmail}`);
          setDebugInfo(`Unauthorized email: ${userEmail}`);
          await supabase.auth.signOut();
          setTimeout(() => (window.location.href = '/login'), 3000);
          return;
        }

        console.log('✅ Email authorized!');
        console.log('✅ Redirecting to dashboard...');

        // Clean the querystring
        window.history.replaceState({}, '', '/auth/callback');

        setMsg('All set! Redirecting to dashboard...');
        setDebugInfo('Success! Going to dashboard...');
        
        // Give a moment for logs to show
        setTimeout(() => {
          window.location.replace('/dashboard');
        }, 500);
        
      } catch (e: any) {
        console.error('❌ Callback fatal error:', e);
        setMsg(`Unexpected error: ${e.message}`);
        setDebugInfo(`Fatal: ${e.message} | ${e.stack?.substring(0, 100)}`);
        setTimeout(() => (window.location.href = '/login'), 3000);
      }
    })();
  }, []);

  return (
    <div style={{ maxWidth: 480, margin: '15vh auto', fontFamily: 'system-ui, sans-serif', padding: '20px' }}>
      <h2>Nuptial AI</h2>
      <p style={{ fontSize: '16px', marginBottom: '20px' }}>{msg}</p>
      
      {debugInfo && (
        <div style={{ 
          background: '#f3f4f6', 
          padding: '15px', 
          borderRadius: '8px', 
          fontSize: '12px',
          wordBreak: 'break-all',
          marginBottom: '15px'
        }}>
          <strong>Debug Info:</strong><br />
          {debugInfo}
        </div>
      )}
      
      <small style={{ color: '#666' }}>
        Check browser console (F12) for detailed logs
      </small>
    </div>
  );
}