'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  Check,
  ExternalLink,
  LayoutDashboard,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { fitUploadLimit } from '@/lib/cv-pdf';
import { DashboardShell, type DashboardNavItem } from '@/components/dashboard/DashboardShell';
import { CompanyMediaUploader } from '@/components/employer/CompanyMediaUploader';
import { EmployerJobsAndApplicantsTab } from '@/components/employer/EmployerJobsAndApplicantsTab';
import { CloseCompanyForm } from '@/components/employer/CloseCompanyForm';
import { EmployerContactRequestsTab } from '@/components/employer/EmployerContactRequestsTab';
import { EmployerTeamPanel, type TeamInvitationRow, type TeamMemberRow } from '@/components/employer/EmployerTeamPanel';
import { EmployerTalentAndShortlistsTab } from '@/components/employer/EmployerTalentAndShortlistsTab';
import type {
  CompanySummary,
  JobApplicationItem,
  JobOpportunityItem,
  TaxonomiesBootstrap,
} from '@/types/pro';

const EMP_TABS = [
  'overview',
  'profile',
  'opportunities',
  'applicants',
  'talent',
  'shortlists',
  'contacts',
  'team',
  'verification',
  'settings',
] as const;
type EmpTab = (typeof EMP_TABS)[number];

interface MyCompanyRow {
  membership_id: number;
  role: string;
  can_manage: boolean;
  can_recruit: boolean;
  is_owner: boolean;
  company: CompanySummary;
}

interface PendingInvite {
  id: number;
  company_name?: string;
  role: string;
}

interface AffiliationReq {
  id: number;
  job_title: string;
  district?: string | null;
  is_current: boolean;
  affiliation_status: string;
  professional?: { slug: string; name: string; headline?: string } | null;
}

async function loadAllApplications(companyId: number): Promise<JobApplicationItem[]> {
  const all: JobApplicationItem[] = [];
  for (let page = 1, last = 1; page <= last; page++) {
    const res = await apiFetch<{ applications: JobApplicationItem[]; meta: { last_page: number } }>(
      `/api/v1/companies/${companyId}/applications?page=${page}`
    );
    all.push(...(res.applications || []));
    last = res.meta?.last_page ?? 1;
  }
  return all;
}

