'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  Flag,
  FolderKanban,
  LayoutDashboard,
  Layers,
  Lock,
  Mail,
  MessageSquareQuote,
  Newspaper,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Store,
  Tags,
  Trash2,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { isAdminUser, useAuth } from '@/lib/auth';
import { DashboardShell, type DashboardNavItem } from '@/components/dashboard/DashboardShell';
import { BluLogo } from '@/components/brand/BluLogo';
import { HARDWARE_CATEGORIES, SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';
import {
  AdminOverviewPanel,
  type AdminInsightsPayload,
} from '@/components/admin/AdminOverviewPanel';
import { AdminBlogReviews } from '@/components/admin/AdminBlogReviews';
import { AdminPostsPanel } from '@/components/admin/AdminPostsPanel';
import {
  AdminOpenSourceRequestsPanel,
  type AdminOpenSourceRequestRow,
} from '@/components/admin/AdminOpenSourceRequestsPanel';
import {
  AdminAudiencePanel,
  AdminBlogsPanel,
  AdminMatchRequestsPanel,
  AdminProjectsPanel,
  AdminTaxonomyPanel,
  AdminToolsPanel,
  AdminUsersPanel,
  type AdminBlogRow,
  type AdminContactRow,
  type AdminProjectRow,
  type AdminSkillRow,
  type AdminSubscriberRow,
  type AdminToolRow,
  type AdminTradeCategoryRow,
  type AdminUserRow,
} from '@/components/admin/AdminOperationsTabs';

type AdminTab =
  | 'overview'
  | 'users'
  | 'kyc'
  | 'qualifications'
  | 'profiles'
  | 'projects'
  | 'posts'
  | 'companies'
  | 'opportunities'
  | 'employers'
  | 'blogs'
  | 'hardware'
  | 'match'
  | 'tools'
  | 'opensource'
  | 'taxonomy'
  | 'audience'
  | 'recommendations'
  | 'reports'
  | 'audit';

interface AdminHardwareStoreRow {
  id: number;
  slug: string;
  name: string;
  contact_name: string;
  phone: string;
  whatsapp?: string | null;
  email?: string | null;
  district: string;
  area?: string | null;
  address: string;
  categories?: string[];
  maps_url?: string | null;
  website?: string | null;
  opening_hours?: string | null;
  notes?: string | null;
  status: 'pending' | 'approved' | 'rejected' | string;
  source?: string;
  is_featured: boolean;
  review_notes?: string | null;
  created_at?: string;
}

interface AdminMetrics {
  published_profiles: number;
  total_profiles: number;
  restricted_profiles: number;
  published_projects: number;
  pending_kyc_documents: number;
  pending_blogs?: number;
  pending_company_verifications?: number;
  verified_companies?: number;
  open_opportunities?: number;
  suspended_companies?: number;
  pending_qualifications: number;
  open_reports: number;
  new_employer_inquiries: number;
  pending_hardware_stores?: number;
  approved_hardware_stores?: number;
  new_open_source_requests?: number;
}

interface AdminCompanyRow {
  id: number;
  name: string;
  slug: string;
  industry?: string | null;
  district?: string | null;
  verification_status: string;
  moderation_status: string;
  opportunities_count?: number;
  active_memberships_count?: number;
  verification_records?: {
    id: number;
    br_reference?: string | null;
    document_type?: string;
    original_name?: string | null;
    file_url?: string | null;
    status: string;
  }[];
}

function hasPendingRecords(company: AdminCompanyRow): boolean {
  return Boolean(company.verification_records?.some((r) => r.status === 'pending'));
}

interface AdminOpportunityRow {
  id: number;
  slug: string;
  title: string;
  district: string;
  employment_type: string;
  status: string;
  moderation_status: string;
  company?: { id: number; name: string; slug: string; verification_status: string } | null;
}

interface AdminRecommendationRow {
  id: number;
  relationship_type: string;
  evidence_level: string;
  body: string;
  status: string;
  moderation_status: string;
  recipient_profile?: { id: number; name: string; slug: string } | null;
  author?: { id: number; display_name?: string; first_name?: string; email?: string } | null;
}

interface AdminProfileRow {
  id: number;
  user_id: number;
  slug: string;
  name: string;
  headline: string;
  district?: string;
  trade?: string;
  published: boolean;
  visibility: string;
  completion_score: number;
  moderation_status: string;
  moderation_note?: string | null;
  user_status: number;
  email?: string;
}

interface AdminQualificationRow {
  id: number;
  title: string;
  issuer: string;
  nvq_level?: string | null;
  verification_status: string;
  profile?: { id: number; slug: string; name: string };
  verification_document?: {
    id: number;
    original_filename?: string | null;
    file_url?: string | null;
    status?: string;
  } | null;
}

interface AdminReportRow {
  id: number;
  reportable_type: string;
  reportable_id: number;
  reason: string;
  details?: string | null;
  status: string;
  resolution_note?: string | null;
  created_at?: string;
}

interface AdminKycDoc {
  id: number;
  user_id: number;
  verification_type: string;
  document_type: string;
  original_filename?: string | null;
  file_url?: string | null;
  status: string;
  user?: {
    first_name?: string;
    last_name?: string;
    display_name?: string;
    email?: string;
    blu_profile?: { name?: string | null } | null;
  };
}

function extractList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const record = payload as { data?: unknown };
    if (Array.isArray(record.data)) return record.data as T[];
    if (record.data && typeof record.data === 'object') {
      const nested = (record.data as { data?: unknown }).data;
      if (Array.isArray(nested)) return nested as T[];
    }
  }
  return [];
}

interface AdminEmployerInquiry {
  id: number;
  organization_name: string;
  organization_type: string;
  contact_name: string;
  email: string;
  district?: string;
  hiring_volume?: string;
  status: string;
  created_at?: string;
}

interface AdminAuditRow {
  id: number;
  target_type: string;
  target_id: number;
  action: string;
  reason?: string | null;
  created_at?: string;
  admin?: { first_name?: string; last_name?: string; email?: string };
}

