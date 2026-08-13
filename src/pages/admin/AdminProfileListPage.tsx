import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import type { Profile } from '../../types';

export function AdminProfileListPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) setError(error.message);
    setProfiles((data as Profile[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleActive(p: Profile) {
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: !p.is_active })
      .eq('id', p.id);
    if (error) {
      setError(error.message);
      return;
    }
    load();
  }

  async function deleteProfile(p: Profile) {
    if (!confirm(`Delete profile "${p.full_name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('profiles').delete().eq('id', p.id);
    if (error) {
      setError(error.message);
      return;
    }
    load();
  }

  return (
    <div className="page">
      <h1>Manage Profiles</h1>
      {error && <p className="form-error">{error}</p>}
      {loading && <p>Loading...</p>}

      <div className="table-responsive">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>City</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((p) => (
              <tr key={p.id}>
                <td>{p.full_name}</td>
                <td>{p.profile_type}</td>
                <td>{p.city ?? '—'}</td>
                <td>{p.is_active ? 'Active' : 'Inactive'}</td>
                <td className="admin-table-actions">
                  <Link to={`/admin/profiles/${p.id}`}>Edit</Link>
                  <button className="btn-link" onClick={() => toggleActive(p)}>
                    {p.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button className="btn-link danger" onClick={() => deleteProfile(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!loading && profiles.length === 0 && (
        <p>No profiles yet. Use scripts/create-profile.mjs (service role) to create the first login + profile.</p>
      )}
    </div>
  );
}
