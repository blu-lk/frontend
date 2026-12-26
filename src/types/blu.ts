export interface BluCategory {
  id: number;
  name: string;
  description?: string | null;
  color?: string | null;
  status?: number;
  is_featured?: number;
  category_image?: string | null;
  services?: number;
}

export interface BluService {
  id: number;
  name: string;
  category_id: number;
  subcategory_id?: number | null;
  category_name?: string | null;
  subcategory_name?: string | null;
  worker_id: number;
  worker_name?: string | null;
  worker_image?: string | null;
  price: number;
  price_format?: string;
  type?: 'fixed' | 'hourly' | 'free' | string;
  discount?: number;
  duration?: string | null;
  description?: string | null;
  is_featured?: number;
  attchments?: string[];
  total_review?: number;
  total_rating?: number;
  is_slot?: number;
  visit_type?: string | null;
}

export interface BluReview {
  id: number;
  rating: number;
  review?: string | null;
  customer_name?: string | null;
  profile_image?: string | null;
  created_at?: string;
}

export interface BluServiceDetailResponse {
  service_detail: BluService;
  provider?: BluWorker;
  rating_data?: BluReview[];
  related_service?: BluService[];
  service_faq?: { id: number; title: string; description: string }[];
  serviceaddon?: { id: number; name: string; price: number; serviceaddon_image?: string }[];
}

export interface BluWorker {
  id: number;
  display_name: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  contact_number?: string;
  profile_image?: string | null;
  description?: string | null;
  designation?: string | null;
  address?: string | null;
  city_name?: string | null;
  is_verify_worker?: number | boolean;
  providers_service_rating?: number;
  total_services?: number;
  total_booking?: number;
  created_at?: string;
}

export interface BluBlog {
  id: number;
  title: string;
  excerpt?: string | null;
  reading_minutes?: number;
  description?: string | null;
  author_name?: string | null;
  author_image?: string | null;
  total_views?: number;
  attchments?: string[];
  created_at?: string;
}

export interface BluUser {
  is_email_verified?: boolean;
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  display_name?: string;
  email: string;
  contact_number?: string | null;
  address?: string | null;
  user_type: 'user' | 'worker' | 'admin' | string;
  account_intent?: 'professional' | 'employer' | 'both' | 'legacy' | string;
  preferred_locale?: 'en' | 'si' | 'ta' | string;
  is_privileged?: boolean;
  is_identity_verified?: boolean;
  is_qualification_verified?: boolean;
  worker_verification_badge?: string | null;
  trust_score?: number;
  trust_score_level?: string | null;
  legacy_opt_in_required?: boolean;
  has_legacy_history?: boolean;
  professional_profile?: {
    id: number;
    slug: string;
    published: boolean;
    indexable: boolean;
    avatar_url?: string | null;
    primary_category_id?: number | null;
  } | null;
  profile_image?: string | null;
  user_role?: string[];
}

export interface BluBooking {
  id: number;
  service_id: number;
  service_name?: string;
  service_attchments?: string[];
  customer_id: number;
  customer_name?: string;
  worker_id?: number;
  provider_name?: string;
  worker_name?: string;
  date: string;
  booking_slot?: string | null;
  status: string;
  status_label?: string;
  address?: string;
  description?: string;
  price?: number;
  total_amount?: number;
  payment_status?: string | null;
  payment_method?: string | null;
  created_at?: string;
}

export interface HomePayload {
  brand?: {
    version: string;
    palette: Record<string, string>;
  };
  app_links?: {
    customer_android: string;
    customer_ios: string;
    provider_android: string;
    provider_ios: string;
  };
  stats: {
    services: number;
    published_services?: number;
    categories: number;
    workers: number;
  };
  categories: BluCategory[];
  featured_services: BluService[];
  blogs: BluBlog[];
  site: {
    name: string;
    tagline: string;
    email: string;
    phone: string;
    address: string;
  };
}

export interface AvailabilityResponse {
  slots: { time: string; label?: string; available?: boolean }[] | string[];
  scheduled: boolean;
  timezone: string;
}

export interface PayHereCheckoutData {
  action?: string;
  checkout_url?: string;
  fields?: Record<string, string | number>;
  sandbox?: boolean;
  merchant_id?: string;
  order_id?: string;
  amount?: string;
  currency?: string;
  hash?: string;
  [key: string]: unknown;
}

export interface ToolWorkspaceItem {
  id: string;
  kind: 'docs' | 'sheets' | 'notes' | 'diagrams' | 'business' | 'home';
  title: string;
  folder?: string | null;
  favourite?: boolean;
  version: number;
  payload?: Record<string, unknown>;
  updated_at: string;
  deleted_at?: string | null;
}
