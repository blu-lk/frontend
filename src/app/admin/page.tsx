'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { isAdminUser, useAuth } from '@/lib/auth';
import { AdminBentoShell, type AdminTopGroup } from '@/components/admin/AdminBentoShell';
import { BluLogo } from '@/components/brand/BluLogo';
import { HARDWARE_CATEGORIES, SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';
import {
  AdminOverviewPanel,
  type AdminInsightsPayload,
} from '@/components/admin/AdminOverviewPanel';
import { AdminBlogReviews } from '@/components/admin/AdminBlogReviews';
import { AdminNewsletterPanel } from '@/components/admin/AdminNewsletterPanel';
import { AdminPostsPanel } from '@/components/admin/AdminPostsPanel';
import {
  AdminOpenSourceRequestsPanel,
  type AdminOpenSourceRequestRow,
} from '@/components/admin/AdminOpenSourceRequestsPanel';
import {
  AdminCompaniesPanel,
  AdminEmployerInquiriesPanel,
  AdminKycPanel,
  AdminOpportunitiesPanel,
  AdminProfilesPanel,
  AdminQualificationsPanel,
  AdminRecommendationsPanel,
  AdminReportsPanel,
  type AdminCompanyRow,
  type AdminEmployerInquiry,
  type AdminKycDoc,
  type AdminOpportunityRow,
  type AdminProfileRow,
  type AdminQualificationRow,
  type AdminRecommendationRow,
  type AdminReportRow,
} from '@/components/admin/AdminGovernancePanels';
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
  | 'newsletter'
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
  const [editingHwId, setEditingHwId] = useState<number | null>(null);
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
  const [syncedLabel, setSyncedLabel] = useState('Synced just now');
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
        apiFetch<{ data?: AdminKycDoc[] }>('/api/admin/verification/documents?per_page=100'),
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
      setSyncedLabel(`Synced ${new Date().toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' })}`);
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

  function startEditHardware(hw: AdminHardwareStoreRow) {
    setEditingHwId(hw.id);
    setNewHw({
      name: hw.name,
      contact_name: hw.contact_name || '',
      phone: hw.phone || '',
      email: hw.email || '',
      district: hw.district || 'Colombo',
      area: hw.area || '',
      address: hw.address || '',
      maps_url: hw.maps_url || '',
      notes: hw.notes || '',
      categories: hw.categories && hw.categories.length > 0 ? hw.categories : ['general'],
      is_featured: hw.is_featured,
    });
    setShowAddHardware(true);
  }

  function resetHardwareForm() {
    setEditingHwId(null);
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
  }

  async function saveAdminHardwareStore(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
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
      is_featured: newHw.is_featured,
    };

    if (editingHwId) {
      await runAdminMutation(`hw-edit-${editingHwId}`, async () => {
        await apiFetch(`/api/v1/admin/hardware-stores/${editingHwId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setFlash(`Hardware store "${newHw.name.trim()}" updated.`);
        resetHardwareForm();
      });
      return;
    }

    await runAdminMutation('hw-create', async () => {
      await apiFetch('/api/v1/admin/hardware-stores', {
        method: 'POST',
        body: JSON.stringify({ ...payload, status: 'approved' }),
      });
      setFlash(`Verified hardware store "${newHw.name.trim()}" published.`);
      resetHardwareForm();
    });
  }

  async function toggleRecentUserStatus(u: AdminInsightsPayload['recent_users'][number]) {
    const action = u.status === 1 ? 'suspend' : 'reinstate';
    if (
      action === 'suspend' &&
      typeof window !== 'undefined' &&
      !window.confirm(`Suspend ${u.email}? This revokes active sessions and hides their profile.`)
    ) {
      return;
    }
    await runAdminMutation(`recent-usr-${u.id}`, async () => {
      await apiFetch(`/api/v1/admin/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action, reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Account ${u.email} ${action === 'suspend' ? 'suspended' : 'reinstated'}.`);
    });
  }

  async function deleteRecentUser(u: AdminInsightsPayload['recent_users'][number]) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        `Permanently delete user "${u.name}" (${u.email})? This removes their profile, KYC scans, posts, and closes any sole-owned company.`
      )
    ) {
      return;
    }
    await runAdminMutation(`recent-usr-del-${u.id}`, async () => {
      await apiFetch(`/api/v1/admin/users/${u.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`User ${u.email} permanently deleted.`);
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

  const newOsReqCount =
    metrics?.new_open_source_requests ||
    openSourceRequests.filter((r) => r.status === 'new').length ||
    0;

  const peopleBadge = insights?.summary.unread_contact_messages || 0;
  const verificationBadge =
    (metrics?.pending_kyc_documents || 0) +
    (metrics?.pending_qualifications || 0) +
    (metrics?.pending_company_verifications || 0) +
    (metrics?.open_reports || 0);
  const storesBadge = metrics?.pending_hardware_stores || 0;
  const journalBadge = metrics?.pending_blogs || 0;
  const workBadge = metrics?.new_employer_inquiries || 0;
  const totalPending =
    peopleBadge + verificationBadge + storesBadge + journalBadge + workBadge + newOsReqCount;

  const topGroups: AdminTopGroup[] = [
    {
      id: 'overview',
      label: 'Overview',
      defaultTab: 'overview',
      tabs: [{ id: 'overview', label: 'Command Overview' }],
    },
    {
      id: 'people',
      label: 'People & Trust',
      defaultTab: 'users',
      badge: peopleBadge || undefined,
      tabs: [
        { id: 'users', label: 'Users & Accounts' },
        { id: 'profiles', label: 'Profile Moderation' },
        { id: 'recommendations', label: 'Recommendations' },
        { id: 'audience', label: 'Inbox & Subscribers', badge: peopleBadge || undefined },
      ],
    },
    {
      id: 'verification',
      label: 'Verification',
      defaultTab: 'kyc',
      badge: verificationBadge || undefined,
      tabs: [
        { id: 'kyc', label: 'Identity KYC', badge: metrics?.pending_kyc_documents || undefined },
        { id: 'qualifications', label: 'NVQ & Credentials', badge: metrics?.pending_qualifications || undefined },
        { id: 'companies', label: 'Companies & BR', badge: metrics?.pending_company_verifications || undefined },
        { id: 'reports', label: 'Reported Content', badge: metrics?.open_reports || undefined },
        { id: 'audit', label: 'Audit Trail' },
      ],
    },
    {
      id: 'stores',
      label: 'Hardware Stores',
      defaultTab: 'hardware',
      badge: storesBadge || undefined,
      tabs: [{ id: 'hardware', label: 'Hardware Stores', badge: storesBadge || undefined }],
    },
    {
      id: 'journal',
      label: 'Journal & Mail',
      defaultTab: 'blogs',
      badge: journalBadge || undefined,
      tabs: [
        { id: 'blogs', label: 'BLU Journal & Worker Blogs', badge: journalBadge || undefined },
        { id: 'newsletter', label: 'Newsletter Studio' },
      ],
    },
    {
      id: 'portfolio',
      label: 'Portfolio & Work',
      defaultTab: 'projects',
      badge: workBadge || undefined,
      tabs: [
        { id: 'projects', label: 'Portfolio Projects' },
        { id: 'posts', label: 'Work Posts' },
        { id: 'opportunities', label: 'Career Opportunities' },
        { id: 'employers', label: 'Employer Inquiries', badge: workBadge || undefined },
        { id: 'match', label: 'BLU Match Requests' },
      ],
    },
    {
      id: 'toolkit',
      label: 'Toolkit',
      defaultTab: 'tools',
      badge: newOsReqCount || undefined,
      tabs: [
        { id: 'tools', label: 'Trade Toolkit' },
        { id: 'opensource', label: 'Open Source Requests', badge: newOsReqCount || undefined },
        { id: 'taxonomy', label: 'Trades & Skills' },
      ],
    },
  ];

  const showReviewNoteBar =
    tab !== 'overview' &&
    tab !== 'audit' &&
    tab !== 'blogs' &&
    tab !== 'newsletter' &&
    tab !== 'tools' &&
    tab !== 'opensource' &&
    tab !== 'audience' &&
    tab !== 'taxonomy';

  return (
    <AdminBentoShell
      user={user!}
      groups={topGroups}
      activeTab={tab}
      onSelectTab={(id) => setTab(id as AdminTab)}
      onRefresh={() => loadAdminData()}
      refreshing={busy}
      totalPending={totalPending}
      syncedLabel={syncedLabel}
      onLogout={async () => {
        await logout();
        router.push('/');
      }}
    >
      <div className="space-y-5">
        {flash && (
          <div role="status" aria-live="polite" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {flash}
          </div>
        )}
        {actionError && (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            {actionError}
          </div>
        )}

        {showReviewNoteBar && (
          <div className="blu-bento-card px-5 py-3.5">
            <label htmlFor="admin-review-note" className="block text-[11px] font-bold uppercase tracking-wider text-blu-inkSecondary">
              Optional Review / Rejection / Moderation Note (applies to your next action)
            </label>
            <input
              id="admin-review-note"
              type="text"
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="Enter custom compliance reason (min 10 chars for KYC rejection)…"
              className="mt-1.5 w-full rounded-xl border border-blu-border bg-[#F8FAFC] px-3.5 py-2 text-xs text-blu-ink focus:border-blu-electric focus:bg-white focus:outline-none"
            />
          </div>
        )}

        {tab === 'overview' && (
          <AdminOverviewPanel
            metrics={metrics}
            insights={insights}
            onNavigate={(next) => setTab(next as AdminTab)}
            currentAdminId={user?.id}
            mutatingKey={mutatingKey}
            onToggleRecentUserStatus={toggleRecentUserStatus}
            onDeleteRecentUser={deleteRecentUser}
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

        {tab === 'newsletter' && (
          <AdminNewsletterPanel
            adminEmail={user?.email}
            setFlash={setFlash}
            setActionError={setActionError}
          />
        )}

        {tab === 'audience' && (
          <AdminAudiencePanel
            subscribers={subscribersList}
            contacts={contactsList}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            onOpenNewsletter={() => setTab('newsletter')}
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
          <AdminKycPanel
            kycDocs={kycDocs}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
            clearReviewNote={() => setReviewNote('')}
          />
        )}

        {tab === 'qualifications' && (
          <AdminQualificationsPanel
            qualifications={qualifications}
            profiles={profiles}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
            clearReviewNote={() => setReviewNote('')}
          />
        )}

        {tab === 'profiles' && (
          <AdminProfilesPanel
            profiles={profiles}
            categories={taxCategories}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
            clearReviewNote={() => setReviewNote('')}
            onModerateProfile={moderateProfile}
            onSuspendUser={suspendUser}
          />
        )}

        {tab === 'reports' && (
          <AdminReportsPanel
            reports={reports}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
            onResolve={resolveReport}
          />
        )}

        {tab === 'companies' && (
          <AdminCompaniesPanel
            companies={companies}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
            clearReviewNote={() => setReviewNote('')}
            onReviewVerification={reviewCompanyVerification}
            onModerateCompany={moderateCompany}
          />
        )}

        {tab === 'opportunities' && (
          <AdminOpportunitiesPanel
            opportunities={opportunities}
            companies={companies}
            categories={taxCategories}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
            clearReviewNote={() => setReviewNote('')}
            onModerateOpportunity={moderateOpportunity}
          />
        )}

        {tab === 'recommendations' && (
          <AdminRecommendationsPanel
            recommendations={recommendations}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            reviewNote={reviewNote}
            onModerate={moderateRecommendation}
          />
        )}

        {tab === 'employers' && (
          <AdminEmployerInquiriesPanel
            inquiries={inquiries}
            issuedInvites={issuedInvites}
            mutatingKey={mutatingKey}
            runMutation={runAdminMutation}
            setFlash={setFlash}
            onConvertInvite={convertInquiryToInvite}
          />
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
                  onClick={() => {
                    if (showAddHardware) {
                      resetHardwareForm();
                    } else {
                      setEditingHwId(null);
                      setShowAddHardware(true);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {showAddHardware ? 'Close Form' : 'Add Verified Store'}
                </button>
              </div>

              {showAddHardware && (
                <form
                  onSubmit={saveAdminHardwareStore}
                  className="mt-5 grid gap-3 rounded-2xl border border-blu-border bg-blu-warm p-5 text-xs sm:grid-cols-2"
                >
                  {editingHwId && (
                    <div className="font-display text-sm font-bold text-blu-ink sm:col-span-2">
                      Editing Hardware Store #{editingHwId}
                    </div>
                  )}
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
                      disabled={mutatingKey === 'hw-create' || mutatingKey === `hw-edit-${editingHwId}`}
                      className="rounded-full bg-blu-charcoal px-5 py-2 font-semibold text-white hover:bg-blu-electric disabled:opacity-60"
                    >
                      {mutatingKey === 'hw-create' || mutatingKey === `hw-edit-${editingHwId}`
                        ? 'Saving...'
                        : editingHwId
                          ? 'Save Store Changes'
                          : 'Publish Verified Store'}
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
                          <button
                            type="button"
                            onClick={() => startEditHardware(hw)}
                            className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                          >
                            <Edit3 className="h-3 w-3" />
                            Edit
                          </button>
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
    </AdminBentoShell>
  );
}
