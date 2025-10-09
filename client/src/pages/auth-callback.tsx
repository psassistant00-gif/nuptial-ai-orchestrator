import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  const [msg, setMsg] = useState('Completing sign-in...');
  const [debugInfo, setDebugInfo] = useState<string>('');

  useEffect(() => {
    (async () => {
      console.log('=== AUTH CALLBACK STARTED ===');
      console.log('Full URL:', window.location.href);
      
      try {
        // Step 1: Get the session - this triggers Supabase to process the OAuth callback
        setMsg('Getting session...');
        console.log('Step 1: Calling getSession()...');
        
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        
        console.log('getSession result:', { sessionData, sessionError });
        
        if (sessionError) {
          console.error('❌ Session error:', sessionError);
          setMsg(`Session error: ${sessionError.message}`);
          setDebugInfo(`Error: ${sessionError.message}`);
          setTimeout(() => window.location.replace('/login'), 2000);
          return;
        }

        // If we have a session, we're done!
        if (sessionData.session) {
          console.log('✅ Session exists:', sessionData.session);
          
          const userEmail = sessionData.session.user.email ?? '';
          console.log('User email:', userEmail);
          
          // Email allow-list check
          const allowedEmails = [
            'contactpsplweddings@gmail.com',
            'pankhurisharma18@gmail.com',
            'pankhurysharmandco@gmail.com',
            'psassistant00@gmail.com',
            'psncoweddings@gmail.com',
            'salespsplweddings@gmail.com'
          ];

          if (!allowedEmails.includes(userEmail)) {
            console.error('❌ Email not authorized:', userEmail);
            setMsg(`Email not authorized: ${userEmail}`);
            setDebugInfo(`Unauthorized: ${userEmail}`);
            await supabase.auth.signOut();
            setTimeout(() => window.location.replace('/login'), 2000);
            return;
          }

          console.log('✅ Email authorized!');
          setMsg('Success! Redirecting...');
          setDebugInfo(`Logged in as: ${userEmail}`);
          
          // Get next parameter or default to dashboard
          const params = new URLSearchParams(window.location.search);
          const next = params.get('next') || '/dashboard';
          console.log('✅ Redirecting to:', next);
          
          setTimeout(() => window.location.replace(next), 300);
          return;
        }

        // No session yet - try to exchange the code
        console.log('No session found, trying exchangeCodeForSession...');
        setMsg('Exchanging authorization code...');
        
        const { data: exchangeData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(window.location.href);
        
        console.log('exchangeCodeForSession result:', { exchangeData, exchangeError });

        if (exchangeError) {
          console.error('❌ Exchange error:', exchangeError);
          setMsg(`Auth error: ${exchangeError.message}`);
          setDebugInfo(`Error: ${exchangeError.message}`);
          setTimeout(() => window.location.replace('/login'), 2000);
          return;
        }

        if (!exchangeData.session) {
          console.error('❌ No session after exchange!');
          setMsg('Could not create session');
          setDebugInfo('Session is null after exchange');
          setTimeout(() => window.location.replace('/login'), 2000);
          return;
        }

        // Email check for exchanged session
        const userEmail = exchangeData.session.user.email ?? '';
        console.log('User email from exchange:', userEmail);
        
        const allowedEmails = [
          'contactpsplweddings@gmail.com',
          'pankhurisharma18@gmail.com',
          'pankhurysharmandco@gmail.com',
          'psassistant00@gmail.com',
          'psncoweddings@gmail.com',
          'salespsplweddings@gmail.com'
        ];

        if (!allowedEmails.includes(userEmail)) {
          console.error('❌ Email not authorized:', userEmail);
          setMsg(`Email not authorized: ${userEmail}`);
          setDebugInfo(`Unauthorized: ${userEmail}`);
          await supabase.auth.signOut();
          setTimeout(() => window.location.replace('/login'), 2000);
          return;
        }

        console.log('✅ Session created and authorized!');
        setMsg('Success! Redirecting...');
        setDebugInfo(`Logged in as: ${userEmail}`);
        
        // Get next parameter or default to dashboard
        const params = new URLSearchParams(window.location.search);
        const next = params.get('next') || '/dashboard';
        console.log('✅ Redirecting to:', next);
        
        setTimeout(() => window.location.replace(next), 300);
        
      } catch (e: any) {
        console.error('❌ Fatal error in callback:', e);
        setMsg(`Unexpected error: ${e.message}`);
        setDebugInfo(`Fatal: ${e.message}`);
        setTimeout(() => window.location.replace('/login'), 2000);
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