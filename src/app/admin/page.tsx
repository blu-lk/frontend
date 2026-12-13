'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  Building2,
  CheckCircle2,
  ClipboardList,
  Flag,
  LayoutDashboard,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { isAdminUser, useAuth } from '@/lib/auth';
import { DashboardShell, type DashboardNavItem } from '@/components/dashboard/DashboardShell';

type AdminTab =
  | 'overview'
  | 'kyc'
  | 'qualifications'
  | 'profiles'
  | 'reports'
  | 'employers'
  | 'audit';

interface AdminMetrics {
  published_profiles: number;
  total_profiles: number;
  restricted_profiles: number;
  published_projects: number;
  pending_kyc_documents: number;
  pending_qualifications: number;
  open_reports: number;
  new_employer_inquiries: number;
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
  status: string;
  user?: { display_name?: string; email?: string };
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
  const [profiles, setProfiles] = useState<AdminProfileRow[]>([]);
  const [qualifications, setQualifications] = useState<AdminQualificationRow[]>([]);
  const [reports, setReports] = useState<AdminReportRow[]>([]);
  const [kycDocs, setKycDocs] = useState<AdminKycDoc[]>([]);
  const [inquiries, setInquiries] = useState<AdminEmployerInquiry[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState('');

  // Standalone admin login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const loadAdminData = useCallback(async () => {
    setBusy(true);
    try {
      const [ov, profs, quals, reps, kyc, emps, aud] = await Promise.allSettled([
        apiFetch<{ metrics?: AdminMetrics }>('/api/v1/admin/overview'),
        apiFetch<{ data?: AdminProfileRow[] }>('/api/v1/admin/profiles'),
        apiFetch<{ data?: AdminQualificationRow[] }>('/api/v1/admin/qualifications'),
        apiFetch<{ data?: AdminReportRow[] }>('/api/v1/admin/reports'),
        apiFetch<{ data?: AdminKycDoc[] }>('/api/admin/verification/documents'),
        apiFetch<{ data?: AdminEmployerInquiry[] }>('/api/v1/admin/employer-inquiries'),
        apiFetch<{ data?: AdminAuditRow[] }>('/api/v1/admin/audit-history'),
      ]);
      if (ov.status === 'fulfilled' && ov.value.metrics) setMetrics(ov.value.metrics);
      if (profs.status === 'fulfilled') setProfiles(profs.value.data || []);
      if (quals.status === 'fulfilled') setQualifications(quals.value.data || []);
      if (reps.status === 'fulfilled') setReports(reps.value.data || []);
      if (kyc.status === 'fulfilled') setKycDocs(kyc.value.data || []);
      if (emps.status === 'fulfilled') setInquiries(emps.value.data || []);
      if (aud.status === 'fulfilled') setAuditLogs(aud.value.data || []);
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
      const signed = await login(email, password);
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

  async function moderateProfile(id: number, action: 'restrict' | 'restore') {
    const reason =
      action === 'restrict'
        ? 'Restricted by administrator pending compliance review.'
        : 'Restriction lifted by administrator.';
    await apiFetch(`/api/v1/admin/profiles/${id}/moderate`, {
      method: 'POST',
      body: JSON.stringify({ action, reason }),
    });
    setFlash(`Profile #${id} ${action === 'restrict' ? 'restricted' : 'restored'}.`);
    await loadAdminData();
  }

  async function suspendUser(userId: number, action: 'suspend' | 'reinstate') {
    await apiFetch(`/api/v1/admin/users/${userId}/suspend`, {
      method: 'POST',
      body: JSON.stringify({
        action,
        reason:
          action === 'suspend'
            ? 'Suspended by Blu administrator for policy violation.'
            : 'Account reinstated by Blu administrator.',
      }),
    });
    setFlash(`User #${userId} ${action === 'suspend' ? 'suspended' : 'reinstated'}.`);
    await loadAdminData();
  }

  async function reviewQualification(id: number, decision: 'verified' | 'rejected') {
    await apiFetch(`/api/v1/admin/qualifications/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({
        decision,
        note:
          decision === 'verified'
            ? 'Certificate verified by Blu compliance.'
            : 'Insufficient certificate documentation.',
      }),
    });
    setFlash(`Qualification #${id} marked ${decision}.`);
    await loadAdminData();
  }

  async function reviewKycDoc(id: number, action: 'verify' | 'reject') {
    await apiFetch(`/api/verification/documents/${id}/${action}`, {
      method: 'POST',
      body: JSON.stringify({
        rejection_reason: action === 'reject' ? 'Document unclear or invalid.' : undefined,
      }),
    });
    setFlash(`KYC Document #${id} ${action === 'verify' ? 'verified' : 'rejected'}.`);
    await loadAdminData();
  }

  async function resolveReport(id: number, status: 'resolved' | 'dismissed') {
    await apiFetch(`/api/v1/admin/reports/${id}/resolve`, {
      method: 'POST',
      body: JSON.stringify({
        status,
        resolution_note:
          status === 'resolved'
            ? 'Reviewed and actioned by Blu moderation.'
            : 'Reviewed; no policy violation identified.',
      }),
    });
    setFlash(`Report #${id} marked ${status}.`);
    await loadAdminData();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] text-sm text-[#525866]">
        Checking administrator session...
      </div>
    );
  }

  if (!authenticated || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111318] px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1B1F28] p-8">
          <div className="flex items-center gap-2.5">
            <img src="/images/blu-logo.png" alt="Blu" className="h-9 w-9 rounded-full" />
            <div>
              <p className="font-display text-lg font-bold text-white">Blu Admin Moderation</p>
              <p className="text-[11px] text-[#9CA3AF]">8-hour privileged session protection</p>
            </div>
          </div>

          {authError && (
            <div className="mt-5 rounded-xl bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#D1D5DB]">Admin Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111318] px-4 py-2.5 text-sm text-white focus:border-[#0055FF] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#D1D5DB]">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111318] px-4 py-2.5 text-sm text-white focus:border-[#0055FF] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0055FF] py-3 text-sm font-semibold text-white hover:bg-[#0044CC] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {signingIn ? 'Verifying...' : 'Sign In to Admin Console'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-[#9CA3AF] hover:text-white">
              Return to Blu public site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Governance' },
    {
      id: 'kyc',
      label: 'Identity Verification',
      icon: ShieldCheck,
      badge: metrics?.pending_kyc_documents || undefined,
      group: 'Verification',
    },
    {
      id: 'qualifications',
      label: 'NVQ & Qualifications',
      icon: Award,
      badge: metrics?.pending_qualifications || undefined,
      group: 'Verification',
    },
    { id: 'profiles', label: 'Profile Moderation', icon: Users, group: 'Moderation' },
    {
      id: 'reports',
      label: 'Reported Content',
      icon: Flag,
      badge: metrics?.open_reports || undefined,
      group: 'Moderation',
    },
    {
      id: 'employers',
      label: 'Employer Inquiries',
      icon: Building2,
      badge: metrics?.new_employer_inquiries || undefined,
      group: 'Partnerships',
    },
    { id: 'audit', label: 'Audit History', icon: ClipboardList, group: 'Governance' },
  ];

  return (
    <DashboardShell
      brandBadge="Admin Moderation"
      title={navItems.find((n) => n.id === tab)?.label || 'Admin'}
      subtitle="Blu verification compliance, profile governance & immutable audit log"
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
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-semibold text-[#111318] hover:border-[#111318]"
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

        {tab === 'overview' && metrics && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Published Profiles', metrics.published_profiles],
              ['Published Projects', metrics.published_projects],
              ['Pending Identity KYC', metrics.pending_kyc_documents],
              ['Pending Qualifications', metrics.pending_qualifications],
              ['Open Reports', metrics.open_reports],
              ['Restricted Profiles', metrics.restricted_profiles],
              ['Employer Inquiries', metrics.new_employer_inquiries],
              ['Total Profiles', metrics.total_profiles],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                <p className="text-xs font-semibold text-[#6E6E73]">{label as string}</p>
                <p className="mt-1 font-display text-3xl font-bold text-[#111318] tabular-nums">
                  {val as number}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === 'kyc' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Identity &amp; Tiered Verification Documents ({kycDocs.length})
            </h2>
            <div className="mt-4 divide-y divide-[#F0F0F2] text-xs">
              {kycDocs.length === 0 ? (
                <p className="py-6 text-[#6E6E73]">No KYC documents in queue.</p>
              ) : (
                kycDocs.map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-[#111318]">
                        {d.user?.display_name || `User #${d.user_id}`} · {d.document_type}
                      </p>
                      <p className="text-[#525866]">
                        {d.verification_type} · Status: <strong>{d.status}</strong>
                      </p>
                    </div>
                    {d.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => reviewKycDoc(d.id, 'verify')}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewKycDoc(d.id, 'reject')}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 font-semibold text-white"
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
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#111318]">
              NVQ &amp; Trade Qualification Reviews ({qualifications.length})
            </h2>
            <div className="mt-4 divide-y divide-[#F0F0F2] text-xs">
              {qualifications.length === 0 ? (
                <p className="py-6 text-[#6E6E73]">No qualifications submitted yet.</p>
              ) : (
                qualifications.map((q) => (
                  <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-[#111318]">
                        {q.title} {q.nvq_level ? `(NVQ ${q.nvq_level})` : ''}
                      </p>
                      <p className="text-[#525866]">
                        {q.profile?.name} · {q.issuer} · Status: <strong>{q.verification_status}</strong>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => reviewQualification(q.id, 'verified')}
                        className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewQualification(q.id, 'rejected')}
                        className="rounded-full bg-rose-600 px-3 py-1.5 font-semibold text-white"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'profiles' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Professional Profile Governance ({profiles.length})
            </h2>
            <div className="mt-4 divide-y divide-[#F0F0F2] text-xs">
              {profiles.length === 0 ? (
                <p className="py-6 text-[#6E6E73]">No profiles created yet.</p>
              ) : (
                profiles.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-[#111318]">
                        {p.name} <span className="font-mono font-normal text-[#6E6E73]">/in/{p.slug}</span>
                      </p>
                      <p className="text-[#525866]">
                        {p.trade || 'Unassigned'} · {p.district || 'No district'} ·{' '}
                        {p.published ? 'Published' : 'Private'} · Moderation:{' '}
                        <strong>{p.moderation_status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {p.moderation_status !== 'restricted' ? (
                        <button
                          type="button"
                          onClick={() => moderateProfile(p.id, 'restrict')}
                          className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-semibold text-amber-800"
                        >
                          Restrict Publication
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => moderateProfile(p.id, 'restore')}
                          className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 font-semibold text-emerald-800"
                        >
                          Restore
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
                          className="rounded-full bg-[#111318] px-3 py-1 font-semibold text-white"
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
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Reported Profiles &amp; Projects ({reports.length})
            </h2>
            <div className="mt-4 divide-y divide-[#F0F0F2] text-xs">
              {reports.length === 0 ? (
                <p className="py-6 text-[#6E6E73]">No content reports submitted.</p>
              ) : (
                reports.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-bold text-[#111318]">
                        Report #{r.id} · {r.reportable_type} #{r.reportable_id} · {r.reason}
                      </p>
                      {r.details && <p className="mt-0.5 text-[#525866]">{r.details}</p>}
                      <p className="mt-0.5 text-[11px] text-[#6E6E73]">Status: {r.status}</p>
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
                          className="rounded-full border border-[#D2D2D7] px-3 py-1.5 font-semibold text-[#111318]"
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

        {tab === 'employers' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Employer &amp; Vocational Institute Inquiries ({inquiries.length})
            </h2>
            <div className="mt-4 divide-y divide-[#F0F0F2] text-xs">
              {inquiries.length === 0 ? (
                <p className="py-6 text-[#6E6E73]">No employer inquiries yet.</p>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq.id} className="py-3">
                    <p className="font-bold text-[#111318]">
                      {inq.organization_name}{' '}
                      <span className="font-normal text-[#525866]">({inq.organization_type})</span>
                    </p>
                    <p className="text-[#525866]">
                      {inq.contact_name} · {inq.email} · {inq.district} · {inq.hiring_volume}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Immutable Moderation Audit Log ({auditLogs.length})
            </h2>
            <div className="mt-4 divide-y divide-[#F0F0F2] text-xs">
              {auditLogs.length === 0 ? (
                <p className="py-6 text-[#6E6E73]">No moderation actions recorded yet.</p>
              ) : (
                auditLogs.map((a) => (
                  <div key={a.id} className="py-3">
                    <p className="font-bold text-[#111318]">
                      {a.action} → {a.target_type} #{a.target_id}
                    </p>
                    <p className="text-[#525866]">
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