export default function AdminModerationConsolePage() {
  const router = useRouter();
  const { user, authenticated, loading, login, logout } = useAuth();
  const isAdmin = isAdminUser(user);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [insights, setInsights] = useState<AdminInsightsPayload | null>(null);
  const [profiles, setProfiles] = useState<AdminProfileRow[]>([]);
  const [usersList, setUsersList] = useState<AdminUserRow[]>([]);
  const [projectsList, setProjectsList] = useState<AdminProjectRow[]>([]);
  const [blogsList, setBlogsList] = useState<AdminBlogRow[]>([]);
  const [toolsList, setToolsList] = useState<AdminToolRow[]>([]);
  const [openSourceRequests, setOpenSourceRequests] = useState<AdminOpenSourceRequestRow[]>([]);
  const [subscribersList, setSubscribersList] = useState<AdminSubscriberRow[]>([]);
  const [contactsList, setContactsList] = useState<AdminContactRow[]>([]);
  const [taxCategories, setTaxCategories] = useState<AdminTradeCategoryRow[]>([]);
  const [taxSkills, setTaxSkills] = useState<AdminSkillRow[]>([]);
  const [qualifications, setQualifications] = useState<AdminQualificationRow[]>([]);
  const [reports, setReports] = useState<AdminReportRow[]>([]);
  const [kycDocs, setKycDocs] = useState<AdminKycDoc[]>([]);
  const [inquiries, setInquiries] = useState<AdminEmployerInquiry[]>([]);
  const [companies, setCompanies] = useState<AdminCompanyRow[]>([]);
  const [opportunities, setOpportunities] = useState<AdminOpportunityRow[]>([]);
  const [recommendations, setRecommendations] = useState<AdminRecommendationRow[]>([]);
  const [hardwareStores, setHardwareStores] = useState<AdminHardwareStoreRow[]>([]);
  const [hardwareFilter, setHardwareFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [hardwareSourceFilter, setHardwareSourceFilter] = useState<'all' | 'submitted' | 'osm' | 'admin'>('all');
  const [showAddHardware, setShowAddHardware] = useState(false);
  const [newHw, setNewHw] = useState({
    name: '',
    contact_name: '',
    phone: '',
    email: '',
    district: 'Colombo',
    area: '',
    address: '',
    maps_url: '',
    notes: '',
    categories: ['electrical'] as string[],
    is_featured: false,
  });
  const [issuedInvites, setIssuedInvites] = useState<Record<number, string>>({});
  const [auditLogs, setAuditLogs] = useState<AdminAuditRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [mutatingKey, setMutatingKey] = useState<string | null>(null);
  const [flash, setFlash] = useState('');
  const [actionError, setActionError] = useState('');
  const [reviewNote, setReviewNote] = useState('');

  // Standalone admin login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showAdminPw, setShowAdminPw] = useState(false);
  const [rememberAdmin, setRememberAdmin] = useState(true);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const loadAdminData = useCallback(async () => {
    setBusy(true);
    try {
      const [
        ov,
        ins,
        profs,
        quals,
        reps,
        kyc,
        emps,
        comps,
        opps,
        recs,
        hws,
        aud,
        blgs,
        usrs,
        prjs,
        tls,
        subs,
        ctcs,
        tax,
        osReqs,
      ] = await Promise.allSettled([
        apiFetch<{ metrics?: AdminMetrics }>('/api/v1/admin/overview'),
        apiFetch<AdminInsightsPayload>('/api/v1/admin/insights'),
        apiFetch<{ data?: AdminProfileRow[] }>('/api/v1/admin/profiles'),
        apiFetch<{ data?: AdminQualificationRow[] }>('/api/v1/admin/qualifications'),
        apiFetch<{ data?: AdminReportRow[] }>('/api/v1/admin/reports'),
        apiFetch<{ data?: AdminKycDoc[] }>('/api/admin/verification/documents'),
        apiFetch<{ data?: AdminEmployerInquiry[] }>('/api/v1/admin/employer-inquiries'),
        apiFetch<{ data?: AdminCompanyRow[] }>('/api/v1/admin/companies'),
        apiFetch<{ data?: AdminOpportunityRow[] }>('/api/v1/admin/opportunities'),
        apiFetch<{ data?: AdminRecommendationRow[] }>('/api/v1/admin/recommendations'),
        apiFetch<{ data?: AdminHardwareStoreRow[] }>('/api/v1/admin/hardware-stores'),
        apiFetch<{ data?: AdminAuditRow[] }>('/api/v1/admin/audit-history'),
        apiFetch<{ data?: AdminBlogRow[] }>('/api/v1/admin/blogs'),
        apiFetch<{ data?: AdminUserRow[] }>('/api/v1/admin/users'),
        apiFetch<{ data?: AdminProjectRow[] }>('/api/v1/admin/projects'),
        apiFetch<{ data?: AdminToolRow[] }>('/api/v1/admin/tools'),
        apiFetch<{ data?: AdminSubscriberRow[] }>('/api/v1/admin/subscribers'),
        apiFetch<{ data?: AdminContactRow[] }>('/api/v1/admin/contact-messages'),
        apiFetch<{ categories?: AdminTradeCategoryRow[]; skills?: AdminSkillRow[] }>('/api/v1/admin/taxonomies'),
        apiFetch<{ data?: AdminOpenSourceRequestRow[] }>('/api/v1/admin/open-source-requests'),
      ]);
      if (ov.status === 'fulfilled' && ov.value.metrics) setMetrics(ov.value.metrics);
      if (ins.status === 'fulfilled' && ins.value.summary) setInsights(ins.value);
      if (profs.status === 'fulfilled') setProfiles(extractList<AdminProfileRow>(profs.value));
      if (quals.status === 'fulfilled') setQualifications(extractList<AdminQualificationRow>(quals.value));
      if (reps.status === 'fulfilled') setReports(extractList<AdminReportRow>(reps.value));
      if (kyc.status === 'fulfilled') setKycDocs(extractList<AdminKycDoc>(kyc.value));
      if (emps.status === 'fulfilled') setInquiries(extractList<AdminEmployerInquiry>(emps.value));
      if (comps.status === 'fulfilled') setCompanies(extractList<AdminCompanyRow>(comps.value));
      if (opps.status === 'fulfilled') setOpportunities(extractList<AdminOpportunityRow>(opps.value));
      if (recs.status === 'fulfilled') setRecommendations(extractList<AdminRecommendationRow>(recs.value));
      if (hws.status === 'fulfilled') setHardwareStores(extractList<AdminHardwareStoreRow>(hws.value));
      if (aud.status === 'fulfilled') setAuditLogs(extractList<AdminAuditRow>(aud.value));
      if (blgs.status === 'fulfilled') setBlogsList(extractList<AdminBlogRow>(blgs.value));
      if (usrs.status === 'fulfilled') setUsersList(extractList<AdminUserRow>(usrs.value));
      if (prjs.status === 'fulfilled') setProjectsList(extractList<AdminProjectRow>(prjs.value));
      if (tls.status === 'fulfilled') setToolsList(extractList<AdminToolRow>(tls.value));
      if (subs.status === 'fulfilled') setSubscribersList(extractList<AdminSubscriberRow>(subs.value));
      if (ctcs.status === 'fulfilled') setContactsList(extractList<AdminContactRow>(ctcs.value));
      if (tax.status === 'fulfilled') {
        setTaxCategories(tax.value.categories ?? []);
        setTaxSkills(tax.value.skills ?? []);
      }
      if (osReqs.status === 'fulfilled') {
        setOpenSourceRequests(extractList<AdminOpenSourceRequestRow>(osReqs.value));
      }
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated && isAdmin) {
      loadAdminData();
    }
  }, [authenticated, isAdmin, loadAdminData]);

  async function handleAdminSignIn(e: React.FormEvent) {
    e.preventDefault();
    setSigningIn(true);
    setAuthError('');
    try {
      const signed = await login(email, password, rememberAdmin);
      if (!isAdminUser(signed)) {
        await logout();
        setAuthError('This account does not hold Blu Administrator permissions.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSigningIn(false);
    }
  }

  async function runAdminMutation(key: string, fn: () => Promise<void>) {
    setMutatingKey(key);
    setActionError('');
    try {
      await fn();
      await loadAdminData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Admin action failed. Please try again.');
    } finally {
      setMutatingKey(null);
    }
  }

  async function updateHardwareStore(
    id: number,
    payload: { status?: 'pending' | 'approved' | 'rejected'; is_featured?: boolean }
  ) {
    await runAdminMutation(`hw-${id}`, async () => {
      await apiFetch(`/api/v1/admin/hardware-stores/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...payload,
          review_notes: reviewNote.trim() || undefined,
        }),
      });
      setFlash(
        payload.status
          ? `Hardware store #${id} marked ${payload.status}.`
          : `Hardware store #${id} updated.`
      );
      setReviewNote('');
    });
  }

  async function deleteHardwareStore(id: number, name: string) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Delete hardware store "${name}" permanently?`)
    ) {
      return;
    }
    await runAdminMutation(`hw-del-${id}`, async () => {
      await apiFetch(`/api/v1/admin/hardware-stores/${id}`, { method: 'DELETE' });
      setFlash(`Hardware store "${name}" removed.`);
    });
  }

  async function createAdminHardwareStore(e: React.FormEvent) {
    e.preventDefault();
    await runAdminMutation('hw-create', async () => {
      await apiFetch('/api/v1/admin/hardware-stores', {
        method: 'POST',
        body: JSON.stringify({
          name: newHw.name.trim(),
          contact_name: newHw.contact_name.trim(),
          phone: newHw.phone.trim(),
          whatsapp: newHw.phone.trim(),
          email: newHw.email.trim() || null,
          district: newHw.district,
          area: newHw.area.trim() || null,
          address: newHw.address.trim(),
          maps_url: newHw.maps_url.trim() || null,
          notes: newHw.notes.trim() || null,
          categories: newHw.categories.length > 0 ? newHw.categories : ['general'],
          status: 'approved',
          is_featured: newHw.is_featured,
        }),
      });
      setFlash(`Verified hardware store "${newHw.name.trim()}" published.`);
      setNewHw({
        name: '',
        contact_name: '',
        phone: '',
        email: '',
        district: 'Colombo',
        area: '',
        address: '',
        maps_url: '',
        notes: '',
        categories: ['electrical'],
        is_featured: false,
      });
      setShowAddHardware(false);
    });
  }

  async function moderateProfile(id: number, action: 'restrict' | 'restore') {
    const reason =
      reviewNote.trim() ||
      (action === 'restrict'
        ? 'Restricted by administrator pending compliance review.'
        : 'Restriction lifted by administrator.');
    await runAdminMutation(`prof-${id}`, async () => {
      await apiFetch(`/api/v1/admin/profiles/${id}/moderate`, {
        method: 'POST',
        body: JSON.stringify({ action, reason }),
      });
      setFlash(`Profile #${id} ${action === 'restrict' ? 'restricted' : 'restored'}.`);
      setReviewNote('');
    });
  }

  async function suspendUser(userId: number, action: 'suspend' | 'reinstate') {
    if (
      action === 'suspend' &&
      typeof window !== 'undefined' &&
      !window.confirm(`Suspend user account #${userId}? This will immediately revoke sessions and hide their profile.`)
    ) {
      return;
    }
    const reason =
      reviewNote.trim() ||
      (action === 'suspend'
        ? 'Suspended by Blu administrator for policy violation.'
        : 'Account reinstated by Blu administrator.');
    await runAdminMutation(`user-${userId}`, async () => {
      await apiFetch(`/api/v1/admin/users/${userId}/suspend`, {
        method: 'POST',
        body: JSON.stringify({ action, reason }),
      });
      setFlash(`User #${userId} ${action === 'suspend' ? 'suspended' : 'reinstated'}.`);
      setReviewNote('');
    });
  }

  async function reviewQualification(id: number, decision: 'verified' | 'rejected') {
    const note =
      reviewNote.trim() ||
      (decision === 'verified'
        ? 'Certificate verified by Blu compliance.'
        : 'Insufficient certificate documentation.');
    await runAdminMutation(`qual-${id}`, async () => {
      await apiFetch(`/api/v1/admin/qualifications/${id}/review`, {
        method: 'POST',
        body: JSON.stringify({ decision, note }),
      });
      setFlash(`Qualification #${id} marked ${decision}.`);
      setReviewNote('');
    });
  }

  async function reviewKycDoc(id: number, action: 'verify' | 'reject') {
    const rejectNote = reviewNote.trim() || 'Document unclear, cropped, or does not match applicant details.';
    await runAdminMutation(`kyc-${id}`, async () => {
      await apiFetch(`/api/verification/documents/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({
          rejection_reason: action === 'reject' ? rejectNote : undefined,
        }),
      });
      setFlash(`KYC Document #${id} ${action === 'verify' ? 'verified' : 'rejected'}.`);
      setReviewNote('');
    });
  }

  async function resolveReport(id: number, status: 'resolved' | 'dismissed') {
    const resolutionNote =
      reviewNote.trim() ||
      (status === 'resolved'
        ? 'Reviewed and actioned by Blu moderation.'
        : 'Reviewed; no policy violation identified.');
    await runAdminMutation(`rep-${id}`, async () => {
      await apiFetch(`/api/v1/admin/reports/${id}/resolve`, {
        method: 'POST',
        body: JSON.stringify({ status, resolution_note: resolutionNote }),
      });
      setFlash(`Report #${id} marked ${status}.`);
      setReviewNote('');
    });
  }

  async function reviewCompanyVerification(id: number, decision: 'verified' | 'rejected') {
    const note =
      reviewNote.trim() ||
      (decision === 'verified'
        ? 'Business registration documents verified by Blu administration.'
        : 'Submitted registration documents require clarification.');
    await runAdminMutation(`comp-ver-${id}`, async () => {
      await apiFetch(`/api/v1/admin/companies/${id}/review-verification`, {
        method: 'POST',
        body: JSON.stringify({ decision, note }),
      });
      setFlash(`Company #${id} verification marked ${decision}.`);
      setReviewNote('');
    });
  }

  async function moderateCompany(id: number, moderation_status: 'active' | 'flagged' | 'suspended') {
    if (
      moderation_status === 'suspended' &&
      typeof window !== 'undefined' &&
      !window.confirm(`Suspend company #${id}? All public listings and open roles will be hidden.`)
    ) {
      return;
    }
    const reason =
      reviewNote.trim() || `Company moderation status updated to ${moderation_status} by administrator.`;
    await runAdminMutation(`comp-mod-${id}`, async () => {
      await apiFetch(`/api/v1/admin/companies/${id}/moderate`, {
        method: 'POST',
        body: JSON.stringify({ moderation_status, reason }),
      });
      setFlash(`Company #${id} set to ${moderation_status}.`);
      setReviewNote('');
    });
  }

  async function moderateOpportunity(id: number, moderation_status: 'active' | 'flagged' | 'suspended') {
    const reason =
      reviewNote.trim() || `Opportunity moderation status updated to ${moderation_status} by administrator.`;
    await runAdminMutation(`opp-${id}`, async () => {
      await apiFetch(`/api/v1/admin/opportunities/${id}/moderate`, {
        method: 'POST',
        body: JSON.stringify({ moderation_status, reason }),
      });
      setFlash(`Opportunity #${id} set to ${moderation_status}.`);
      setReviewNote('');
    });
  }

  async function moderateRecommendation(id: number, moderation_status: 'active' | 'flagged' | 'removed') {
    const reason =
      reviewNote.trim() || `Recommendation moderation status set to ${moderation_status} by administrator.`;
    await runAdminMutation(`rec-${id}`, async () => {
      await apiFetch(`/api/v1/admin/recommendations/${id}/moderate`, {
        method: 'POST',
        body: JSON.stringify({ moderation_status, reason }),
      });
      setFlash(`Recommendation #${id} set to ${moderation_status}.`);
      setReviewNote('');
    });
  }

  async function convertInquiryToInvite(id: number) {
    await runAdminMutation(`inq-${id}`, async () => {
      const res = await apiFetch<{ onboarding_url: string }>(
        `/api/v1/admin/employer-inquiries/${id}/convert-invite`,
        { method: 'POST' }
      );
      setIssuedInvites((prev) => ({ ...prev, [id]: res.onboarding_url }));
      setFlash(`Onboarding invitation issued for Inquiry #${id}.`);
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-warm text-sm text-blu-inkSecondary">
        Checking administrator session...
      </div>
    );
  }

  if (!authenticated || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-charcoal px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-blu-charcoal2 p-8">
          <div className="flex items-center gap-3">
            <BluLogo variant="mark" theme="dark" size="md" />
            <div>
              <p className="font-display text-lg font-bold text-white">BLU Admin Operations</p>
              <p className="text-[11px] text-blu-darkMuted">8-hour privileged session protection</p>
            </div>
          </div>

          {authError && (
            <div className="mt-5 rounded-xl bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-blu-darkSecondary">Admin Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-blu-charcoal px-4 py-2.5 text-sm text-white focus:border-blu-electric focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-blu-darkSecondary">Password</span>
              <div className="relative mt-1.5">
                <input
                  type={showAdminPw ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-blu-charcoal py-2.5 pl-4 pr-20 text-sm text-white focus:border-blu-electric focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPw((v) => !v)}
                  aria-label={showAdminPw ? 'Hide password' : 'Show password'}
                  aria-pressed={showAdminPw}
                  className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-blu-darkMuted transition hover:bg-white/10 hover:text-white"
                >
                  {showAdminPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showAdminPw ? 'Hide' : 'Show'}</span>
                </button>
              </div>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-blu-darkSecondary">
              <input
                type="checkbox"
                checked={rememberAdmin}
                onChange={(e) => setRememberAdmin(e.target.checked)}
                className="h-4 w-4 rounded border-white/25 accent-blu-electric"
              />
              <span>Keep me signed in for 7 days</span>
            </label>
            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-blu-electric py-3 text-sm font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {signingIn ? 'Verifying...' : 'Sign In to Admin Console'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-blu-darkMuted hover:text-white">
              Return to Blu public site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Command Overview', icon: LayoutDashboard, group: 'Command' },
    { id: 'users', label: 'Users & Accounts', icon: Users, group: 'People & Trust' },
    {
      id: 'kyc',
      label: 'Identity Verification',
      icon: ShieldCheck,
      badge: metrics?.pending_kyc_documents || undefined,
      group: 'People & Trust',
    },
    {
      id: 'qualifications',
      label: 'NVQ & Qualifications',
      icon: Award,
      badge: metrics?.pending_qualifications || undefined,
      group: 'People & Trust',
    },
    { id: 'profiles', label: 'Profile Moderation', icon: ShieldAlert, group: 'People & Trust' },
    { id: 'projects', label: 'Portfolio Projects', icon: FolderKanban, group: 'People & Trust' },
    { id: 'posts', label: 'Work Posts', icon: Newspaper, group: 'People & Trust' },
    {
      id: 'companies',
      label: 'Companies & Verification',
      icon: Building2,
      badge: metrics?.pending_company_verifications || undefined,
      group: 'Companies & Careers',
    },
    {
      id: 'opportunities',
      label: 'Career Opportunities',
      icon: Briefcase,
      group: 'Companies & Careers',
    },
    {
      id: 'employers',
      label: 'Employer Inquiries',
      icon: Send,
      badge: metrics?.new_employer_inquiries || undefined,
      group: 'Companies & Careers',
    },
    {
      id: 'blogs',
      label: 'Blu Journal / Blog',
      icon: BookOpen,
      group: 'Content & Supply',
      badge: metrics?.pending_blogs || undefined,
    },
    {
      id: 'hardware',
      label: 'Hardware Stores',
      icon: Store,
      badge: metrics?.pending_hardware_stores || undefined,
      group: 'Content & Supply',
    },
    { id: 'match', label: 'Blu Match Requests', icon: Layers, group: 'Content & Supply' },
    { id: 'tools', label: 'Trade Toolkit', icon: Wrench, group: 'Content & Supply' },
    {
      id: 'opensource',
      label: 'Open Source Requests',
      icon: Code2,
      badge:
        metrics?.new_open_source_requests ||
        openSourceRequests.filter((r) => r.status === 'new').length ||
        undefined,
      group: 'Content & Supply',
    },
    { id: 'taxonomy', label: 'Trades & Skills', icon: Tags, group: 'Content & Supply' },
    {
      id: 'audience',
      label: 'Inbox & Subscribers',
      icon: Mail,
      badge: insights?.summary.unread_contact_messages || undefined,
      group: 'Community & Governance',
    },
    {
      id: 'recommendations',
      label: 'Recommendations',
      icon: MessageSquareQuote,
      group: 'Community & Governance',
    },
    {
      id: 'reports',
      label: 'Reported Content',
      icon: Flag,
      badge: metrics?.open_reports || undefined,
      group: 'Community & Governance',
    },
    { id: 'audit', label: 'Audit History', icon: ClipboardList, group: 'Community & Governance' },
  ];

  const showReviewNoteBar =
    tab !== 'overview' &&
    tab !== 'audit' &&
    tab !== 'blogs' &&
    tab !== 'tools' &&
    tab !== 'opensource' &&
    tab !== 'audience' &&
    tab !== 'taxonomy';

  return (
    <DashboardShell
      brandBadge="Blu Operations"
      showLanguage={false}
      title={navItems.find((n) => n.id === tab)?.label || 'Admin'}
      subtitle="Blu Sri Lanka operations, publishing, verification compliance & immutable audit trail"
      user={user!}
      navItems={navItems}
      activeId={tab}
      onSelect={(id) => setTab(id as AdminTab)}
      onLogout={async () => {
        await logout();
        router.push('/');
      }}
      topAction={
        <button
          type="button"
          onClick={() => loadAdminData()}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-ink"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      }
    >
      <div className="space-y-6">
        {flash && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {flash}
          </div>
        )}
        {actionError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            {actionError}
          </div>
        )}

        {showReviewNoteBar && (
          <div className="rounded-2xl border border-blu-border bg-white px-5 py-3.5">
            <label htmlFor="admin-review-note" className="block text-[11px] font-bold uppercase tracking-wider text-blu-inkSecondary">
              Optional Review / Rejection / Moderation Note (applies to your next action)
            </label>
            <input
              id="admin-review-note"
              type="text"
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="Enter custom compliance reason (min 10 chars for KYC rejection)..."
              className="mt-1.5 w-full rounded-xl border border-blu-border bg-blu-warm px-3.5 py-2 text-xs text-blu-ink focus:border-blu-electric focus:bg-white focus:outline-none"
            />
          </div>
        )}

        {tab === 'overview' && (
          <AdminOverviewPanel
            metrics={metrics}
            insights={insights}
            onNavigate={(next) => setTab(next as AdminTab)}
          />
        )}

        {tab === 'blogs' && <AdminBlogReviews onReviewed={loadAdminData} />}
        {tab === 'blogs' && (
          <AdminBlogsPanel
            blogs={blogsList}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
          />
        )}

        {tab === 'users' && (
          <AdminUsersPanel
            users={usersList}
            currentAdminId={user?.id}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
          />
        )}

        {tab === 'projects' && (
          <AdminProjectsPanel
            projects={projectsList}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
          />
        )}

        {tab === 'match' && (
          <AdminMatchRequestsPanel
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
          />
        )}

        {tab === 'tools' && (
          <AdminToolsPanel
            tools={toolsList}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
          />
        )}

        {tab === 'opensource' && (
          <AdminOpenSourceRequestsPanel
            rows={openSourceRequests}
            onChanged={loadAdminData}
            onFlash={setFlash}
            onError={setActionError}
          />
        )}

        {tab === 'audience' && (
          <AdminAudiencePanel
            subscribers={subscribersList}
            contacts={contactsList}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
          />
        )}

        {tab === 'taxonomy' && (
          <AdminTaxonomyPanel
            categories={taxCategories}
            skills={taxSkills}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
          />
        )}

        {tab === 'posts' && <AdminPostsPanel note={reviewNote} onDone={() => setReviewNote('')} />}

        {tab === 'kyc' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              Identity &amp; Tiered Verification Documents ({kycDocs.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {kycDocs.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No KYC documents in queue.</p>
              ) : (
                kycDocs.map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-blu-ink">
                        {[d.user?.first_name, d.user?.last_name].filter(Boolean).join(' ') ||
                          d.user?.display_name ||
                          d.user?.email ||
                          `User #${d.user_id}`}{' '}
                        · {d.document_type}
                      </p>
                      <p className="text-blu-inkSecondary">
                        {d.verification_type} · Status: <strong>{d.status}</strong>
                      </p>
                      {d.user?.blu_profile?.name && (
                        <p className="text-blu-inkSecondary">
                          Name shown on public profile: <strong>{d.user.blu_profile.name}</strong>
                        </p>
                      )}
                      {d.file_url && (
                        <a
                          href={d.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Inspect Private KYC Document (5-min signed link)
                        </a>
                      )}
                    </div>
                    {d.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={mutatingKey === `kyc-${d.id}`}
                          onClick={() => reviewKycDoc(d.id, 'verify')}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                        </button>
                        <button
                          type="button"
                          disabled={mutatingKey === `kyc-${d.id}`}
                          onClick={() => reviewKycDoc(d.id, 'reject')}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'qualifications' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              NVQ &amp; Trade Qualification Reviews ({qualifications.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {qualifications.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No qualifications submitted yet.</p>
              ) : (
                qualifications.map((q) => (
                  <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-blu-ink">
                        {q.title} {q.nvq_level ? `(NVQ ${q.nvq_level})` : ''}
                      </p>
                      <p className="text-blu-inkSecondary">
                        {q.profile?.name} · {q.issuer} · Status: <strong>{q.verification_status}</strong>
                      </p>
                      {q.verification_document?.file_url ? (
                        <a
                          href={q.verification_document.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Inspect Certificate ({q.verification_document.original_filename || 'Signed link'})
                        </a>
                      ) : (
                        <p className="mt-0.5 text-[11px] text-blu-inkMuted">No uploaded certificate attached (self-declared)</p>
                      )}
                    </div>
                    {q.verification_status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={mutatingKey === `qual-${q.id}`}
                          onClick={() => reviewQualification(q.id, 'verified')}
                          className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={mutatingKey === `qual-${q.id}`}
                          onClick={() => reviewQualification(q.id, 'rejected')}
                          className="rounded-full bg-rose-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'profiles' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              Professional Profile Governance ({profiles.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {profiles.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No profiles created yet.</p>
              ) : (
                profiles.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-blu-ink">
                        {p.name} <span className="font-mono font-normal text-blu-inkMuted">/in/{p.slug}</span>
                      </p>
                      <p className="text-blu-inkSecondary">
                        {p.trade || 'Unassigned'} · {p.district || 'No district'} ·{' '}
                        {p.published ? 'Published' : 'Private'} · Moderation:{' '}
                        <strong>{p.moderation_status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(p.moderation_status === 'restricted' || !p.published) && (
                        <button
                          type="button"
                          onClick={() => moderateProfile(p.id, 'restore')}
                          className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          {p.moderation_status === 'restricted' ? 'Restore & Publish' : 'Republish'}
                        </button>
                      )}
                      {p.moderation_status !== 'restricted' && (
                        <button
                          type="button"
                          onClick={() => moderateProfile(p.id, 'restrict')}
                          className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          Restrict Publication
                        </button>
                      )}
                      {p.user_status === 1 ? (
                        <button
                          type="button"
                          onClick={() => suspendUser(p.user_id, 'suspend')}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 font-semibold text-white"
                        >
                          <ShieldAlert className="h-3 w-3" /> Suspend Account
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => suspendUser(p.user_id, 'reinstate')}
                          className="rounded-full bg-blu-charcoal px-3 py-1 font-semibold text-white"
                        >
                          Reinstate Account
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'reports' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              Reported Profiles &amp; Projects ({reports.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {reports.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No content reports submitted.</p>
              ) : (
                reports.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-blu-ink">
                        Report #{r.id} · {r.reportable_type} #{r.reportable_id} · {r.reason}
                      </p>
                      {r.details && <p className="mt-0.5 text-blu-inkSecondary">{r.details}</p>}
                      <p className="mt-0.5 text-[11px] text-blu-inkMuted">Status: {r.status}</p>
                    </div>
                    {r.status !== 'resolved' && r.status !== 'dismissed' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => resolveReport(r.id, 'resolved')}
                          className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                        >
                          Mark Resolved
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveReport(r.id, 'dismissed')}
                          className="rounded-full border border-blu-borderStrong px-3 py-1.5 font-semibold text-blu-ink"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'companies' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              Companies &amp; Employer Verification ({companies.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {companies.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No registered companies yet.</p>
              ) : (
                companies.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <p className="font-bold text-blu-ink">
                        {c.name}{' '}
                        <span className="font-mono font-normal text-blu-inkMuted">/company/{c.slug}</span>
                      </p>
                      <p className="text-blu-inkSecondary">
                        {c.industry || 'Skilled Trades'} · {c.district || 'Sri Lanka'} · Verification:{' '}
                        <strong>{c.verification_status}</strong> · Moderation:{' '}
                        <strong>{c.moderation_status}</strong> · {c.opportunities_count ?? 0} jobs
                      </p>
                      {c.verification_records && c.verification_records.length > 0 && (
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-blu-inkMuted">
                          <span>
                            BR / Registration Ref:{' '}
                            {c.verification_records
                              .map((r) => r.br_reference || r.document_type)
                              .filter(Boolean)
                              .join(', ') || 'Document uploaded'}
                          </span>
                          {c.verification_records
                            .filter((r) => Boolean(r.file_url))
                            .map((r) => (
                              <a
                                key={r.id}
                                href={r.file_url!}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" />
                                Inspect BR File ({r.original_name || r.document_type || `#${r.id}`})
                              </a>
                            ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(c.verification_status !== 'verified' || hasPendingRecords(c)) && (
                        <button
                          type="button"
                          onClick={() => reviewCompanyVerification(c.id, 'verified')}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {c.verification_status === 'verified' ? 'Approve New Documents' : 'Approve Verification'}
                        </button>
                      )}
                      {(c.verification_status === 'pending' || hasPendingRecords(c)) && (
                        <button
                          type="button"
                          onClick={() => reviewCompanyVerification(c.id, 'rejected')}
                          className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700"
                        >
                          {c.verification_status === 'verified' ? 'Reject and Remove Badge' : 'Reject'}
                        </button>
                      )}
                      {c.moderation_status !== 'suspended' ? (
                        <button
                          type="button"
                          onClick={() => moderateCompany(c.id, 'suspended')}
                          className="rounded-full bg-rose-600 px-3 py-1.5 font-semibold text-white"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => moderateCompany(c.id, 'active')}
                          className="rounded-full bg-blu-charcoal px-3 py-1.5 font-semibold text-white"
                        >
                          Restore Active
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'opportunities' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              Career Opportunities Moderation ({opportunities.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {opportunities.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No job opportunities created yet.</p>
              ) : (
                opportunities.map((o) => (
                  <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <p className="font-bold text-blu-ink">
                        {o.title}{' '}
                        <span className="font-normal text-blu-inkSecondary">
                          · {o.company?.name || 'Company'}
                        </span>
                      </p>
                      <p className="text-blu-inkSecondary">
                        {o.district} · {o.employment_type} · Lifecycle: <strong>{o.status}</strong> ·
                        Moderation: <strong>{o.moderation_status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {o.moderation_status !== 'suspended' ? (
                        <button
                          type="button"
                          onClick={() => moderateOpportunity(o.id, 'suspended')}
                          className="rounded-full bg-rose-600 px-3 py-1.5 font-semibold text-white"
                        >
                          Suspend Vacancy
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => moderateOpportunity(o.id, 'active')}
                          className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                        >
                          Restore Active
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'recommendations' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              Professional Recommendations Moderation ({recommendations.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {recommendations.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No recommendations submitted yet.</p>
              ) : (
                recommendations.map((rec) => (
                  <div key={rec.id} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
                    <div className="max-w-2xl">
                      <p className="font-bold text-blu-ink">
                        For {rec.recipient_profile?.name || 'Professional'} · by{' '}
                        {rec.author?.display_name || rec.author?.email || 'Member'}
                      </p>
                      <p className="mt-0.5 text-blu-inkSecondary">
                        {rec.relationship_type} · Evidence: {rec.evidence_level} · Status:{' '}
                        <strong>{rec.status}</strong> · Moderation:{' '}
                        <strong>{rec.moderation_status}</strong>
                      </p>
                      <p className="mt-1 text-blu-charcoal3">&ldquo;{rec.body}&rdquo;</p>
                    </div>
                    <div className="flex gap-2">
                      {rec.moderation_status !== 'removed' ? (
                        <button
                          type="button"
                          onClick={() => moderateRecommendation(rec.id, 'removed')}
                          className="rounded-full bg-rose-600 px-3 py-1.5 font-semibold text-white"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => moderateRecommendation(rec.id, 'active')}
                          className="rounded-full bg-blu-charcoal px-3 py-1.5 font-semibold text-white"
                        >
                          Restore
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'employers' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              Employer &amp; Vocational Institute Inquiries ({inquiries.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {inquiries.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No employer inquiries yet.</p>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <p className="font-bold text-blu-ink">
                        {inq.organization_name}{' '}
                        <span className="font-normal text-blu-inkSecondary">({inq.organization_type})</span>
                      </p>
                      <p className="text-blu-inkSecondary">
                        {inq.contact_name} · {inq.email} · {inq.district} · {inq.hiring_volume} ·{' '}
                        <strong>{inq.status}</strong>
                      </p>
                      {issuedInvites[inq.id] && (
                        <p className="mt-1 font-mono text-[11px] text-blu-electric">
                          Onboarding Link: {issuedInvites[inq.id]}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => convertInquiryToInvite(inq.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-3.5 py-1.5 font-semibold text-white hover:bg-blu-electric"
                    >
                      <Send className="h-3 w-3" />
                      Issue Onboarding Invite
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'hardware' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-blu-border bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-blu-ink">
                    Hardware Stores &amp; Trade Suppliers ({hardwareStores.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-blu-inkSecondary">
                    Review stores submitted from /hardware. Approved stores appear live at the top
                    of the directory with a Blu Verified Partner badge.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddHardware((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {showAddHardware ? 'Close Form' : 'Add Verified Store'}
                </button>
              </div>

              {showAddHardware && (
                <form
                  onSubmit={createAdminHardwareStore}
                  className="mt-5 grid gap-3 rounded-2xl border border-blu-border bg-blu-warm p-5 text-xs sm:grid-cols-2"
                >
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Store Name *</span>
                    <input
                      type="text"
                      required
                      value={newHw.name}
                      onChange={(e) => setNewHw((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Pettah Switchgear Depot"
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Contact Person *</span>
                    <input
                      type="text"
                      required
                      value={newHw.contact_name}
                      onChange={(e) => setNewHw((p) => ({ ...p, contact_name: e.target.value }))}
                      placeholder="Owner / Manager name"
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Phone / WhatsApp *</span>
                    <input
                      type="text"
                      required
                      value={newHw.phone}
                      onChange={(e) => setNewHw((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="077 123 4567"
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Email (optional)</span>
                    <input
                      type="email"
                      value={newHw.email}
                      onChange={(e) => setNewHw((p) => ({ ...p, email: e.target.value }))}
                      placeholder="sales@store.lk"
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">District *</span>
                    <select
                      value={newHw.district}
                      onChange={(e) => setNewHw((p) => ({ ...p, district: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    >
                      {SRI_LANKA_DISTRICTS_GEO.map((d) => (
                        <option key={d.slug} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Town / Sub-Area</span>
                    <input
                      type="text"
                      value={newHw.area}
                      onChange={(e) => setNewHw((p) => ({ ...p, area: e.target.value }))}
                      placeholder="e.g. Pettah, Maharagama, Peradeniya"
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="font-semibold text-blu-ink">Street Address *</span>
                    <input
                      type="text"
                      required
                      value={newHw.address}
                      onChange={(e) => setNewHw((p) => ({ ...p, address: e.target.value }))}
                      placeholder="42 1st Cross Street, Colombo 11"
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Google Maps URL</span>
                    <input
                      type="url"
                      value={newHw.maps_url}
                      onChange={(e) => setNewHw((p) => ({ ...p, maps_url: e.target.value }))}
                      placeholder="https://maps.google.com/..."
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Brands / Notes</span>
                    <input
                      type="text"
                      value={newHw.notes}
                      onChange={(e) => setNewHw((p) => ({ ...p, notes: e.target.value }))}
                      placeholder="Kelani, ACL, S-Lon, Open Mon-Sat"
                      className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
                    />
                  </label>
                  <div className="sm:col-span-2">
                    <span className="block font-semibold text-blu-ink">Categories</span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {HARDWARE_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                        const active = newHw.categories.includes(cat.id);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() =>
                              setNewHw((p) => ({
                                ...p,
                                categories: active
                                  ? p.categories.filter((c) => c !== cat.id)
                                  : [...p.categories, cat.id],
                              }))
                            }
                            className={`rounded-full px-3 py-1 font-semibold ${
                              active
                                ? 'bg-blu-electric text-white'
                                : 'border border-blu-borderStrong bg-white text-blu-inkSecondary'
                            }`}
                          >
                            {cat.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                    <label className="inline-flex items-center gap-2 font-semibold text-blu-ink">
                      <input
                        type="checkbox"
                        checked={newHw.is_featured}
                        onChange={(e) => setNewHw((p) => ({ ...p, is_featured: e.target.checked }))}
                      />
                      Pin as Featured Partner Store
                    </label>
                    <button
                      type="submit"
                      disabled={mutatingKey === 'hw-create'}
                      className="rounded-full bg-blu-charcoal px-5 py-2 font-semibold text-white hover:bg-blu-electric disabled:opacity-60"
                    >
                      {mutatingKey === 'hw-create' ? 'Publishing...' : 'Publish Verified Store'}
                    </button>
                  </div>
                </form>
              )}

              {/* Status & Source Filter Tabs */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => {
                    const count =
                      st === 'all'
                        ? hardwareStores.length
                        : hardwareStores.filter((h) => h.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setHardwareFilter(st)}
                        className={`rounded-full px-3.5 py-1.5 capitalize transition ${
                          hardwareFilter === st
                            ? 'bg-blu-charcoal text-white'
                            : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                        }`}
                      >
                        {st} ({count})
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['all', 'All Sources'],
                      ['submitted', 'Submitted'],
                      ['osm', 'OSM Import'],
                      ['admin', 'Admin'],
                    ] as const
                  ).map(([src, label]) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setHardwareSourceFilter(src)}
                      className={`rounded-full px-3 py-1 transition ${
                        hardwareSourceFilter === src
                          ? 'bg-blu-electric text-white'
                          : 'border border-blu-border bg-white text-blu-inkSecondary hover:text-blu-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hardware Store Submissions List */}
              <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
                {hardwareStores.filter(
                  (h) =>
                    (hardwareFilter === 'all' || h.status === hardwareFilter) &&
                    (hardwareSourceFilter === 'all' || (h.source || 'submitted') === hardwareSourceFilter)
                ).length === 0 ? (
                  <p className="py-8 text-center text-blu-inkMuted">
                    No hardware store submissions in this view yet.
                  </p>
                ) : (
                  hardwareStores
                    .filter(
                      (h) =>
                        (hardwareFilter === 'all' || h.status === hardwareFilter) &&
                        (hardwareSourceFilter === 'all' || (h.source || 'submitted') === hardwareSourceFilter)
                    )
                    .map((hw) => (
                      <div
                        key={hw.id}
                        className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-start"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-blu-ink">{hw.name}</p>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                hw.status === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : hw.status === 'rejected'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {hw.status}
                            </span>
                            {hw.source && (
                              <span className="rounded-full bg-blu-warm px-2 py-0.5 text-[10px] font-bold uppercase text-blu-inkSecondary">
                                {hw.source}
                              </span>
                            )}
                            {hw.is_featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-blu-electric/10 px-2.5 py-0.5 text-[11px] font-bold text-blu-electric">
                                <Star className="h-3 w-3 fill-blu-electric" />
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="text-blu-charcoal3">
                            <strong>
                              {hw.district}
                              {hw.area ? ` · ${hw.area}` : ''}
                            </strong>{' '}
                            · {hw.address}
                          </p>
                          <p className="text-blu-inkSecondary">
                            Contact: <strong>{hw.contact_name}</strong> · Phone: {hw.phone}
                            {hw.email ? ` · ${hw.email}` : ''}
                          </p>
                          {hw.categories && hw.categories.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {hw.categories.map((cat) => (
                                <span
                                  key={cat}
                                  className="rounded-full bg-blu-warm px-2.5 py-0.5 text-[11px] font-semibold capitalize text-blu-inkSecondary"
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          )}
                          {hw.notes && <p className="text-blu-inkSecondary">Notes: {hw.notes}</p>}
                          {hw.maps_url && (
                            <a
                              href={hw.maps_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                            >
                              Open submitted Google Maps link
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {hw.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={mutatingKey === `hw-${hw.id}`}
                              onClick={() => updateHardwareStore(hw.id, { status: 'approved' })}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve &amp; Publish
                            </button>
                          )}
                          {hw.status !== 'rejected' && (
                            <button
                              type="button"
                              disabled={mutatingKey === `hw-${hw.id}`}
                              onClick={() => updateHardwareStore(hw.id, { status: 'rejected' })}
                              className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3.5 py-1.5 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          )}
                          {hw.status === 'approved' && (
                            <button
                              type="button"
                              disabled={mutatingKey === `hw-${hw.id}`}
                              onClick={() =>
                                updateHardwareStore(hw.id, { is_featured: !hw.is_featured })
                              }
                              className="rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                            >
                              {hw.is_featured ? 'Unfeature' : 'Feature'}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={mutatingKey === `hw-del-${hw.id}`}
                            onClick={() => deleteHardwareStore(hw.id, hw.name)}
                            className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <h2 className="font-display text-base font-bold text-blu-ink">
              Immutable Moderation Audit Log ({auditLogs.length})
            </h2>
            <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
              {auditLogs.length === 0 ? (
                <p className="py-6 text-blu-inkMuted">No moderation actions recorded yet.</p>
              ) : (
                auditLogs.map((a) => (
                  <div key={a.id} className="py-3">
                    <p className="font-bold text-blu-ink">
                      {a.action} → {a.target_type} #{a.target_id}
                    </p>
                    <p className="text-blu-inkSecondary">
                      By {a.admin?.email || 'Admin'} · {a.reason || 'No note'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
