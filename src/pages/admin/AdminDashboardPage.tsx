import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import type { AdminDashboardStats } from '../../types';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.rpc('admin_dashboard_stats').then(({ data, error }) => {
      if (error) {
        setError(error.message);
        return;
      }
      setStats(Array.isArray(data) ? data[0] : data);
    });
  }, []);

  return (
    <div className="page">
      <h1>Admin Dashboard</h1>
      <Link to="/admin/profiles">Manage Profiles</Link>

      {error && <p className="form-error">{error}</p>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card"><span>{stats.total_profiles}</span><label>Total Profiles</label></div>
          <div className="stat-card"><span>{stats.male_count}</span><label>Male</label></div>
          <div className="stat-card"><span>{stats.female_count}</span><label>Female</label></div>
          <div className="stat-card"><span>{stats.divorced_male_count}</span><label>Divorced Male</label></div>
          <div className="stat-card"><span>{stats.divorced_female_count}</span><label>Divorced Female</label></div>
          <div className="stat-card"><span>{stats.active_profiles}</span><label>Active Profiles</label></div>
          <div className="stat-card"><span>{stats.inactive_profiles}</span><label>Inactive Profiles</label></div>
          <div className="stat-card"><span>{stats.total_profile_views}</span><label>Profile Views</label></div>
          <div className="stat-card"><span>{stats.total_contact_views}</span><label>Contact Views</label></div>
        </div>
      )}
    </div>
  );
}
