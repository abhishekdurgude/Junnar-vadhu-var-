export type ProfileType = 'male' | 'female' | 'divorced_male' | 'divorced_female';

export interface Profile {
  id: string;
  profile_type: ProfileType;
  full_name: string;
  date_of_birth: string;
  age?: number;
  gender: string;
  marital_status: string;
  country: string | null;
  state: string | null;
  city: string | null;
  area: string | null;
  education: string | null;
  college: string | null;
  qualification: string | null;
  occupation: string | null;
  company: string | null;
  experience_years: number | null;
  income_lpa: number | null;
  height_cm: number | null;
  about_me: string | null;
  hobbies: string | null;
  lifestyle: string | null;
  religion: string | null;
  caste: string | null;
  blood_group: string | null;
  rashi: string | null;
  gan: string | null;
  nadi: string | null;
  devak: string | null;
  birth_place: string | null;
  birth_time: string | null;
  father_occupation: string | null;
  mother_occupation: string | null;
  siblings: string | null;
  partner_expectations: string | null;
  weight_kg: number | null;
  spectacle_lens: string | null;
  complexion: string | null;
  gotra: string | null;
  mangal: string | null;
  diet: string | null;
  nakshatra: string | null;
  charan: string | null;
  father_name: string | null;
  mother_name: string | null;
  brother: string | null;
  sister: string | null;
  mama: string | null;
  relatives: string | null;
  parents_residing_in: string | null;
  native_place: string | null;
  family_wealth: string | null;
  expected_age_diff: string | null;
  expected_height: string | null;
  expected_education: string | null;
  expected_occupation: string | null;
  expected_mangal: string | null;
  preferred_city: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ProfilePhoto {
  id: string;
  profile_id: string;
  storage_path: string;
  is_primary: boolean;
}

export interface AdminDashboardStats {
  total_profiles: number;
  male_count: number;
  female_count: number;
  divorced_male_count: number;
  divorced_female_count: number;
  active_profiles: number;
  inactive_profiles: number;
  total_profile_views: number;
  total_contact_views: number;
}
