export type MatchUrgency = 'urgent' | 'this_week' | 'flexible';
export type MatchStatus = 'open' | 'matched_full' | 'completed' | 'closed' | 'moderated_hidden';

/** A job as anyone may see it: no client name or number. */
export interface MatchJob {
  uuid: string;
  reference_code: string;
  title: string;
  description: string | null;
  trade_category: { id: number; slug: string; name: string } | null;
  district: string;
  area: string | null;
  urgency: MatchUrgency;
  budget_min: number | null;
  budget_max: number | null;
  currency: string;
  photo_url: string | null;
  max_matches: number;
  matches_count: number;
  slots_left: number;
  status: MatchStatus;
  is_expired: boolean;
  expires_at: string | null;
  created_at: string | null;
}

/** The same job for the client who posted it. */
export interface ClientMatchJob extends MatchJob {
  client_name: string;
  client_whatsapp: string;
  selected_profile_id: number | null;
}

export interface MatchedProfessional {
  swipe_id: number;
  profile_id: number;
  name: string;
  slug: string;
  profile_is_public: boolean;
  avatar_url: string | null;
  headline: string | null;
  district: string | null;
  years_experience: number;
  is_identity_verified: boolean;
  verified_qualifications_count: number;
  published_projects_count: number;
  phone: string | null;
  whatsapp: string | null;
  whatsapp_url: string | null;
  quote_min_lkr: number | null;
  quote_max_lkr: number | null;
  availability_note: string | null;
  matched_at: string | null;
  is_selected: boolean;
}

/** A professional's own match. Contact details are null when the job was hidden by Blu. */
export interface ProMatch {
  swipe_id: number;
  request: MatchJob;
  is_selected: boolean;
  quote_min_lkr: number | null;
  quote_max_lkr: number | null;
  availability_note: string | null;
  whatsapp_clicked_at: string | null;
  warranty_issued_at: string | null;
  matched_at: string | null;
  shared: {
    identity_verified: boolean;
    verified_qualifications_count: number;
    profile_is_public: boolean;
    profile_url: string | null;
  };
  client_name: string | null;
  client_whatsapp: string | null;
  whatsapp_e164: string | null;
  whatsapp_message: { intro: string; outro: string | null } | null;
  whatsapp_quote_url: string | null;
}
