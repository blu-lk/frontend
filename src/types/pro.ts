export interface TradeCategoryItem {
  id: number;
  slug: string;
  name: string;
  name_en?: string;
  name_si?: string | null;
  name_ta?: string | null;
  description?: string | null;
  icon?: string;
  tier: number;
  published_profiles_count?: number;
}

export interface TradeSkillItem {
  id: number;
  trade_category_id: number | null;
  slug: string;
  name: string;
  name_en?: string;
  name_si?: string | null;
  name_ta?: string | null;
  proficiency?: 'apprentice' | 'skilled' | 'specialist';
  years_used?: number | null;
}

export interface VerificationSummary {
  identity_verified: boolean;
  trade_verified: boolean;
  qualification_verified: boolean;
  any_verified: boolean;
  disclaimer: string;
}

export interface PortfolioMediaItem {
  id: number;
  role: 'cover' | 'gallery' | 'before' | 'after';
  url: string | null;
  width?: number | null;
  height?: number | null;
  caption?: string | null;
  sort_order: number;
}

export interface PortfolioProjectItem {
  id: number;
  slug: string;
  title: string;
  description?: string | null;
  trade_category_id?: number | null;
  trade_category?: { id: number; slug: string; name: string } | null;
  district?: string | null;
  completed_year?: number | null;
  completed_month?: number | null;
  tools_materials: string[];
  skills_used: string[];
  has_before_after: boolean;
  cover_url?: string | null;
  before_media?: PortfolioMediaItem | null;
  after_media?: PortfolioMediaItem | null;
  media: PortfolioMediaItem[];
  sort_order: number;
  is_published?: boolean;
  consent_confirmed?: boolean;
  consent_confirmed_at?: string | null;
  moderation_status?: string;
  moderation_note?: string | null;
  professional?: {
    slug: string;
    name: string;
    headline?: string;
    district?: string | null;
    avatar_url?: string | null;
    verification?: VerificationSummary;
  } | null;
}

export interface WorkExperienceItem {
  id: number;
  company_name: string;
  job_title: string;
  employment_type: string;
  district?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_current: boolean;
  affiliation_status: string;
  summary?: string | null;
}

export interface ProfessionalEducationItem {
  id: number;
  institution: string;
  program_title: string;
  field_of_study?: string | null;
  start_year?: number | null;
  end_year?: number | null;
  is_current: boolean;
  notes?: string | null;
}

export interface ProfessionalQualificationItem {
  id: number;
  qualification_type: 'nvq' | 'vocational' | 'diploma' | 'trade_license' | 'safety' | 'certification';
  title: string;
  issuer: string;
  nvq_level?: string | null;
  certificate_ref_masked?: string | null;
  issued_at?: string | null;
  expires_at?: string | null;
  verification_status: 'self_declared' | 'pending' | 'verified' | 'rejected';
  verified_at?: string | null;
  review_note?: string | null;
}

export interface ContactPreferences {
  show_phone: boolean;
  show_whatsapp: boolean;
  show_email: boolean;
  allow_employer_contact: boolean;
}

export interface ProfessionalSummary {
  id: number;
  slug: string;
  name: string;
  headline: string;
  primary_category?: { id: number; slug: string; name: string; tier: number } | null;
  specializations: string[];
  district?: string | null;
  sub_location?: string | null;
  years_experience: number;
  employment_status?: string;
  open_to_work: boolean;
  available_for_contract: boolean;
  languages: string[];
  avatar_url?: string | null;
  cover_url?: string | null;
  featured_project_cover?: string | null;
  projects_count: number;
  highest_nvq_level?: string | null;
  skills: { id: number; slug: string; name: string }[];
  verification: VerificationSummary;
}

export interface ProfessionalProfileDetail {
  id: number;
  slug: string;
  name: string;
  headline: string;
  bio?: string | null;
  primary_category_id?: number | null;
  primary_category?: { id: number; slug: string; name: string; tier: number } | null;
  specializations: string[];
  district?: string | null;
  sub_location?: string | null;
  years_experience: number;
  employment_status?: string;
  employment_preferences: string[];
  open_to_work: boolean;
  available_for_contract: boolean;
  languages: string[];
  website?: string | null;
  card_theme: 'graphite' | 'alabaster' | 'cobalt' | string;
  avatar_url?: string | null;
  cover_url?: string | null;
  verification: VerificationSummary;
  contact_availability: {
    whatsapp: boolean;
    phone: boolean;
    email: boolean;
  };
  skills: TradeSkillItem[];
  experiences: WorkExperienceItem[];
  educations: ProfessionalEducationItem[];
  qualifications: ProfessionalQualificationItem[];
  projects: PortfolioProjectItem[];
  is_indexable: boolean;
  updated_at?: string | null;
  // Private owner fields
  phone?: string | null;
  whatsapp_number?: string | null;
  email?: string | null;
  contact_preferences?: ContactPreferences;
  visibility?: 'private' | 'unlisted' | 'public';
  published?: boolean;
  indexable?: boolean;
  public_opted_in_at?: string | null;
  completion_score?: number;
  moderation_status?: string;
  moderation_note?: string | null;
  profile_views_count?: number;
}

export interface ProfileCompletionData {
  score: number;
  checklist: { key: string; label: string; done: boolean; weight: number }[];
}

export interface BluCardPayload {
  slug: string;
  canonical_url: string;
  card_url: string;
  name: string;
  headline: string;
  primary_trade?: string | null;
  district?: string | null;
  years_experience: number;
  open_to_work: boolean;
  available_for_contract: boolean;
  card_theme: 'graphite' | 'alabaster' | 'cobalt' | string;
  avatar_url?: string | null;
  website?: string | null;
  top_skills: string[];
  verification: VerificationSummary;
  contact: {
    phone?: string | null;
    whatsapp?: string | null;
    whatsapp_url?: string | null;
    email?: string | null;
  };
}

export interface TaxonomiesBootstrap {
  locale: 'en' | 'si' | 'ta';
  categories: TradeCategoryItem[];
  skills: TradeSkillItem[];
  districts: string[];
  nvq_levels: { code: string; label: string }[];
}

export interface PublicHomeV1Payload {
  counts: {
    published_professionals: number;
    published_projects: number;
    trade_categories: number;
  };
  trades: TradeCategoryItem[];
  featured_professionals: ProfessionalSummary[];
  featured_projects: PortfolioProjectItem[];
  blogs: {
    id: number;
    title: string;
    excerpt?: string | null;
    reading_minutes?: number;
    author_name?: string | null;
    attchments?: string[];
    created_at?: string | null;
  }[];
}
