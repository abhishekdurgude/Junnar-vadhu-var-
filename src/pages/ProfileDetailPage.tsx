import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { getSignedPhotoUrl } from '../lib/photos';
import { profileCode } from '../lib/profileCode';
import { Lightbox } from '../components/Lightbox';
import type { Profile, ProfilePhoto } from '../types';

interface SimilarProfile {
  id: string;
  full_name: string;
  profile_type: Profile['profile_type'];
  age: number | null;
  city: string | null;
  photoUrl: string | null;
}

function Field({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className="info-field">
      <span className="info-label">{label}</span>
      <span className="info-value">{value}</span>
    </div>
  );
}

export function ProfileDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<(Profile & { age: number | null }) | null>(null);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [revealing, setRevealing] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [similarProfiles, setSimilarProfiles] = useState<SimilarProfile[]>([]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      setPhone(null);
      setActivePhoto(0);

      const { data: profileData, error: profileError } = await supabase
        .from('profiles_with_age')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (cancelled) return;

      if (profileError || !profileData) {
        setError('Profile not found or not visible.');
        setLoading(false);
        return;
      }
      setProfile(profileData);

      const { data: photos } = await supabase
        .from('profile_photos')
        .select('*')
        .eq('profile_id', id)
        .order('is_primary', { ascending: false });

      const urls = await Promise.all(
        ((photos ?? []) as ProfilePhoto[]).map((p) => getSignedPhotoUrl(p.storage_path))
      );
      if (!cancelled) setPhotoUrls(urls.filter((u): u is string => !!u));

      await supabase.rpc('record_profile_view', { target_profile_id: id });

      const { data: credits } = await supabase.rpc('my_contact_credits');
      if (!cancelled) setCreditsRemaining(credits ?? null);

      const { data: similar } = await supabase
        .from('profiles_with_age')
        .select('id, full_name, profile_type, age, city')
        .eq('is_active', true)
        .eq('profile_type', profileData.profile_type)
        .neq('id', id)
        .limit(3);

      if (!cancelled && similar) {
        const withPhotos = await Promise.all(
          similar.map(async (s) => {
            const { data: photo } = await supabase
              .from('profile_photos')
              .select('storage_path')
              .eq('profile_id', s.id)
              .eq('is_primary', true)
              .maybeSingle();
            const photoUrl = photo ? await getSignedPhotoUrl(photo.storage_path) : null;
            return { ...s, photoUrl };
          })
        );
        setSimilarProfiles(withPhotos);
      }

      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleViewContact() {
    if (!id) return;
    setRevealing(true);
    setError(null);
    const { data, error } = await supabase.rpc('view_contact', { target_profile_id: id });
    setRevealing(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (data === null) {
      setError('Contact number is blank for this profile.');
      return;
    }
    setPhone(data);
    const { data: credits } = await supabase.rpc('my_contact_credits');
    setCreditsRemaining(credits ?? null);
  }

  if (loading) return <div className="page">Loading...</div>;
  if (error && !profile) return <div className="page"><p className="form-error">{error}</p></div>;
  if (!profile) return null;

  const code = profileCode(profile.id, profile.profile_type);

  return (
    <div className="page profile-detail-page">
      <Link to="/profiles" className="back-link">← सर्व स्थळांकडे परत जा</Link>

      <div className="profile-detail">
        <div className="profile-detail-gallery">
          {photoUrls.length > 0 ? (
            <>
              <img
                className="profile-detail-main-photo"
                src={photoUrls[activePhoto]}
                alt={`${profile.full_name} ${activePhoto + 1}`}
                onClick={() => setLightboxUrl(photoUrls[activePhoto])}
              />
              {photoUrls.length > 1 && (
                <div className="profile-detail-thumbs">
                  {photoUrls.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`${profile.full_name} thumbnail ${i + 1}`}
                      className={i === activePhoto ? 'active' : ''}
                      onClick={() => setActivePhoto(i)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="photo-placeholder large" />
          )}
        </div>

        {lightboxUrl && (
          <Lightbox src={lightboxUrl} alt={profile.full_name} onClose={() => setLightboxUrl(null)} />
        )}

        <div className="profile-detail-info">
          <div className="profile-detail-heading">
            <h1>{profile.full_name}</h1>
            <span className="profile-code">Profile ID: {code}</span>
          </div>

          <div className="info-card">
            <h2>मूलभूत माहिती <span className="section-eyebrow-inline">Basic Information</span></h2>
            <div className="info-grid">
              <Field label="👤 वय" value={profile.age ? `${profile.age} वर्षे` : null} />
              <Field label="📏 उंची" value={profile.height_cm ? `${profile.height_cm} cm` : null} />
              <Field label="📍 ठिकाण" value={[profile.city, profile.state].filter(Boolean).join(', ') || null} />
              <Field label="🎓 शिक्षण" value={profile.qualification ?? profile.education} />
              <Field label="💼 व्यवसाय" value={profile.occupation ? `${profile.occupation}${profile.company ? ` — ${profile.company}` : ''}` : null} />
              <Field label="💰 उत्पन्न" value={profile.income_lpa ? `${profile.income_lpa} LPA` : null} />
            </div>
          </div>

          <section>
            <h2>व्यक्तीची माहिती <span className="section-eyebrow-inline">About</span></h2>
            <p>{profile.about_me ?? 'No description provided.'}</p>
          </section>

          <section>
            <h2>धर्म व जात <span className="section-eyebrow-inline">Religion &amp; Caste</span></h2>
            <div className="info-grid">
              <Field label="Religion" value={profile.religion} />
              <Field label="Caste" value={profile.caste} />
              <Field label="Gotra" value={profile.gotra} />
            </div>
          </section>

          <section>
            <h2>शारीरिक माहिती <span className="section-eyebrow-inline">Physical Attributes</span></h2>
            <div className="info-grid">
              <Field label="Height" value={profile.height_cm ? `${profile.height_cm} cm` : null} />
              <Field label="Weight" value={profile.weight_kg ? `${profile.weight_kg} kg` : null} />
              <Field label="Blood Group" value={profile.blood_group} />
              <Field label="Complexion" value={profile.complexion} />
              <Field label="Spectacle / Lens" value={profile.spectacle_lens} />
              <Field label="Diet" value={profile.diet} />
            </div>
          </section>

          <section>
            <h2>🔮 कुंडलीची माहिती <span className="section-eyebrow-inline">Horoscope Details</span></h2>
            <div className="info-grid">
              <Field label="Rashi" value={profile.rashi} />
              <Field label="Nakshatra" value={profile.nakshatra} />
              <Field label="Gan" value={profile.gan} />
              <Field label="Nadi" value={profile.nadi} />
              <Field label="Charan" value={profile.charan} />
              <Field label="Mangal" value={profile.mangal} />
              <Field label="Devak" value={profile.devak} />
              <Field label="Birth Place" value={profile.birth_place} />
              <Field label="Birth Time" value={profile.birth_time} />
            </div>
          </section>

          <section>
            <h2>👨‍👩‍👧‍👦 कौटुंबिक माहिती <span className="section-eyebrow-inline">Family Background</span></h2>
            <div className="info-grid">
              <Field label="Father" value={profile.father_name ?? profile.father_occupation} />
              <Field label="Mother" value={profile.mother_name ?? profile.mother_occupation} />
              <Field label="Brother" value={profile.brother} />
              <Field label="Sister" value={profile.sister} />
              <Field label="Mama" value={profile.mama} />
              <Field label="Relatives" value={profile.relatives} />
              <Field label="Parents Residing In" value={profile.parents_residing_in} />
              <Field label="Native Place" value={profile.native_place} />
              <Field label="Family Wealth" value={profile.family_wealth} />
              {!profile.brother && !profile.sister && (
                <Field label="Siblings" value={profile.siblings} />
              )}
            </div>
          </section>

          <section>
            <h2>💍 अपेक्षा <span className="section-eyebrow-inline">Partner Expectations</span></h2>
            <div className="info-grid">
              <Field label="Expected Age Difference" value={profile.expected_age_diff} />
              <Field label="Expected Height" value={profile.expected_height} />
              <Field label="Expected Education" value={profile.expected_education} />
              <Field label="Expected Occupation" value={profile.expected_occupation} />
              <Field label="Mangal" value={profile.expected_mangal} />
              <Field label="Preferred City" value={profile.preferred_city} />
            </div>
          </section>

          {profile.hobbies && (
            <section>
              <h2>छंद <span className="section-eyebrow-inline">Hobbies</span></h2>
              <p>{profile.hobbies}</p>
            </section>
          )}

          {profile.partner_expectations && (
            <section>
              <h2>इतर अपेक्षा <span className="section-eyebrow-inline">Other Expectations</span></h2>
              <p>{profile.partner_expectations}</p>
            </section>
          )}
        </div>

        <aside className="profile-contact-card">
          <h2>या स्थळामध्ये स्वारस्य आहे?</h2>
          <p className="profile-contact-code">Profile Code: <strong>{code}</strong></p>
          {phone ? (
            <p className="phone-number">{phone}</p>
          ) : (
            <>
              <p className="phone-masked">**************</p>
              {creditsRemaining !== null && (
                <p className="credits-remaining">Contact Views Remaining: {creditsRemaining} / 10</p>
              )}
              <button className="btn-contact-reveal" onClick={handleViewContact} disabled={revealing}>
                {revealing ? 'कृपया थांबा...' : '📱 संपर्क माहिती मिळवा'}
              </button>
            </>
          )}
          {error && <p className="form-error">{error}</p>}
          <a
            href={`https://wa.me/917977208361?text=${encodeURIComponent(`नमस्कार, मला ${code} या स्थळाची माहिती हवी आहे.`)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-whatsapp-contact"
          >
            💬 WhatsApp वर संपर्क करा
          </a>
        </aside>
      </div>

      {similarProfiles.length > 0 && (
        <section className="similar-profiles-section">
          <h2>तुमच्यासाठी आणखी काही स्थळे</h2>
          <div className="similar-profiles-grid">
            {similarProfiles.map((s) => (
              <Link to={`/profiles/${s.id}`} key={s.id} className="similar-profile-card">
                <div className="similar-profile-photo">
                  {s.photoUrl ? <img src={s.photoUrl} alt={s.full_name} /> : <div className="photo-placeholder" />}
                </div>
                <div className="similar-profile-body">
                  <h3>{s.full_name}</h3>
                  <p>{s.age ? `${s.age} वर्षे` : '—'}{s.city ? ` • ${s.city}` : ''}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
