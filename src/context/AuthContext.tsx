import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile, ProfileType } from '../types';

export interface Subscriber {
  id: string;
  looking_for: ProfileType;
  full_name: string | null;
}

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  subscriber: Subscriber | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscriber, setSubscriber] = useState<Subscriber | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadProfileAndAdmin(userId: string) {
    const [{ data: profileData }, { data: subscriberData }, { data: adminData }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('subscribers').select('*').eq('id', userId).maybeSingle(),
      supabase.from('admin_users').select('id').eq('id', userId).maybeSingle(),
    ]);
    setProfile(profileData ?? null);
    setSubscriber(subscriberData ?? null);
    setIsAdmin(!!adminData);
  }

  async function refreshProfile() {
    if (session?.user) await loadProfileAndAdmin(session.user.id);
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      if (session?.user) await loadProfileAndAdmin(session.user.id);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session?.user) {
        await loadProfileAndAdmin(session.user.id);
      } else {
        setProfile(null);
        setSubscriber(null);
        setIsAdmin(false);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider value={{ session, profile, subscriber, isAdmin, loading, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
