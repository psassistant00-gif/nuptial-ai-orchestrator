import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  useEffect(() => {
    console.log('🔵 CALLBACK PAGE LOADED');
    console.log('🔵 URL:', window.location.href);
    console.log('🔵 Has code param?', new URLSearchParams(window.location.search).has('code'));
    console.log('🔵 Has hash?', window.location.hash);
    
    // Listen for auth state change from OAuth code exchange
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔵 Auth state changed:', event);
      console.log('🔵 Session:', {
        hasSession: !!session,
        email: session?.user?.email
      });
      
      if (event === 'SIGNED_IN' && session) {
        // Email allow-list check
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
        
        console.log('🔵 Checking email:', userEmail);
        console.log('🔵 Email in allow-list?', allowedEmails.includes(userEmail));
        
        if (!allowedEmails.includes(userEmail)) {
          console.error('❌ Email not authorized:', userEmail);
          await supabase.auth.signOut();
          setTimeout(() => window.location.replace('/login'), 1000);
          return;
        }
        
        console.log('✅ Email authorized! Redirecting to dashboard...');
        const params = new URLSearchParams(window.location.search);
        const next = params.get('next') || '/dashboard';
        console.log('✅ Redirecting to:', next);
        setTimeout(() => window.location.replace(next), 500);
      }
    });
    
    // Also try to get existing session (in case code was already exchanged)
    supabase.auth.getSession().then(({ data, error }) => {
      console.log('🔵 getSession check:', {
        hasSession: !!data?.session,
        email: data?.session?.user?.email,
        error
      });
      
      if (data?.session) {
        const userEmail = data.session.user.email ?? '';
        const allowedEmails = [
          'contactpsplweddings@gmail.com',
          'pankhurisharma18@gmail.com',
          'pankhurisharma12@gmail.com',
          'pankhurysharmandco@gmail.com',
          'psassistant00@gmail.com',
          'psncoweddings@gmail.com',
          'salespsplweddings@gmail.com'
        ];
        
        if (allowedEmails.includes(userEmail)) {
          console.log('✅ Existing session found, redirecting...');
          const params = new URLSearchParams(window.location.search);
          const next = params.get('next') || '/dashboard';
          setTimeout(() => window.location.replace(next), 500);
        } else {
          console.error('❌ Email not authorized');
          supabase.auth.signOut().then(() => {
            setTimeout(() => window.location.replace('/login'), 1000);
          });
        }
      }
    });
    
    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  return <div style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'system-ui' }}>Signing you in…</div>;
}