export default function EmployerDashboardPage() {
  const tx = useT();
  const router = useRouter();
  const { user, authenticated, loading, logout } = useAuth();

  const [tab, setTab] = useState<EmpTab>('overview');
  const [myCompanies, setMyCompanies] = useState<MyCompanyRow[]>([]);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [activeCompanyId, setActiveCompanyId] = useState<number | null>(null);

  const [dashMetrics, setDashMetrics] = useState<Record<string, number>>({});
  const [activeCompany, setActiveCompany] = useState<CompanySummary | null>(null);
  const [membership, setMembership] = useState<{ role: string; can_manage: boolean; can_recruit: boolean; is_owner: boolean } | null>(null);
  const [verRecords, setVerRecords] = useState<{ id: number; document_type: string; br_reference?: string; status: string; review_note?: string }[]>([]);

  const [opportunities, setOpportunities] = useState<JobOpportunityItem[]>([]);
  const [applications, setApplications] = useState<JobApplicationItem[]>([]);
  const [members, setMembers] = useState<TeamMemberRow[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitationRow[]>([]);
  const [affiliations, setAffiliations] = useState<AffiliationReq[]>([]);
  const [taxonomies, setTaxonomies] = useState<TaxonomiesBootstrap>({
    locale: 'en',
    categories: [],
    skills: [],
    districts: [],
    nvq_levels: [],
  });

  // Forms
  const [editName, setEditName] = useState('');
  const [editTagline, setEditTagline] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editIndustry, setEditIndustry] = useState('');
  const [editDistrict, setEditDistrict] = useState('Colombo');
  const [editWebsite, setEditWebsite] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const [verDocType, setVerDocType] = useState('br_certificate');
  const [verBrRef, setVerBrRef] = useState('');
  const [verNotes, setVerNotes] = useState('');
  const [verFile, setVerFile] = useState<File | null>(null);

  const [loadingInit, setLoadingInit] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!loading && !authenticated) {
      // Keep ?tab= and ?invite= so links from notices and invitation emails survive signing in.
      router.replace(`/sign-in?next=${encodeURIComponent(`/employer/dashboard${window.location.search}`)}`);
    }
  }, [loading, authenticated, router]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('tab') as EmpTab | null;
    if (requested && EMP_TABS.includes(requested)) setTab(requested);
  }, []);

  const loadCompaniesList = useCallback(async () => {
    if (!authenticated) return;
    try {
      const [compRes, taxRes] = await Promise.all([
        apiFetch<{ companies: MyCompanyRow[]; pending_invitations: PendingInvite[] }>('/api/v1/me/companies'),
        apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', { token: null }),
      ]);
      const list = compRes.companies || [];
      setMyCompanies(list);
      setPendingInvites(compRes.pending_invitations || []);
      setTaxonomies(taxRes);
      setActiveCompanyId((prev) =>
        list.some((row) => row.company.id === prev) ? prev : list[0]?.company.id ?? null
      );
    } finally {
      setLoadingInit(false);
    }
  }, [authenticated]);

  const loadActiveCompanyData = useCallback(async () => {
    if (!activeCompanyId) return;
    try {
      const [dash, jobsRes, memRes] = await Promise.all([
        apiFetch<{
          company: CompanySummary;
          membership: { role: string; can_manage: boolean; can_recruit: boolean; is_owner: boolean };
          metrics: Record<string, number>;
          verification_records: typeof verRecords;
        }>(`/api/v1/companies/${activeCompanyId}/dashboard`),
        apiFetch<{ opportunities: JobOpportunityItem[] }>(`/api/v1/companies/${activeCompanyId}/jobs`),
        apiFetch<{ members: TeamMemberRow[]; invitations: TeamInvitationRow[] }>(`/api/v1/companies/${activeCompanyId}/memberships`),
      ]);
      setActiveCompany(dash.company);
      setMembership(dash.membership);
      setDashMetrics(dash.metrics || {});
      setVerRecords(dash.verification_records || []);
      setOpportunities(jobsRes.opportunities || []);
      setMembers(memRes.members || []);
      setInvitations(memRes.invitations || []);

      setEditName(dash.company.name || '');
      setEditTagline(dash.company.tagline || '');
      setEditDesc(dash.company.description || '');
      setEditIndustry(dash.company.industry || '');
      setEditDistrict(dash.company.district || 'Colombo');
      setEditWebsite(dash.company.website || '');
      setEditEmail(dash.company.contact?.email || '');
      setEditPhone(dash.company.contact?.phone || '');

      if (dash.membership.can_recruit) {
        loadAllApplications(activeCompanyId)
          .then(setApplications)
          .catch(() => setApplications([]));
      } else {
        setApplications([]);
      }
      if (dash.membership.can_manage) {
        apiFetch<{ affiliations: AffiliationReq[] }>(`/api/v1/companies/${activeCompanyId}/affiliations`)
          .then((r) => setAffiliations(r.affiliations || []))
          .catch(() => setAffiliations([]));
      } else {
        setAffiliations([]);
      }
    } catch {
      // handled gracefully
    }
  }, [activeCompanyId]);

  useEffect(() => {
    loadCompaniesList();
  }, [loadCompaniesList]);

  useEffect(() => {
    loadActiveCompanyData();
  }, [loadActiveCompanyData]);

  const acceptInvite = useCallback(
    async (invitation: { invitation_id: number } | { token: string }) => {
      setMsg('');
      setErr('');
      try {
        const res = await apiFetch<{ membership?: { company_id?: number } }>('/api/v1/company-invitations/accept', {
          method: 'POST',
          body: JSON.stringify(invitation),
        });
        await loadCompaniesList();
        if (res.membership?.company_id) setActiveCompanyId(res.membership.company_id);
        setMsg(tx('Company invitation accepted.'));
      } catch (e) {
        setErr(e instanceof Error ? e.message : tx('Action failed.'));
      }
    },
    [loadCompaniesList, tx]
  );

  // Opened from an invitation email.
  const inviteHandled = useRef(false);
  useEffect(() => {
    if (!authenticated || inviteHandled.current) return;
    const token = new URLSearchParams(window.location.search).get('invite');
    if (!token) return;
    inviteHandled.current = true;
    // Keep the one-time token out of browser history and referrer headers.
    window.history.replaceState(null, '', '/employer/dashboard');
    void acceptInvite({ token });
  }, [authenticated, acceptInvite]);

  async function leftCompany(message: string) {
    setActiveCompany(null);
    setMembership(null);
    setTab('overview');
    await loadCompaniesList();
    setMsg(message);
  }

  async function saveCompanyProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCompanyId) return;
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${activeCompanyId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editName.trim(),
          tagline: editTagline.trim() || null,
          description: editDesc.trim() || null,
          industry: editIndustry.trim(),
          district: editDistrict,
          website: editWebsite.trim() || null,
          contact_email: editEmail.trim() || null,
          contact_phone: editPhone.trim() || null,
        }),
      });
      setMsg(tx('Company profile updated.'));
      await loadActiveCompanyData();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to update company.'));
    }
  }

  async function submitVerification(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCompanyId) return;
    setMsg('');
    setErr('');
    try {
      const fd = new FormData();
      fd.append('document_type', verDocType);
      fd.append('br_reference', verBrRef.trim());
      if (verNotes.trim()) fd.append('notes', verNotes.trim());
      if (verFile) {
        const prepared = await fitUploadLimit(verFile);
        if (!prepared) {
          throw new Error(tx('This file is too large. Please use a photo or a PDF smaller than 4 MB.'));
        }
        fd.append('document', prepared);
      }

      await apiFetch(`/api/v1/companies/${activeCompanyId}/verification`, {
        method: 'POST',
        body: fd,
      });
      setVerBrRef('');
      setVerNotes('');
      setVerFile(null);
      setMsg(tx('Company verification submitted for Blu administrative review.'));
      await loadActiveCompanyData();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to submit verification.'));
    }
  }

  async function reviewAffiliation(experienceId: number, decision: 'verified' | 'rejected') {
    if (!activeCompanyId) return;
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${activeCompanyId}/affiliations/${experienceId}/review`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      setMsg(tx('Employee affiliation marked as {0}.', [tx(decision)]));
      await loadActiveCompanyData();
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx('Action failed.'));
    }
  }

  if (loading || loadingInit || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-warm text-sm text-blu-inkSecondary">
        {tx('Loading Employer Workspace...')}
      </div>
    );
  }

  const invitesBox = pendingInvites.length > 0 && (
    <div className="rounded-2xl border border-blu-electric/25 bg-blu-ice p-4 text-left space-y-2">
      <p className="text-xs font-bold text-blu-electric">{tx('Pending Team Invitations')}</p>
      {pendingInvites.map((inv) => (
        <div key={inv.id} className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-blu-ink">
            {inv.company_name} ({tx(inv.role)})
          </span>
          <button
            type="button"
            onClick={() => acceptInvite({ invitation_id: inv.id })}
            className="rounded-full bg-blu-electric px-3 py-1 text-xs font-semibold text-white"
          >
            {tx('Accept')}
          </button>
        </div>
      ))}
    </div>
  );

  if (myCompanies.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-warm px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-blu-border bg-white p-8 space-y-5 text-center">
          <Building2 className="mx-auto h-10 w-10 text-blu-electric" />
          <h1 className="font-display text-2xl font-bold text-blu-ink">
            {tx('Set up your Blu Employer Workspace')}
          </h1>
          <p className="text-sm text-blu-inkSecondary">
            {tx('Register your company to publish domestic skilled vacancies, verify employee affiliations, and manage candidates in one place.')}
          </p>

          {(msg || err) && (
            <p role={err ? 'alert' : 'status'} className={`text-xs font-semibold ${err ? 'text-rose-700' : 'text-emerald-800'}`}>
              {err || msg}
            </p>
          )}
          {invitesBox}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/companies/register"
              className="rounded-full bg-blu-electric px-6 py-2.5 text-xs font-semibold text-white hover:bg-blu-electricHover"
            >
              {tx('Register Company')}
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full border border-blu-borderStrong px-6 py-2.5 text-xs font-semibold text-blu-ink"
            >
              {tx('Back to Professional Dashboard')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: tx('Overview'), icon: LayoutDashboard, group: tx('Company') },
    { id: 'profile', label: tx('Company Profile'), icon: Building2, group: tx('Company') },
    { id: 'opportunities', label: tx('Opportunities'), icon: Briefcase, badge: dashMetrics.active_vacancies || undefined, group: tx('Recruitment') },
    { id: 'applicants', label: tx('Applicants'), icon: Users, badge: dashMetrics.applications_received || undefined, group: tx('Recruitment') },
    { id: 'talent', label: tx('Talent Discovery'), icon: Search, group: tx('Recruitment') },
    { id: 'shortlists', label: tx('Shortlists'), icon: Bookmark, group: tx('Recruitment') },
    { id: 'contacts', label: tx('Contact Requests'), icon: MessageSquare, group: tx('Recruitment') },
    { id: 'team', label: tx('Team & Affiliations'), icon: UserPlus, badge: dashMetrics.pending_affiliations || undefined, group: tx('Organization') },
    { id: 'verification', label: tx('Verification'), icon: ShieldCheck, group: tx('Organization') },
    { id: 'settings', label: tx('Settings'), icon: Settings, group: tx('Organization') },
  ];

  return (
    <DashboardShell
      brandBadge={tx('Employer Portal')}
      title={activeCompany?.name || tx('Employer Dashboard')}
      subtitle={activeCompany
          ? tx('{0} · Role: {1}', [activeCompany.is_verified ? tx('Verified Employer') : tx('Verification: {0}', [tx(activeCompany.verification_status)]), tx(membership?.role || 'member')])
          : undefined}
      user={user}
      navItems={navItems}
      activeId={tab}
      onSelect={(id) => {
        setMsg('');
        setErr('');
        setTab(id as EmpTab);
      }}
      onLogout={async () => {
        await logout();
        router.push('/');
      }}
      footerLinks={[
        { label: tx('My Professional Dashboard'), href: '/dashboard' },
        { label: tx('Blu Careers Directory'), href: '/jobs' },
        { label: tx('Public Website'), href: '/' },
      ]}
      topAction={
        activeCompany ? (
          <Link
            href={`/company/${activeCompany.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric"
          >
            {tx('View Company Page')}{' '}<ExternalLink className="h-3.5 w-3.5" />
          </Link>
        ) : null
      }
    >
      {msg && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}
      {err && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {err}
        </div>
      )}

      {invitesBox && <div className="mb-5">{invitesBox}</div>}

      {/* 1. OVERVIEW */}
      {tab === 'overview' && activeCompany && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Active Vacancies', `${dashMetrics.active_vacancies ?? 0} / ${dashMetrics.active_job_limit ?? 10}`],
              ['Applications Received', String(dashMetrics.applications_received ?? 0)],
              ['Shortlisted Candidates', String(dashMetrics.shortlisted_candidates ?? 0)],
              ['Shortlist Conversion', `${dashMetrics.shortlist_conversion_pct ?? 0}%`],
              ['Company Profile Score', `${dashMetrics.company_completion_score ?? 0}%`],
              ['Verification Status', activeCompany.is_verified ? 'Verified' : activeCompany.verification_status],
              ['Pending Affiliations', String(dashMetrics.pending_affiliations ?? 0)],
              ['Company Followers', String(dashMetrics.followers_count ?? 0)],
            ].map(([label, val]) => (
              <div key={label} className="rounded-2xl border border-blu-border bg-white p-5">
                <p className="text-xs font-medium text-blu-inkMuted">{tx(label)}</p>
                <p
                  className={`mt-1.5 break-words font-display font-bold capitalize text-blu-ink tabular-nums ${
                    /\d/.test(val) ? 'text-2xl' : 'text-base leading-8'
                  }`}
                >
                  {tx(val)}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-blu-border bg-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-blu-ink">
                {activeCompany.is_verified
                  ? tx('Verified Employer Ready to Hire')
                  : tx('Complete Company Verification')}
              </h2>
              <p className="mt-1 text-xs text-blu-inkSecondary">
                {activeCompany.is_verified
                  ? tx('Your company page displays the Blu Verified Employer badge across vacancies and team affiliations.')
                  : tx('Submit your Sri Lanka Business Registration (BR) to earn Verified Employer status.')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!activeCompany.is_verified && (
                <button
                  type="button"
                  onClick={() => setTab('verification')}
                  className="rounded-full border border-blu-electric px-4 py-2 text-xs font-semibold text-blu-electric"
                >
                  {tx('Submit Verification')}
                </button>
              )}
              <button
                type="button"
                onClick={() => setTab('opportunities')}
                className="rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white"
              >
                {tx('Post Opportunity')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. COMPANY PROFILE */}
      {tab === 'profile' && activeCompany && (
        <form onSubmit={saveCompanyProfile} className="rounded-2xl border border-blu-border bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-blu-ink">{tx('Edit Company Profile')}</h2>
          {membership?.can_manage && (
            <CompanyMediaUploader company={activeCompany} onUpdated={loadActiveCompanyData} />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">{tx('Company Name')}</span>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">{tx('Tagline')}</span>
              <input value={editTagline} onChange={(e) => setEditTagline(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">{tx('Industry')}</span>
              <input value={editIndustry} onChange={(e) => setEditIndustry(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">{tx('Primary District')}</span>
              <select value={editDistrict} onChange={(e) => setEditDistrict(e.target.value)} className="blu-input mt-1 text-xs">
                {(taxonomies.districts.length ? taxonomies.districts : ['Colombo', 'Gampaha', 'Kandy', 'Galle']).map((d) => (
                  <option key={d} value={d}>{tx(d)}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold">{tx('Contact Email')}</span>
              <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">{tx('Phone')}</span>
              <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">{tx('Website')}</span>
              <input type="url" value={editWebsite} onChange={(e) => setEditWebsite(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">{tx('Company Description')}</span>
              <textarea rows={4} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
          </div>
          {membership?.can_manage && (
            <button type="submit" className="rounded-full bg-blu-electric px-5 py-2.5 text-xs font-semibold text-white">
              {tx('Save Company Profile')}
            </button>
          )}
        </form>
      )}

      {/* 3 & 4. OPPORTUNITIES & APPLICANTS */}
      {(tab === 'opportunities' || tab === 'applicants') && activeCompanyId && (
        <EmployerJobsAndApplicantsTab
          key={activeCompanyId}
          mode={tab}
          companyId={activeCompanyId}
          canRecruit={Boolean(membership?.can_recruit)}
          opportunities={opportunities}
          applications={applications}
          taxonomies={taxonomies}
          onReload={loadActiveCompanyData}
        />
      )}

      {/* 5 & 6. TALENT DISCOVERY & SHORTLISTS */}
      {(tab === 'talent' || tab === 'shortlists') && activeCompanyId && (
        <EmployerTalentAndShortlistsTab
          key={activeCompanyId}
          mode={tab}
          companyId={activeCompanyId}
          canRecruit={Boolean(membership?.can_recruit)}
          taxonomies={taxonomies}
        />
      )}

      {tab === 'contacts' && activeCompanyId && membership && (
        membership.can_recruit ? (
          <EmployerContactRequestsTab key={activeCompanyId} companyId={activeCompanyId} />
        ) : (
          <p className="rounded-2xl border border-blu-border bg-white p-6 text-xs text-blu-inkMuted">
            {tx('Only owners, administrators and recruiters can see contact requests.')}
          </p>
        )
      )}

      {/* 7. TEAM MEMBERS & EMPLOYEE AFFILIATIONS */}
      {tab === 'team' && (
        <div className="space-y-6">
          {/* Employee Affiliation Verification Requests */}
          <div className="rounded-2xl border border-blu-border bg-white p-6 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-blu-ink">
                {tx('Employee Affiliation Verification ({0})', [affiliations.length])}
              </h2>
              <p className="text-xs text-blu-inkMuted">
                {tx('Confirm whether these professionals have worked with your company. Employers can verify or decline affiliation claims without altering personal worker profiles.')}
              </p>
            </div>
            {activeCompany && !activeCompany.is_verified && (
              <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                {tx('Your company must be verified by Blu before you can confirm employment. You can still decline requests.')}
              </p>
            )}
            {affiliations.length === 0 ? (
              <p className="text-xs text-blu-inkMuted">{tx('No affiliation requests yet.')}</p>
            ) : (
              <div className="divide-y divide-blu-iceSubtle">
                {affiliations.map((aff) => (
                  <div key={aff.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-display text-sm font-bold text-blu-ink">
                        {aff.professional?.name || tx('Professional')} · {aff.job_title}
                      </p>
                      <p className="text-xs text-blu-inkSecondary">
                        {tx('Status:')}{' '}<strong className="capitalize">{tx(aff.affiliation_status)}</strong>{' '}
                        {aff.is_current ? tx('· Current Employee') : ''}
                      </p>
                    </div>
                    {membership?.can_manage && aff.affiliation_status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={!activeCompany?.is_verified}
                          onClick={() => reviewAffiliation(aff.id, 'verified')}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />{' '}{tx('Confirm Affiliation')}
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewAffiliation(aff.id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700"
                        >
                          <X className="h-3.5 w-3.5" />{' '}{tx('Decline')}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {activeCompanyId && (
            <EmployerTeamPanel
              key={activeCompanyId}
              companyId={activeCompanyId}
              currentUserId={user.id}
              members={members}
              invitations={invitations}
              canManage={Boolean(membership?.can_manage)}
              isOwner={Boolean(membership?.is_owner)}
              onChanged={loadActiveCompanyData}
              onLeft={() => leftCompany(tx('You have left the company.'))}
            />
          )}
        </div>
      )}

      {/* 8. COMPANY VERIFICATION */}
      {tab === 'verification' && activeCompany && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-blu-border bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-blu-ink">
                  {tx('Employer Business Verification')}
                </h2>
                <p className="text-xs text-blu-inkMuted">
                  {tx('Documents are stored in private non-public storage and reviewed by Blu moderators.')}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase ${
                  activeCompany.is_verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                }`}
              >
                {activeCompany.is_verified && <BadgeCheck className="h-3.5 w-3.5" />}
                {tx(activeCompany.verification_status)}
              </span>
            </div>

            {membership?.can_manage && activeCompany.is_verified && (
              <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                {tx('Your company is verified. If you send a different registration number, the badge is removed until we check it.')}
              </p>
            )}
            {membership?.can_manage && (
              <form onSubmit={submitVerification} className="grid gap-3.5 rounded-xl bg-blu-warm p-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold">{tx('Document Type')}</span>
                  <select value={verDocType} onChange={(e) => setVerDocType(e.target.value)} className="blu-input mt-1 text-xs">
                    <option value="br_certificate">{tx('Sri Lanka Business Registration (BR / Form 1)')}</option>
                    <option value="company_letterhead">{tx('Authorized Company Letterhead')}</option>
                    <option value="trade_license">{tx('Engineering / Trade License (CIDA / CEB)')}</option>
                    <option value="vocational_accreditation">{tx('TVEC / Vocational Institute Accreditation')}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold">{tx('Registration / Reference Number *')}</span>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={verBrRef}
                    onChange={(e) => setVerBrRef(e.target.value)}
                    placeholder={tx('e.g. PV-00123456')}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold">{tx('Supporting Document (PDF/JPG/PNG, Optional)')}</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => setVerFile(e.target.files?.[0] || null)}
                    className="mt-1 block w-full text-xs text-blu-inkSecondary"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold">{tx('Reviewer Notes')}</span>
                  <textarea
                    rows={2}
                    value={verNotes}
                    onChange={(e) => setVerNotes(e.target.value)}
                    placeholder={tx('Optional notes for Blu verification team...')}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <Upload className="h-3.5 w-3.5" />{' '}{tx('Submit Company Verification')}
                  </button>
                </div>
              </form>
            )}

            {verRecords.length > 0 && (
              <div className="divide-y divide-blu-iceSubtle pt-2">
                {verRecords.map((rec) => (
                  <div key={rec.id} className="flex items-center justify-between py-2.5 text-xs">
                    <span>
                      <strong>{tx(rec.document_type.replace('_', ' '))}</strong>{' '}{tx('· Ref: {0}', [rec.br_reference])}
                    </span>
                    <span className="rounded-full bg-blu-warm px-2.5 py-0.5 font-bold uppercase">
                      {tx(rec.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. SETTINGS & COMPANY SWITCHER */}
      {tab === 'settings' && activeCompany && (
        <div className="space-y-6">
        <div className="rounded-2xl border border-blu-border bg-white p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-blu-ink">
            {tx('Workspace Settings & Pilot Entitlements')}
          </h2>
          <div className="rounded-xl bg-blu-warm p-4 text-xs space-y-1.5">
            <p>
              <strong>{tx('Current Plan Tier:')}</strong>{' '}{tx('Free pilot. No billing is active during the Sri Lanka employer pilot.')}
            </p>
            <p>
              <strong>{tx('Active Domestic Vacancy Allowance:')}</strong>{' '}{tx('{0} concurrent roles', [activeCompany.active_job_limit || 10])}
            </p>
          </div>
          {myCompanies.length > 1 && (
            <div>
              <p className="text-xs font-semibold text-blu-ink">{tx('Switch Active Organization')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {myCompanies.map((mc) => (
                  <button
                    key={mc.company.id}
                    type="button"
                    onClick={() => setActiveCompanyId(mc.company.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                      mc.company.id === activeCompanyId
                        ? 'bg-blu-electric text-white'
                        : 'border border-blu-border bg-white text-blu-ink'
                    }`}
                  >
                    {mc.company.name} ({tx(mc.role)})
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="border-t border-blu-border pt-4">
            <Link
              href="/companies/register"
              className="inline-flex items-center gap-1.5 rounded-full border border-blu-ink px-4 py-2 text-xs font-semibold text-blu-ink hover:bg-blu-charcoal hover:text-white"
            >
              {tx('Register Another Organization')}
            </Link>
          </div>
        </div>
        {membership?.is_owner && (
          <CloseCompanyForm
            key={activeCompany.id}
            companyId={activeCompany.id}
            companyName={activeCompany.name}
            onClosed={() => leftCompany(tx('The company has been closed.'))}
          />
        )}
        </div>
      )}
    </DashboardShell>
  );
}
