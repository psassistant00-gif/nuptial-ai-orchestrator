import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useAuthGate() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<null | any>(null);

  useEffect(() => {
    const sub = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
    });

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });

    return () => sub.data.subscription.unsubscribe();
  }, []);

  return { ready, user };
}