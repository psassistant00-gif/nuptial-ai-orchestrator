import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import type { User, Session } from '@supabase/supabase-js';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    // Use production domain for OAuth - this is what's configured in Google/Supabase
    const isProduction = window.location.hostname === 'app.psplweddings.com';
    const redirectTo = isProduction 
      ? 'https://app.psplweddings.com/auth/callback/debug'
      : `${window.location.origin}/auth/callback/debug`;
    
    console.log("Starting Google OAuth with redirect:", redirectTo);
    console.log("Current origin:", window.location.origin);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        }
      }
    });

    if (error) {
      console.error('Error signing in:', error);
      throw error;
    }
    
    console.log("OAuth initiated successfully:", data);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  // Legacy compatibility for existing code
  const login = (userData: any) => {
    console.warn('login() is deprecated. Use signInWithGoogle() instead.');
  };

  const logout = async () => {
    await signOut();
  };

  return { 
    user, 
    session, 
    isLoading, 
    login,
    logout,
    signInWithGoogle,
    signOut
  };
}
