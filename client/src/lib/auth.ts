import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import type { Session } from '@supabase/supabase-js';
import { normalizeRole } from './permissions';

export type AppUser = {
  id: number | string;
  email: string;
  name: string;
  role: string;
  username?: string;
  assignedEvents: string[] | null;
  permissions: unknown;
};

export const LOCAL_PREVIEW_USER_KEY = 'pspl-preview-user';
const localPreviewEnabled = import.meta.env.VITE_LOCAL_PREVIEW_AUTH === 'true';

export const previewUser: AppUser = {
  id: 'preview-admin',
  email: 'pankhurisharma18@gmail.com',
  name: 'PSPL Preview Admin',
  role: 'admin',
  username: 'preview-admin',
  assignedEvents: null,
  permissions: null,
};

const accessProfileCache = new Map<string, Promise<AppUser | null>>();

function getLocalPreviewUser(): AppUser | null {
  if (!localPreviewEnabled) {
    localStorage.removeItem(LOCAL_PREVIEW_USER_KEY);
    return null;
  }

  try {
    const raw = localStorage.getItem(LOCAL_PREVIEW_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function startPreviewSession() {
  if (!localPreviewEnabled) return;
  localStorage.setItem(LOCAL_PREVIEW_USER_KEY, JSON.stringify(previewUser));
}

export function normalizeSupabaseUser(user: any): AppUser | null {
  if (!user?.email) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.user_metadata?.full_name || user.email.split('@')[0],
    role: normalizeRole(user.app_metadata?.role || user.user_metadata?.role || 'wedding_planner_executive'),
    username: user.email,
    assignedEvents: null,
    permissions: null,
  };
}

export async function getAccessProfile(session: Session | null): Promise<AppUser | null> {
  if (!session?.access_token) return normalizeSupabaseUser(session?.user);
  const cached = accessProfileCache.get(session.access_token);
  if (cached) return cached;

  const request = fetch('/api/access/handshake', {
    headers: { Authorization: `Bearer ${session.access_token}` },
    credentials: 'include',
  })
    .then(async (response) => {
      if (response.status === 503) {
        // Server missing env vars — treat authenticated Supabase user as valid with fallback role
        return normalizeSupabaseUser(session.user);
      }
      if (!response.ok) return null;

      const data = await response.json();
      const profile = data.user;
      if (!profile?.email) return normalizeSupabaseUser(session.user);

      return {
        id: profile.id,
        email: profile.email,
        name: profile.name || session.user.user_metadata?.name || session.user.user_metadata?.full_name || profile.email.split('@')[0],
        role: normalizeRole(profile.role),
        username: profile.email,
        assignedEvents: profile.assignedEvents || null,
        permissions: profile.permissions || null,
      };
    })
    .catch(() => normalizeSupabaseUser(session.user));

  accessProfileCache.set(session.access_token, request);
  return request;
}

export function useAuth() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const localUser = getLocalPreviewUser();
    if (localUser) {
      setUser(localUser);
      setSession(null);
      setIsLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(await getAccessProfile(session));
      setIsLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(await getAccessProfile(session));
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    localStorage.removeItem(LOCAL_PREVIEW_USER_KEY);
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  // Legacy compatibility for existing code
  const login = (userData: any) => {
    localStorage.setItem(LOCAL_PREVIEW_USER_KEY, JSON.stringify(userData));
    setUser(userData);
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
    signOut
  };
}
