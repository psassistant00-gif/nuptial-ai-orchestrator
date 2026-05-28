import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { getAccessProfile, LOCAL_PREVIEW_USER_KEY } from '@/lib/auth';

export function useAuthGate() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const localPreviewUser = localStorage.getItem(LOCAL_PREVIEW_USER_KEY);
    if (localPreviewUser) {
      setUser(JSON.parse(localPreviewUser));
      setReady(true);
      return;
    }

    const sub = supabase.auth.onAuthStateChange(async (_e, session) => {
      setUser(await getAccessProfile(session));
      setReady(true);
    });
    
    supabase.auth.getSession().then(async ({ data }) => {
      setUser(await getAccessProfile(data.session));
      setReady(true);
    });

    return () => sub.data.subscription.unsubscribe();
  }, []);

  return { ready, user };
}
