import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { supabase } from '@/lib/supabase';
import { useToast } from "@/hooks/use-toast";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

type Status = 'loading' | 'ok' | 'unauthorized';

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const [status, setStatus] = useState<Status>('loading');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Check if user email is in admin list
  const isAdmin = (email: string) => {
    const adminEmails = ['pankurysharma-ndco@gmail.com', 'pankhurisharma18@gmail.com'];
    return adminEmails.includes(email);
  };

  // Check if email is in allow-list (expanded list for testing)
  const isAllowedEmail = (email: string) => {
    const allowedEmails = [
      'pankhurysharmandco@gmail.com', 
      'psassistant00@gmail.com',
      'psncoweddings@gmail.com',
      'salespsplweddings@gmail.com',
      'contactpsplwedding@gmail.com',
      'infopsplweddings@gmail.com',
      'pankurysharma-ndco@gmail.com',
      'pankhurisharma18@gmail.com',
      // Additional test emails for debugging
      'pankhurisharma.pspl@gmail.com',
      'pankhurisharma1@gmail.com'
    ];
    
    console.log("Checking email access:", email, "Allowed:", allowedEmails.includes(email));
    return allowedEmails.includes(email);
  };

  useEffect(() => {
    let mounted = true;
    let authSubscription: any = null;

    const checkAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const user = data.session?.user;
        
        if (!mounted) return;

        if (!user || !user.email) {
          // During OAuth flow, allow time for callback to process tokens
          const isCallbackFlow = window.location.pathname.startsWith('/auth/callback') || 
                                 window.location.hash.includes('access_token') ||
                                 new URLSearchParams(window.location.search).has('code');
          
          if (isCallbackFlow) {
            console.log("OAuth callback in progress, waiting for session...");
            // Give callback page time to process tokens - don't redirect yet
            setTimeout(() => {
              if (mounted) checkAuth();
            }, 1000);
            return;
          }
          
          console.log("No user or email found, redirecting to login");
          setLocation('/login', { replace: true });
          return;
        }

        console.log("User found:", user.email);

        // Check email allow-list
        if (!isAllowedEmail(user.email)) {
          console.log("Email not in allow-list:", user.email);
          toast({
            title: "Access denied",
            description: `Your email ${user.email} is not authorized to access this system`,
            variant: "destructive",
          });
          await supabase.auth.signOut();
          setLocation('/login', { replace: true });
          return;
        }

        console.log("Email authorized, access granted");

        // Check role requirements
        if (requiredRole === 'admin' && !isAdmin(user.email)) {
          toast({
            title: "Access denied",
            description: "Admin privileges required",
            variant: "destructive",
          });
          setLocation('/dashboard', { replace: true });
          return;
        }

        setStatus('ok');
      } catch (error) {
        console.error('Auth check error:', error);
        if (mounted) {
          setLocation('/login', { replace: true });
        }
      }
    };

    // Initial auth check
    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      
      if (event === 'SIGNED_OUT' || !session?.user) {
        setLocation('/login', { replace: true });
        return;
      }

      if (session?.user?.email && !isAllowedEmail(session.user.email)) {
        toast({
          title: "Access denied",
          description: "Your email is not authorized to access this system",
          variant: "destructive",
        });
        supabase.auth.signOut();
        setLocation('/login', { replace: true });
        return;
      }

      if (requiredRole === 'admin' && session?.user?.email && !isAdmin(session.user.email)) {
        setLocation('/dashboard', { replace: true });
        return;
      }

      setStatus('ok');
    });

    authSubscription = subscription;

    return () => {
      mounted = false;
      authSubscription?.unsubscribe();
    };
  }, [setLocation, requiredRole, toast]);

  // Session timeout handling (15 minutes)
  useEffect(() => {
    if (status !== 'ok') return;

    const SESSION_TIMEOUT = 15 * 60 * 1000; // 15 minutes in milliseconds

    const checkSession = () => {
      if (Date.now() - lastActivity > SESSION_TIMEOUT) {
        toast({
          title: "Session expired",
          description: "Please sign in again for security",
          variant: "destructive",
        });
        supabase.auth.signOut();
      }
    };

    const updateActivity = () => setLastActivity(Date.now());

    // Activity listeners
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, updateActivity, true);
    });

    // Check session every minute
    const interval = setInterval(checkSession, 60000);

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, updateActivity, true);
      });
      clearInterval(interval);
    };
  }, [status, lastActivity, toast]);

  // Loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-300 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Only render children when status is 'ok'
  if (status === 'ok') {
    return <>{children}</>;
  }

  // Return null while redirecting
  return null;
}