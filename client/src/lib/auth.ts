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
    // Use the current Replit development URL for now
    const redirectTo = `https://0198a11a-b418-4aa7-a2dd-af80cf6f775b-00-2anv2jiezi63h.janeway.replit.dev/auth/callback`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo
      }
    });

    if (error) {
      console.error('Error signing in:', error);
      throw error;
    }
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
