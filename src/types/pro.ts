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
  is_indexable?: boolean;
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
  company_id?: number | null;
  company_name: string;
  company_slug?: string | null;
  company_is_verified?: boolean;
  job_title: string;
  employment_type: string;
  district?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_current: boolean;
  affiliation_status: string;
  affiliation_verified_at?: string | null;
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
  verification_status: 'self_declared' | 'pending' | 'verified' | 'rejected' | 'expired';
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
  recommendations?: RecommendationItem[];
  network_stats?: {
    connections_count: number;
    followers_count: number;
  };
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
    verified_companies?: number;
    open_opportunities?: number;
  };
  trades: TradeCategoryItem[];
  featured_professionals: ProfessionalSummary[];
  featured_projects: PortfolioProjectItem[];
  featured_companies?: CompanySummary[];
  featured_opportunities?: JobOpportunityItem[];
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

// =============================================================================
// MILESTONE 3: COMPANIES, BLU CAREERS, NETWORK, RECOMMENDATIONS & NOTIFICATIONS
// =============================================================================

export interface CompanySummary {
  id: number;
  slug: string;
  name: string;
  tagline?: string | null;
  description?: string | null;
  industry?: string | null;
  company_size?: string | null;
  founded_year?: number | null;
  district?: string | null;
  coverage_districts: string[];
  website?: string | null;
  logo_url?: string | null;
  cover_url?: string | null;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected' | string;
  is_verified: boolean;
  verified_at?: string | null;
  moderation_status: string;
  projects_showcase?: { title: string; district?: string; year?: number; summary?: string }[];
  followers_count: number;
  active_jobs_count: number;
  verified_affiliations_count: number;
  completion_score: number;
  contact?: {
    email?: string | null;
    phone?: string | null;
    whatsapp?: string | null;
  };
  br_number_masked?: string | null;
  verification_note?: string | null;
  pilot_tier?: string;
  active_job_limit?: number;
}

export interface JobOpportunityItem {
  id: number;
  slug: string;
  title: string;
  description?: string;
  employment_type: 'full_time' | 'part_time' | 'fixed_term' | 'contract' | 'apprenticeship' | 'internship' | string;
  district: string;
  location_detail?: string | null;
  country_code?: string;
  is_overseas?: boolean;
  trade_category_id?: number | null;
  trade_category?: { id?: number; slug: string; name: string } | null;
  required_skills?: string[];
  required_qualifications?: string[];
  min_nvq_level?: string | null;
  min_years_experience: number;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string;
  salary_period?: string;
  salary_visibility?: 'public' | 'negotiable' | 'hidden' | string;
  vacancies_count?: number;
  application_instructions?: string | null;
  status?: string;
  moderation_status?: string;
  moderation_note?: string | null;
  is_featured?: boolean;
  accepting_applications?: boolean;
  is_indexable?: boolean;
  published_at?: string | null;
  expires_at?: string | null;
  closed_at?: string | null;
  applications_count?: number;
  is_saved?: boolean;
  has_applied?: boolean;
  company?: {
    id?: number;
    slug: string;
    name: string;
    industry?: string | null;
    district?: string | null;
    is_verified: boolean;
    verification_status?: string;
    logo_url?: string | null;
  } | null;
}

export interface JobApplicationItem {
  id: number;
  job_opportunity_id?: number;
  job_title?: string;
  job_slug?: string;
  applicant_user_id?: number;
  status: string;
  allowed_transitions?: string[];
  cover_note?: string | null;
  shared_fields?: Record<string, boolean>;
  profile_snapshot?: {
    name?: string;
    headline?: string;
    slug?: string;
    primary_trade?: string | null;
    district?: string | null;
    years_experience?: number;
    avatar_url?: string | null;
    contact?: { phone?: string | null; whatsapp?: string | null; email?: string | null };
    verification?: VerificationSummary;
    skills?: string[];
    qualifications?: { title: string; issuer: string; nvq_level?: string | null; verification_status: string }[];
    experiences?: { company_name: string; job_title: string; district?: string | null; affiliation_status: string; is_current: boolean }[];
    portfolio_highlights?: { slug: string; title: string; district?: string | null; completed_year?: number | null; cover_url?: string | null }[];
  };
  employer_private_notes?: string | null;
  submitted_at?: string | null;
  status_updated_at?: string | null;
  withdrawn_at?: string | null;
  opportunity?: {
    id: number;
    slug: string;
    title: string;
    district: string;
    employment_type: string;
    status: string;
    company_name?: string | null;
    company_slug?: string | null;
  } | null;
  timeline?: { from_status?: string | null; to_status: string; note?: string | null; created_at?: string | null }[];
}

export interface RecommendationItem {
  id: number;
  relationship_type: string;
  relationship_context?: string | null;
  evidence_level: 'self_declared' | 'verified_employer_affiliation' | 'verified_project_document' | string;
  evidence_label: string;
  body: string;
  status?: string;
  approved_at?: string | null;
  created_at?: string | null;
  recipient_name?: string | null;
  recipient_slug?: string | null;
  author: {
    user_id?: number;
    name: string;
    headline?: string | null;
    slug?: string | null;
  };
}

export interface BluNotificationItem {
  id: string;
  event_type: string;
  title: string;
  body: string;
  action_url?: string | null;
  meta?: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface ActivityEventItem {
  id: number;
  event_type: string;
  title: string;
  summary?: string | null;
  action_url?: string | null;
  visibility: string;
  created_at: string;
  actor?: { slug: string; name: string; headline?: string | null; avatar_url?: string | null } | null;
  company?: { slug: string; name: string; is_verified: boolean; logo_url?: string | null } | null;
}

export interface PostAuthor {
  /** Null for the Blu team and for members without a public profile. */
  slug: string | null;
  name: string;
  headline?: string | null;
  district?: string | null;
  avatar_url?: string | null;
  primary_trade?: string | null;
  identity_verified: boolean;
  is_team: boolean;
}

export interface PostPhoto {
  id: number;
  url: string | null;
  width?: number | null;
  height?: number | null;
}

/** The article editor's document. The server keeps only the block and mark types listed here. */
export interface ArticleNode {
  type: string;
  attrs?: { level?: number; photo?: number; href?: string; src?: string };
  text?: string;
  marks?: { type: string; attrs?: { href?: string } }[];
  content?: ArticleNode[];
}

export type WorkPostKind = 'update' | 'before_after' | 'article';

export interface WorkPost {
  id: number;
  kind: WorkPostKind;
  title?: string | null;
  body?: string | null;
  content?: ArticleNode | null;
  read_minutes?: number | null;
  category?: { id: number; slug: string; name: string } | null;
  visibility: 'public' | 'connections';
  created_at: string;
  edited_at?: string | null;
  /** This member may change the post. Administrators share every Blu team post. */
  is_mine: boolean;
  like_count: number;
  comment_count: number;
  liked: boolean;
  moderation_status?: string | null;
  moderation_note?: string | null;
  media: PostPhoto[];
  author: PostAuthor;
}

export interface PostComment {
  id: number;
  parent_id: number | null;
  body: string;
  created_at: string;
  edited_at?: string | null;
  author: PostAuthor;
  by_post_author: boolean;
  is_mine: boolean;
  can_delete: boolean;
  replies?: PostComment[];
}

export interface PostCommentPage {
  comments: PostComment[];
  next_after: number | null;
  commenting_as: PostAuthor | null;
}

export interface WorkPostPage {
  posts: WorkPost[];
  /** Set by servers that can search and filter posts by type. */
  searchable?: boolean;
  next_before: number | null;
}
