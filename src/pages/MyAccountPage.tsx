import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

export function MyAccountPage() {
  const { profile, subscriber } = useAuth();
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    supabase.rpc('my_contact_credits').then(({ data }) => setCredits(data ?? null));
  }, []);

  if (!profile && !subscriber) return <div className="page">Loading...</div>;

  return (
    <div className="page">
      <h1>My Account</h1>
      <div className="account-card">
        {profile ? (
          <>
            <p><strong>Name:</strong> {profile.full_name}</p>
            <p><strong>Profile Type:</strong> {profile.profile_type.replace('_', ' ')}</p>
            <p><strong>City:</strong> {profile.city ?? '—'}</p>
          </>
        ) : (
          <>
            <p><strong>Name:</strong> {subscriber?.full_name ?? '—'}</p>
            <p><strong>Looking For:</strong> {subscriber?.looking_for.replace('_', ' ')}</p>
          </>
        )}
        {credits !== null && <p><strong>Contact Views Remaining:</strong> {credits} / 10</p>}
      </div>
      <p className="auth-hint">To update your details, contact the admin team — profiles are managed on the backend.</p>
    </div>
  );
}
