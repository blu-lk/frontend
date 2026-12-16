'use client';

import { useCallback, useEffect, useState } from 'react';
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
import { DashboardShell, type DashboardNavItem } from '@/components/dashboard/DashboardShell';
import { EmployerJobsAndApplicantsTab } from '@/components/employer/EmployerJobsAndApplicantsTab';
import { EmployerTalentAndShortlistsTab } from '@/components/employer/EmployerTalentAndShortlistsTab';
import type {
  CompanySummary,
  JobApplicationItem,
  JobOpportunityItem,
  TaxonomiesBootstrap,
} from '@/types/pro';

type EmpTab =
  | 'overview'
  | 'profile'
  | 'opportunities'
  | 'applicants'
  | 'talent'
  | 'shortlists'
  | 'team'
  | 'verification'
  | 'settings';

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

interface TeamMemberRow {
  id: number;
  user_id: number;
  role: string;
  user?: { name: string; email: string } | null;
}

export default function EmployerDashboardPage() {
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

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'recruiter' | 'member'>('recruiter');

  const [verDocType, setVerDocType] = useState('br_certificate');
  const [verBrRef, setVerBrRef] = useState('');
  const [verNotes, setVerNotes] = useState('');
  const [verFile, setVerFile] = useState<File | null>(null);

  const [loadingInit, setLoadingInit] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!loading && !authenticated) {
      router.replace('/sign-in?next=/employer/dashboard');
    }
  }, [loading, authenticated, router]);

  const loadCompaniesList = useCallback(async () => {
    if (!authenticated) return;
    try {
      const [compRes, taxRes] = await Promise.all([
        apiFetch<{ companies: MyCompanyRow[]; pending_invitations: PendingInvite[] }>('/api/v1/me/companies'),
        apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap?lang=en', { token: null }),
      ]);
      const list = compRes.companies || [];
      setMyCompanies(list);
      setPendingInvites(compRes.pending_invitations || []);
      setTaxonomies(taxRes);
      if (list.length > 0) {
        setActiveCompanyId((prev) => prev ?? list[0].company.id);
      }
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
        apiFetch<{ members: TeamMemberRow[] }>(`/api/v1/companies/${activeCompanyId}/memberships`),
      ]);
      setActiveCompany(dash.company);
      setMembership(dash.membership);
      setDashMetrics(dash.metrics || {});
      setVerRecords(dash.verification_records || []);
      setOpportunities(jobsRes.opportunities || []);
      setMembers(memRes.members || []);

      setEditName(dash.company.name || '');
      setEditTagline(dash.company.tagline || '');
      setEditDesc(dash.company.description || '');
      setEditIndustry(dash.company.industry || '');
      setEditDistrict(dash.company.district || 'Colombo');
      setEditWebsite(dash.company.website || '');
      setEditEmail(dash.company.contact?.email || '');
      setEditPhone(dash.company.contact?.phone || '');

      if (dash.membership.can_recruit) {
        apiFetch<{ applications: JobApplicationItem[] }>(`/api/v1/companies/${activeCompanyId}/applications`)
          .then((r) => setApplications(r.applications || []))
          .catch(() => setApplications([]));
      }
      if (dash.membership.can_manage) {
        apiFetch<{ affiliations: AffiliationReq[] }>(`/api/v1/companies/${activeCompanyId}/affiliations`)
          .then((r) => setAffiliations(r.affiliations || []))
          .catch(() => setAffiliations([]));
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

  async function acceptInvite(invitationId: number) {
    await apiFetch('/api/v1/company-invitations/accept', {
      method: 'POST',
      body: JSON.stringify({ invitation_id: invitationId }),
    });
    setMsg('Company invitation accepted.');
    await loadCompaniesList();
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
      setMsg('Company profile updated.');
      await loadActiveCompanyData();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to update company.');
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
      if (verFile) fd.append('document', verFile);

      await apiFetch(`/api/v1/companies/${activeCompanyId}/verification`, {
        method: 'POST',
        body: fd,
      });
      setVerBrRef('');
      setVerNotes('');
      setVerFile(null);
      setMsg('Company verification submitted for Blu administrative review.');
      await loadActiveCompanyData();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to submit verification.');
    }
  }

  async function inviteTeamMember(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCompanyId) return;
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${activeCompanyId}/invitations`, {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });
      setInviteEmail('');
      setMsg('Team invitation created.');
      await loadActiveCompanyData();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to invite member.');
    }
  }

  async function reviewAffiliation(experienceId: number, decision: 'verified' | 'rejected') {
    if (!activeCompanyId) return;
    await apiFetch(`/api/v1/companies/${activeCompanyId}/affiliations/${experienceId}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
    setMsg(`Employee affiliation marked as ${decision}.`);
    await loadActiveCompanyData();
  }

  if (loading || loadingInit || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] text-sm text-[#525866]">
        Loading Employer Workspace...
      </div>
    );
  }

  if (myCompanies.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-[#E5E7EB] bg-white p-8 space-y-5 text-center">
          <Building2 className="mx-auto h-10 w-10 text-[#0055FF]" />
          <h1 className="font-display text-2xl font-bold text-[#111318]">
            Set up your Blu Employer Workspace
          </h1>
          <p className="text-sm text-[#525866]">
            Register your company to publish domestic skilled vacancies, verify employee
            affiliations, and manage candidates in one place.
          </p>

          {pendingInvites.length > 0 && (
            <div className="rounded-2xl border border-[#0055FF]/25 bg-[#F5F9FF] p-4 text-left space-y-2">
              <p className="text-xs font-bold text-[#0055FF]">Pending Team Invitations</p>
              {pendingInvites.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#111318]">
                    {inv.company_name} ({inv.role})
                  </span>
                  <button
                    type="button"
                    onClick={() => acceptInvite(inv.id)}
                    className="rounded-full bg-[#0055FF] px-3 py-1 text-xs font-semibold text-white"
                  >
                    Accept
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/companies/register"
              className="rounded-full bg-[#0055FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0044CC]"
            >
              Register Company
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full border border-[#D2D2D7] px-6 py-2.5 text-xs font-semibold text-[#111318]"
            >
              Back to Professional Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Company' },
    { id: 'profile', label: 'Company Profile', icon: Building2, group: 'Company' },
    { id: 'opportunities', label: 'Opportunities', icon: Briefcase, badge: dashMetrics.active_vacancies || undefined, group: 'Recruitment' },
    { id: 'applicants', label: 'Applicants', icon: Users, badge: dashMetrics.applications_received || undefined, group: 'Recruitment' },
    { id: 'talent', label: 'Talent Discovery', icon: Search, group: 'Recruitment' },
    { id: 'shortlists', label: 'Shortlists', icon: Bookmark, group: 'Recruitment' },
    { id: 'team', label: 'Team & Affiliations', icon: UserPlus, badge: dashMetrics.pending_affiliations || undefined, group: 'Organization' },
    { id: 'verification', label: 'Verification', icon: ShieldCheck, group: 'Organization' },
    { id: 'settings', label: 'Settings', icon: Settings, group: 'Organization' },
  ];

  return (
    <DashboardShell
      brandBadge="Employer Portal"
      title={activeCompany?.name || 'Employer Dashboard'}
      subtitle={
        activeCompany
          ? `${activeCompany.is_verified ? 'Verified Employer' : 'Verification: ' + activeCompany.verification_status} · Role: ${membership?.role || 'member'}`
          : undefined
      }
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
        { label: 'My Professional Dashboard', href: '/dashboard' },
        { label: 'Blu Careers Directory', href: '/jobs' },
        { label: 'Public Website', href: '/' },
      ]}
      topAction={
        activeCompany ? (
          <Link
            href={`/company/${activeCompany.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111318] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0055FF]"
          >
            View Company Page <ExternalLink className="h-3.5 w-3.5" />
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
              <div key={label} className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                <p className="text-xs font-medium text-[#6E6E73]">{label}</p>
                <p className="mt-1.5 font-display text-2xl font-bold capitalize text-[#111318] tabular-nums">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#111318]">
                {activeCompany.is_verified
                  ? 'Verified Employer Ready to Hire'
                  : 'Complete Company Verification'}
              </h2>
              <p className="mt-1 text-xs text-[#525866]">
                {activeCompany.is_verified
                  ? 'Your company page displays the Blu Verified Employer badge across vacancies and team affiliations.'
                  : 'Submit your Sri Lanka Business Registration (BR) to earn Verified Employer status.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!activeCompany.is_verified && (
                <button
                  type="button"
                  onClick={() => setTab('verification')}
                  className="rounded-full border border-[#0055FF] px-4 py-2 text-xs font-semibold text-[#0055FF]"
                >
                  Submit Verification
                </button>
              )}
              <button
                type="button"
                onClick={() => setTab('opportunities')}
                className="rounded-full bg-[#0055FF] px-4 py-2 text-xs font-semibold text-white"
              >
                Post Opportunity
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. COMPANY PROFILE */}
      {tab === 'profile' && activeCompany && (
        <form onSubmit={saveCompanyProfile} className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#111318]">Edit Company Profile</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">Company Name</span>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">Tagline</span>
              <input value={editTagline} onChange={(e) => setEditTagline(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Industry</span>
              <input value={editIndustry} onChange={(e) => setEditIndustry(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Primary District</span>
              <select value={editDistrict} onChange={(e) => setEditDistrict(e.target.value)} className="blu-input mt-1 text-xs">
                {(taxonomies.districts.length ? taxonomies.districts : ['Colombo', 'Gampaha', 'Kandy', 'Galle']).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Contact Email</span>
              <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Phone</span>
              <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">Website</span>
              <input type="url" value={editWebsite} onChange={(e) => setEditWebsite(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">Company Description</span>
              <textarea rows={4} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="blu-input mt-1 text-xs" />
            </label>
          </div>
          {membership?.can_manage && (
            <button type="submit" className="rounded-full bg-[#0055FF] px-5 py-2.5 text-xs font-semibold text-white">
              Save Company Profile
            </button>
          )}
        </form>
      )}

      {/* 3 & 4. OPPORTUNITIES & APPLICANTS */}
      {(tab === 'opportunities' || tab === 'applicants') && activeCompanyId && (
        <EmployerJobsAndApplicantsTab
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
          mode={tab}
          companyId={activeCompanyId}
          canRecruit={Boolean(membership?.can_recruit)}
          taxonomies={taxonomies}
        />
      )}

      {/* 7. TEAM MEMBERS & EMPLOYEE AFFILIATIONS */}
      {tab === 'team' && (
        <div className="space-y-6">
          {/* Employee Affiliation Verification Requests */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#111318]">
                Employee Affiliation Verification ({affiliations.length})
              </h2>
              <p className="text-xs text-[#6E6E73]">
                Confirm whether these professionals have worked with your company. Employers can
                verify or decline affiliation claims without altering personal worker profiles.
              </p>
            </div>
            {affiliations.length === 0 ? (
              <p className="text-xs text-[#6E6E73]">No affiliation requests yet.</p>
            ) : (
              <div className="divide-y divide-[#F0F0F2]">
                {affiliations.map((aff) => (
                  <div key={aff.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-display text-sm font-bold text-[#111318]">
                        {aff.professional?.name || 'Professional'} · {aff.job_title}
                      </p>
                      <p className="text-xs text-[#525866]">
                        Status: <strong className="capitalize">{aff.affiliation_status}</strong>{' '}
                        {aff.is_current ? '· Current Employee' : ''}
                      </p>
                    </div>
                    {membership?.can_manage && aff.affiliation_status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => reviewAffiliation(aff.id, 'verified')}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          <Check className="h-3.5 w-3.5" /> Confirm Affiliation
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewAffiliation(aff.id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700"
                        >
                          <X className="h-3.5 w-3.5" /> Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Organization Team Members */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Organization Team ({members.length})
            </h2>
            {membership?.can_manage && (
              <form onSubmit={inviteTeamMember} className="grid gap-3 rounded-xl bg-[#F7F6F2] p-4 sm:grid-cols-12">
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Colleague email address"
                  className="blu-input text-xs sm:col-span-6"
                />
                <select aria-label="Team member role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as 'admin' | 'recruiter' | 'member')}
                  className="blu-input text-xs sm:col-span-3"
                >
                  <option value="recruiter">Recruiter</option>
                  <option value="admin">Administrator</option>
                  <option value="member">Member</option>
                </select>
                <button type="submit" className="rounded-xl bg-[#111318] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0055FF] sm:col-span-3">
                  Invite Member
                </button>
              </form>
            )}
            <div className="divide-y divide-[#F0F0F2]">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-bold text-[#111318]">{m.user?.name || `User #${m.user_id}`}</p>
                    <p className="text-[#6E6E73]">{m.user?.email}</p>
                  </div>
                  <span className="rounded-full bg-[#F7F6F2] px-3 py-1 font-bold uppercase text-[#111318]">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. COMPANY VERIFICATION */}
      {tab === 'verification' && activeCompany && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-[#111318]">
                  Employer Business Verification
                </h2>
                <p className="text-xs text-[#6E6E73]">
                  Documents are stored in private non-public storage and reviewed by Blu moderators.
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase ${
                  activeCompany.is_verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                }`}
              >
                {activeCompany.is_verified && <BadgeCheck className="h-3.5 w-3.5" />}
                {activeCompany.verification_status}
              </span>
            </div>

            {membership?.can_manage && (
              <form onSubmit={submitVerification} className="grid gap-3.5 rounded-xl bg-[#F7F6F2] p-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold">Document Type</span>
                  <select value={verDocType} onChange={(e) => setVerDocType(e.target.value)} className="blu-input mt-1 text-xs">
                    <option value="br_certificate">Sri Lanka Business Registration (BR / Form 1)</option>
                    <option value="company_letterhead">Authorized Company Letterhead</option>
                    <option value="trade_license">Engineering / Trade License (CIDA / CEB)</option>
                    <option value="vocational_accreditation">TVEC / Vocational Institute Accreditation</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold">Registration / Reference Number *</span>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={verBrRef}
                    onChange={(e) => setVerBrRef(e.target.value)}
                    placeholder="e.g. PV-00123456"
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold">Supporting Document (PDF/JPG/PNG, Optional)</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => setVerFile(e.target.files?.[0] || null)}
                    className="mt-1 block w-full text-xs text-[#525866]"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold">Reviewer Notes</span>
                  <textarea
                    rows={2}
                    value={verNotes}
                    onChange={(e) => setVerNotes(e.target.value)}
                    placeholder="Optional notes for Blu verification team..."
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <Upload className="h-3.5 w-3.5" /> Submit Company Verification
                  </button>
                </div>
              </form>
            )}

            {verRecords.length > 0 && (
              <div className="divide-y divide-[#F0F0F2] pt-2">
                {verRecords.map((rec) => (
                  <div key={rec.id} className="flex items-center justify-between py-2.5 text-xs">
                    <span>
                      <strong>{rec.document_type.replace('_', ' ')}</strong> · Ref: {rec.br_reference}
                    </span>
                    <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 font-bold uppercase">
                      {rec.status}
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
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-[#111318]">
            Workspace Settings &amp; Pilot Entitlements
          </h2>
          <div className="rounded-xl bg-[#F7F6F2] p-4 text-xs space-y-1.5">
            <p>
              <strong>Current Plan Tier:</strong> {activeCompany.pilot_tier || 'free_pilot'} (No
              billing active during Sri Lanka employer pilot)
            </p>
            <p>
              <strong>Active Domestic Vacancy Allowance:</strong> {activeCompany.active_job_limit || 10} concurrent roles
            </p>
          </div>
          {myCompanies.length > 1 && (
            <div>
              <p className="text-xs font-semibold text-[#111318]">Switch Active Organization</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {myCompanies.map((mc) => (
                  <button
                    key={mc.company.id}
                    type="button"
                    onClick={() => setActiveCompanyId(mc.company.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                      mc.company.id === activeCompanyId
                        ? 'bg-[#0055FF] text-white'
                        : 'border border-[#E5E7EB] bg-white text-[#111318]'
                    }`}
                  >
                    {mc.company.name} ({mc.role})
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="border-t border-[#E5E7EB] pt-4">
            <Link
              href="/companies/register"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#111318] px-4 py-2 text-xs font-semibold text-[#111318] hover:bg-[#111318] hover:text-white"
            >
              Register Another Organization
            </Link>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
