import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { getSignedPhotoUrl } from '../../lib/photos';
import type { Profile, ProfilePhoto } from '../../types';

type EditableProfile = Omit<Profile, 'id' | 'created_at' | 'is_active'>;

const FIELD_GROUPS: Array<{ title: string; fields: Array<{ key: keyof EditableProfile; label: string; type?: string }> }> = [
  {
    title: 'Basic Information',
    fields: [
      { key: 'full_name', label: 'Full Name' },
      { key: 'date_of_birth', label: 'Date of Birth', type: 'date' },
      { key: 'gender', label: 'Gender' },
      { key: 'marital_status', label: 'Marital Status' },
    ],
  },
  {
    title: 'Religion & Caste',
    fields: [
      { key: 'religion', label: 'Religion' },
      { key: 'caste', label: 'Caste' },
    ],
  },
  {
    title: 'Horoscope',
    fields: [
      { key: 'blood_group', label: 'Blood Group' },
      { key: 'rashi', label: 'Rashi' },
      { key: 'gan', label: 'Gan' },
      { key: 'nadi', label: 'Nadi' },
      { key: 'devak', label: 'Devak' },
      { key: 'birth_place', label: 'Birth Place' },
      { key: 'birth_time', label: 'Birth Time' },
    ],
  },
  {
    title: 'Location',
    fields: [
      { key: 'country', label: 'Country' },
      { key: 'state', label: 'State' },
      { key: 'city', label: 'City' },
      { key: 'area', label: 'Area' },
    ],
  },
  {
    title: 'Education',
    fields: [
      { key: 'education', label: 'Education' },
      { key: 'college', label: 'College' },
      { key: 'qualification', label: 'Qualification' },
    ],
  },
  {
    title: 'Career',
    fields: [
      { key: 'occupation', label: 'Occupation' },
      { key: 'company', label: 'Company' },
      { key: 'experience_years', label: 'Experience (years)', type: 'number' },
      { key: 'income_lpa', label: 'Income (LPA)', type: 'number' },
    ],
  },
  {
    title: 'Personal',
    fields: [
      { key: 'height_cm', label: 'Height (cm)', type: 'number' },
      { key: 'about_me', label: 'About Me' },
      { key: 'hobbies', label: 'Hobbies' },
      { key: 'lifestyle', label: 'Lifestyle' },
    ],
  },
  {
    title: 'Family',
    fields: [
      { key: 'father_occupation', label: "Father's Occupation" },
      { key: 'mother_occupation', label: "Mother's Occupation" },
      { key: 'siblings', label: 'Siblings' },
    ],
  },
  {
    title: 'Partner Expectations',
    fields: [
      { key: 'partner_expectations', label: 'Expectations' },
    ],
  },
];

export function AdminProfileEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<Partial<Profile>>({});
  const [phone, setPhone] = useState('');
  const [photos, setPhotos] = useState<ProfilePhoto[]>([]);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    const [{ data: profile, error: profileError }, { data: privateRow }, { data: photoRows }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', id).maybeSingle(),
      supabase.from('profile_private').select('phone_number').eq('profile_id', id).maybeSingle(),
      supabase.from('profile_photos').select('*').eq('profile_id', id).order('is_primary', { ascending: false }),
    ]);

    if (profileError || !profile) {
      setError('Profile not found.');
      setLoading(false);
      return;
    }

    setForm(profile);
    setPhone(privateRow?.phone_number ?? '');
    setPhotos((photoRows as ProfilePhoto[]) ?? []);

    const urls: Record<string, string> = {};
    for (const p of (photoRows as ProfilePhoto[]) ?? []) {
      const url = await getSignedPhotoUrl(p.storage_path);
      if (url) urls[p.id] = url;
    }
    setPhotoUrls(urls);

    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [id]);

  function handleChange(key: keyof EditableProfile, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setMessage(null);
    setError(null);

    const { id: _id, created_at: _created, is_active: _active, ...updatable } = form as Profile;

    const { error: profileError } = await supabase.from('profiles').update(updatable).eq('id', id);
    if (profileError) {
      setError(profileError.message);
      setSaving(false);
      return;
    }

    const { error: phoneError } = await supabase
      .from('profile_private')
      .upsert({ profile_id: id, phone_number: phone });
    if (phoneError) {
      setError(phoneError.message);
      setSaving(false);
      return;
    }

    setMessage('Saved.');
    setSaving(false);
  }

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    if (!id || !e.target.files?.length) return;
    const file = e.target.files[0];
    const path = `${id}/${crypto.randomUUID()}-${file.name}`;

    const { error: uploadError } = await supabase.storage.from('profile-photos').upload(path, file);
    if (uploadError) {
      setError(uploadError.message);
      return;
    }

    const makesFirst = photos.length === 0;
    const { error: insertError } = await supabase.from('profile_photos').insert({
      profile_id: id,
      storage_path: path,
      is_primary: makesFirst,
    });
    if (insertError) {
      setError(insertError.message);
      return;
    }

    load();
  }

  async function handleSetPrimary(photo: ProfilePhoto) {
    if (!id) return;
    await supabase.from('profile_photos').update({ is_primary: false }).eq('profile_id', id);
    await supabase.from('profile_photos').update({ is_primary: true }).eq('id', photo.id);
    load();
  }

  async function handleDeletePhoto(photo: ProfilePhoto) {
    if (!confirm('Delete this photo?')) return;
    await supabase.storage.from('profile-photos').remove([photo.storage_path]);
    await supabase.from('profile_photos').delete().eq('id', photo.id);
    load();
  }

  if (loading) return <div className="page">Loading...</div>;
  if (error && !form.full_name) return <div className="page"><p className="form-error">{error}</p></div>;

  return (
    <div className="page">
      <button className="btn-link" onClick={() => navigate('/admin/profiles')}>&larr; Back to profiles</button>
      <h1>Edit Profile</h1>

      <form onSubmit={handleSave} className="admin-edit-form">
        {FIELD_GROUPS.map((group) => (
          <fieldset key={group.title}>
            <legend>{group.title}</legend>
            {group.fields.map((f) => (
              <label key={f.key}>
                {f.label}
                <input
                  type={f.type ?? 'text'}
                  value={(form[f.key] as string | number | undefined) ?? ''}
                  onChange={(e) => handleChange(f.key, e.target.value)}
                />
              </label>
            ))}
          </fieldset>
        ))}

        <fieldset>
          <legend>Contact</legend>
          <label>
            Phone Number
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
        </fieldset>

        {message && <p className="form-success">{message}</p>}
        {error && <p className="form-error">{error}</p>}

        <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </form>

      <section>
        <h2>Photos</h2>
        <input type="file" accept="image/*" onChange={handlePhotoUpload} />
        <div className="admin-photo-grid">
          {photos.map((p) => (
            <div key={p.id} className="admin-photo-item">
              {photoUrls[p.id] && <img src={photoUrls[p.id]} alt="" />}
              <div>
                {p.is_primary ? <span>Primary</span> : (
                  <button className="btn-link" onClick={() => handleSetPrimary(p)}>Set Primary</button>
                )}
                <button className="btn-link danger" onClick={() => handleDeletePhoto(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
