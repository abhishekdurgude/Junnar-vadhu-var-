import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { getSignedPhotoUrl } from '../lib/photos';
import { profileCode } from '../lib/profileCode';
import type { Profile } from '../types';

interface Filters {
  minAge: string;
  maxAge: string;
  city: string;
  education: string;
  occupation: string;
  minIncome: string;
  maxIncome: string;
  minHeight: string;
  mangal: string;
  nativePlace: string;
}

const emptyFilters: Filters = {
  minAge: '',
  maxAge: '',
  city: '',
  education: '',
  occupation: '',
  minIncome: '',
  maxIncome: '',
  minHeight: '',
  mangal: '',
  nativePlace: '',
};

type SortKey = 'newest' | 'age_asc' | 'age_desc' | 'height_desc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'नवीन आधी' },
  { value: 'age_asc', label: 'वय: कमी ते जास्त' },
  { value: 'age_desc', label: 'वय: जास्त ते कमी' },
  { value: 'height_desc', label: 'उंची: जास्त ते कमी' },
];

const PAGE_SIZE = 6;

interface Row extends Omit<Profile, 'age'> {
  age: number | null;
  photoUrl?: string | null;
}

function uniqueSorted(values: (string | null)[]): string[] {
  return Array.from(new Set(values.filter((v): v is string => !!v && v.trim() !== ''))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function ProfileListPage() {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [cityOptions, setCityOptions] = useState<string[]>([]);
  const [educationOptions, setEducationOptions] = useState<string[]>([]);
  const [occupationOptions, setOccupationOptions] = useState<string[]>([]);
  const [mangalOptions, setMangalOptions] = useState<string[]>([]);

  useEffect(() => {
    async function loadFilterOptions() {
      const { data } = await supabase
        .from('profiles_with_age')
        .select('city, education, occupation, mangal')
        .eq('is_active', true);

      if (!data) return;
      setCityOptions(uniqueSorted(data.map((r) => r.city)));
      setEducationOptions(uniqueSorted(data.map((r) => r.education)));
      setOccupationOptions(uniqueSorted(data.map((r) => r.occupation)));
      setMangalOptions(uniqueSorted(data.map((r) => r.mangal)));
    }

    loadFilterOptions();
  }, []);

  async function runSearch(f: Filters, pageNum: number, sort: SortKey) {
    setLoading(true);
    setErrorMsg(null);

    let query = supabase.from('profiles_with_age').select('*', { count: 'exact' }).eq('is_active', true);

    if (f.city) query = query.eq('city', f.city);
    if (f.education) query = query.eq('education', f.education);
    if (f.occupation) query = query.eq('occupation', f.occupation);
    if (f.minIncome) query = query.gte('income_lpa', Number(f.minIncome));
    if (f.maxIncome) query = query.lte('income_lpa', Number(f.maxIncome));
    if (f.minAge) query = query.gte('age', Number(f.minAge));
    if (f.maxAge) query = query.lte('age', Number(f.maxAge));
    if (f.minHeight) query = query.gte('height_cm', Number(f.minHeight));
    if (f.mangal) query = query.eq('mangal', f.mangal);
    if (f.nativePlace) query = query.ilike('native_place', `%${f.nativePlace}%`);

    switch (sort) {
      case 'age_asc':
        query = query.order('age', { ascending: true });
        break;
      case 'age_desc':
        query = query.order('age', { ascending: false });
        break;
      case 'height_desc':
        query = query.order('height_cm', { ascending: false });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }

    const from = (pageNum - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data, error, count } = await query.range(from, to);

    if (error) {
      setErrorMsg(error.message);
      setRows([]);
      setLoading(false);
      return;
    }

    setTotalCount(count ?? 0);

    const withPhotos = await Promise.all(
      (data as Row[]).map(async (p) => {
        const { data: photo } = await supabase
          .from('profile_photos')
          .select('storage_path')
          .eq('profile_id', p.id)
          .eq('is_primary', true)
          .maybeSingle();
        const photoUrl = photo ? await getSignedPhotoUrl(photo.storage_path) : null;
        return { ...p, photoUrl };
      })
    );

    setRows(withPhotos);
    setLoading(false);
  }

  useEffect(() => {
    runSearch(filters, page, sortBy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy]);

  function handleFilterChange(key: keyof Filters, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    runSearch(filters, 1, sortBy);
  }

  function handleReset() {
    setFilters(emptyFilters);
    setPage(1);
    runSearch(emptyFilters, 1, sortBy);
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function pageNumbers(): (number | 'ellipsis')[] {
    const nums: (number | 'ellipsis')[] = [];
    const window = 2;
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - page) <= window) {
        nums.push(i);
      } else if (nums[nums.length - 1] !== 'ellipsis') {
        nums.push('ellipsis');
      }
    }
    return nums;
  }

  return (
    <div className="page">
      <h1>तुमच्यासाठी योग्य स्थळ शोधा ❤️</h1>
      <p className="page-subtitle">वय, शिक्षण, व्यवसाय आणि ठिकाणानुसार स्थळे शोधा.</p>

      <form className="search-form" onSubmit={handleSubmit}>
        <label>
          किमान वय
          <input value={filters.minAge} onChange={(e) => handleFilterChange('minAge', e.target.value)} type="number" />
        </label>
        <label>
          कमाल वय
          <input value={filters.maxAge} onChange={(e) => handleFilterChange('maxAge', e.target.value)} type="number" />
        </label>
        <label>
          ठिकाण
          <select value={filters.city} onChange={(e) => handleFilterChange('city', e.target.value)}>
            <option value="">कोणतेही</option>
            {cityOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          शिक्षण
          <select value={filters.education} onChange={(e) => handleFilterChange('education', e.target.value)}>
            <option value="">कोणतेही</option>
            {educationOptions.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </label>
        <label>
          व्यवसाय
          <select value={filters.occupation} onChange={(e) => handleFilterChange('occupation', e.target.value)}>
            <option value="">कोणतेही</option>
            {occupationOptions.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </label>

        {showMoreFilters && (
          <>
            <label>
              किमान उत्पन्न (LPA)
              <input value={filters.minIncome} onChange={(e) => handleFilterChange('minIncome', e.target.value)} type="number" />
            </label>
            <label>
              कमाल उत्पन्न (LPA)
              <input value={filters.maxIncome} onChange={(e) => handleFilterChange('maxIncome', e.target.value)} type="number" />
            </label>
            <label>
              किमान उंची (cm)
              <input value={filters.minHeight} onChange={(e) => handleFilterChange('minHeight', e.target.value)} type="number" />
            </label>
            <label>
              मंगळ
              <select value={filters.mangal} onChange={(e) => handleFilterChange('mangal', e.target.value)}>
                <option value="">कोणतेही</option>
                {mangalOptions.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
            <label>
              मूळ गाव
              <input value={filters.nativePlace} onChange={(e) => handleFilterChange('nativePlace', e.target.value)} type="text" />
            </label>
          </>
        )}

        <div className="search-form-actions">
          <button type="button" className="btn-link more-filters-toggle" onClick={() => setShowMoreFilters((v) => !v)}>
            {showMoreFilters ? 'कमी फिल्टर्स ▲' : 'More Filters ▼'}
          </button>
          <div className="search-form-buttons">
            <button type="button" className="btn-reset" onClick={handleReset}>Reset</button>
            <button type="submit">शोधा</button>
          </div>
        </div>
      </form>

      {errorMsg && <p className="form-error">{errorMsg}</p>}

      <div className="results-bar">
        <label className="sort-control">
          Sort by:
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="profile-grid">
        {rows.map((p) => (
          <Link to={`/profiles/${p.id}`} key={p.id} className="profile-card">
            <div className="profile-card-photo">
              {p.photoUrl ? <img src={p.photoUrl} alt={p.full_name} /> : <div className="photo-placeholder" />}
              <span className="profile-card-badge">{profileCode(p.id, p.profile_type)}</span>
            </div>
            <div className="profile-card-body">
              <h3>{p.full_name}</h3>
              <p className="profile-card-meta">
                {p.age ?? '—'} वर्ष{p.height_cm ? ` • ${p.height_cm} cm` : ''}
              </p>
              <p>🎓 {p.education ?? '—'}</p>
              <p>💼 {p.occupation ?? '—'}</p>
              <p>📍 {p.city ?? '—'}</p>
              <p>💰 {p.income_lpa ? `${p.income_lpa} LPA` : 'undefined'}</p>
              <span className="profile-card-cta">पूर्ण माहिती पहा →</span>
            </div>
          </Link>
        ))}
      </div>

      {!loading && rows.length === 0 && <p>कोणतेही स्थळ सापडले नाही.</p>}

      {totalPages > 1 && (
        <div className="pagination">
          {pageNumbers().map((n, i) =>
            n === 'ellipsis' ? (
              <span key={`e${i}`} className="pagination-ellipsis">…</span>
            ) : (
              <button
                key={n}
                className={`pagination-btn ${n === page ? 'active' : ''}`}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            )
          )}
          <button
            className="pagination-btn"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
