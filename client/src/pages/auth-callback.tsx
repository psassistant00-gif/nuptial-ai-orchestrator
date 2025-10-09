import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  useEffect(() => {
    console.log('🔵 CALLBACK PAGE LOADED');
    console.log('🔵 URL:', window.location.href);
    console.log('🔵 Has hash?', window.location.hash);
    
    const allowedEmails = [
      'contactpsplweddings@gmail.com',
      'pankhurisharma18@gmail.com',
      'pankhurisharma12@gmail.com',
      'pankhurysharmandco@gmail.com',
      'psassistant00@gmail.com',
      'psncoweddings@gmail.com',
      'salespsplweddings@gmail.com'
    ];
    
    const checkAndRedirect = async (session: any) => {
      const userEmail = session?.user?.email ?? '';
      console.log('🔵 Checking email:', userEmail);
      console.log('🔵 Email in allow-list?', allowedEmails.includes(userEmail));
      
      if (!allowedEmails.includes(userEmail)) {
        console.error('❌ Email not authorized:', userEmail);
        await supabase.auth.signOut();
        setTimeout(() => window.location.replace('/login'), 1000);
        return false;
      }
      
      console.log('✅ Email authorized! Redirecting to dashboard...');
      const params = new URLSearchParams(window.location.search);
      const next = params.get('next') || '/dashboard';
      console.log('✅ Redirecting to:', next);
      
      // Wait a bit to ensure session is fully stored
      await new Promise(resolve => setTimeout(resolve, 500));
      window.location.replace(next);
      return true;
    };
    
    let handled = false;
    
    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔵 Auth state changed:', event);
      console.log('🔵 Session exists:', !!session);
      console.log('🔵 Email:', session?.user?.email);
      
      if (handled) {
        console.log('🔵 Already handled, skipping');
        return;
      }
      
      if (event === 'SIGNED_IN' && session) {
        handled = true;
        await checkAndRedirect(session);
      }
    });
    
    // Also check for existing session immediately (in case hash was already processed)
    const checkExisting = async () => {
      // Wait a bit for Supabase to process the hash
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const { data, error } = await supabase.auth.getSession();
      console.log('🔵 getSession check:', {
        hasSession: !!data?.session,
        email: data?.session?.user?.email,
        error
      });
      
      if (data?.session && !handled) {
        console.log('🔵 Found existing session, processing...');
        handled = true;
        await checkAndRedirect(data.session);
      }
    };
    
    checkExisting();
    
    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  return (
    <div style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'system-ui' }}>
      <div style={{ marginBottom: '20px', fontSize: '18px' }}>Signing you in…</div>
      <div style={{ fontSize: '12px', color: '#666' }}>Please wait while we verify your account</div>
    </div>
  );
}
