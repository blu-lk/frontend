'use client';

import { useCallback, useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import {
  Activity,
  Award,
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Check,
  CheckCheck,
  ExternalLink,
  Link2,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type {
  ActivityEventItem,
  BluNotificationItem,
  CompanySummary,
  JobApplicationItem,
  ProfessionalProfileDetail,
  RecommendationItem,
} from '@/types/pro';

interface ConnectionItem {
  id: number;
  note?: string | null;
  accepted_at?: string | null;
  peer: {
    user_id: number;
    profile_id?: number | null;
    slug?: string | null;
    name: string;
    headline?: string | null;
    district?: string | null;
  };
}

interface RecRequestRow {
  id: number;
  relationship_type: string;
  message?: string | null;
  status: string;
  requester?: { user_id: number; profile_id: number; slug?: string; name: string; headline?: string };
  target_name?: string;
}

interface SavedJobRow {
  id: number;
  slug: string;
  title: string;
  district: string;
  employment_type: string;
  company_name?: string;
  accepting_applications: boolean;
}

interface ContactReqRow {
  id: number;
  status: string;
  message: string;
  company?: { slug: string; name: string; is_verified: boolean } | null;
}

export function ProDashboardNetworkCareersTab({
  mode,
  profile,
  onProfileUpdated,
  onUnreadCountChange,
}: {
  mode: 'network' | 'recommendations' | 'careers' | 'notifications';
  profile: ProfessionalProfileDetail | null;
  onProfileUpdated: () => Promise<void>;
  onUnreadCountChange?: (count: number) => void;
}) {
  const tx = useT();
  // Network state
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [incomingConns, setIncomingConns] = useState<ConnectionItem[]>([]);
  const [outgoingConns, setOutgoingConns] = useState<ConnectionItem[]>([]);
  const [followedCompanies, setFollowedCompanies] = useState<CompanySummary[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<{ blocked_user_id: number; name: string }[]>([]);
  const [allCompanies, setAllCompanies] = useState<CompanySummary[]>([]);
  const [affCompanyChoice, setAffCompanyChoice] = useState<Record<number, string>>({});

  // Recommendations state
  const [receivedRecs, setReceivedRecs] = useState<RecommendationItem[]>([]);
  const [authoredRecs, setAuthoredRecs] = useState<RecommendationItem[]>([]);
  const [incomingRecReqs, setIncomingRecReqs] = useState<RecRequestRow[]>([]);
  const [reqTargetUserId, setReqTargetUserId] = useState('');
  const [reqRelType, setReqRelType] = useState('colleague');
  const [reqMessage, setReqMessage] = useState('');
  const [writeForReq, setWriteForReq] = useState<RecRequestRow | null>(null);
  const [writeBody, setWriteBody] = useState('');

  // Careers state
  const [applications, setApplications] = useState<JobApplicationItem[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJobRow[]>([]);
  const [contactRequests, setContactRequests] = useState<ContactReqRow[]>([]);

  // Notifications & Activity state
  const [notifications, setNotifications] = useState<BluNotificationItem[]>([]);
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});
  const [activityEvents, setActivityEvents] = useState<ActivityEventItem[]>([]);

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadModeData = useCallback(async () => {
    try {
      if (mode === 'network') {
        const [net, comps] = await Promise.all([
          apiFetch<{
            connections: ConnectionItem[];
            incoming_requests: ConnectionItem[];
            outgoing_requests: ConnectionItem[];
            followed_companies: CompanySummary[];
            blocked_users: { blocked_user_id: number; name: string }[];
          }>('/api/v1/me/network'),
          apiFetch<{ data: CompanySummary[] }>('/api/v1/companies?per_page=30', { token: null }),
        ]);
        setConnections(net.connections || []);
        setIncomingConns(net.incoming_requests || []);
        setOutgoingConns(net.outgoing_requests || []);
        setFollowedCompanies(net.followed_companies || []);
        setBlockedUsers(net.blocked_users || []);
        setAllCompanies(comps.data || []);
      } else if (mode === 'recommendations') {
        const [recs, net] = await Promise.all([
          apiFetch<{
            received: RecommendationItem[];
            authored: RecommendationItem[];
            incoming_requests: RecRequestRow[];
          }>('/api/v1/me/recommendations'),
          apiFetch<{ connections: ConnectionItem[] }>('/api/v1/me/network'),
        ]);
        setReceivedRecs(recs.received || []);
        setAuthoredRecs(recs.authored || []);
        setIncomingRecReqs(recs.incoming_requests || []);
        setConnections(net.connections || []);
      } else if (mode === 'careers') {
        const [apps, saved, contacts] = await Promise.all([
          apiFetch<{ applications: JobApplicationItem[] }>('/api/v1/me/applications'),
          apiFetch<{ saved_opportunities: SavedJobRow[] }>('/api/v1/me/saved-jobs'),
          apiFetch<{ contact_requests: ContactReqRow[] }>('/api/v1/me/contact-requests'),
        ]);
        setApplications(apps.applications || []);
        setSavedJobs(saved.saved_opportunities || []);
        setContactRequests(contacts.contact_requests || []);
      } else if (mode === 'notifications') {
        const [notifRes, prefRes, actRes] = await Promise.all([
          apiFetch<{ data: BluNotificationItem[]; unread_count: number }>('/api/v1/me/notifications'),
          apiFetch<{ preferences: Record<string, boolean> }>('/api/v1/me/notification-preferences'),
          apiFetch<{ events: ActivityEventItem[] }>('/api/v1/activity'),
        ]);
        setNotifications(notifRes.data || []);
        onUnreadCountChange?.(notifRes.unread_count || 0);
        setPrefs(prefRes.preferences || {});
        setActivityEvents(actRes.events || []);
      }
    } catch {
      // handled cleanly
    }
  }, [mode, onUnreadCountChange]);

  useEffect(() => {
    loadModeData();
  }, [loadModeData]);

  async function actConnection(id: number, action: 'accept' | 'decline' | 'cancel' | 'remove') {
    setMsg('');
    if (action === 'remove') {
      await apiFetch(`/api/v1/network/connections/${id}`, { method: 'DELETE' });
      setMsg(tx('Connection removed.'));
    } else {
      await apiFetch(`/api/v1/network/connections/${id}/${action}`, { method: 'POST' });
      setMsg(
        action === 'accept'
          ? tx('Connection request accepted.')
          : action === 'decline'
            ? tx('Connection request declined.')
            : tx('Connection request cancelled.'),
      );
    }
    await loadModeData();
  }

  async function unblock(userId: number) {
    await apiFetch(`/api/v1/network/blocks/${userId}`, { method: 'DELETE' });
    setMsg(tx('User unblocked.'));
    await loadModeData();
  }

  async function requestAffiliation(experienceId: number) {
    const compId = affCompanyChoice[experienceId];
    if (!compId) {
      setErr(tx('Select a registered Blu company to request affiliation verification.'));
      return;
    }
    setErr('');
    try {
      await apiFetch(`/api/v1/me/experiences/${experienceId}/request-affiliation`, {
        method: 'POST',
        body: JSON.stringify({ company_id: Number(compId) }),
      });
      setMsg(tx('Affiliation verification requested from employer.'));
      await onProfileUpdated();
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx('Unable to request affiliation.'));
    }
  }

  async function withdrawAffiliation(experienceId: number) {
    await apiFetch(`/api/v1/me/experiences/${experienceId}/withdraw-affiliation`, { method: 'POST' });
    setMsg(tx('Affiliation withdrawn. Your personal employment record stays intact.'));
    await onProfileUpdated();
  }

  async function sendRecRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!reqTargetUserId) return;
    setErr('');
    try {
      await apiFetch('/api/v1/network/recommendations/request', {
        method: 'POST',
        body: JSON.stringify({
          target_user_id: Number(reqTargetUserId),
          relationship_type: reqRelType,
          message: reqMessage.trim() || null,
        }),
      });
      setReqMessage('');
      setMsg(tx('Recommendation request sent.'));
      await loadModeData();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to request recommendation.'));
    }
  }

  async function fulfillRecRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!writeForReq?.requester?.profile_id) return;
    setErr('');
    try {
      await apiFetch('/api/v1/network/recommendations', {
        method: 'POST',
        body: JSON.stringify({
          recipient_profile_id: writeForReq.requester.profile_id,
          relationship_type: writeForReq.relationship_type,
          request_id: writeForReq.id,
          body: writeBody.trim(),
        }),
      });
      setWriteForReq(null);
      setWriteBody('');
      setMsg(tx('Recommendation submitted for recipient approval.'));
      await loadModeData();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to submit recommendation.'));
    }
  }

  async function respondRec(id: number, decision: 'approve' | 'reject') {
    await apiFetch(`/api/v1/network/recommendations/${id}/respond`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
    setMsg(decision === 'approve' ? tx('Recommendation published to your public profile.') : tx('Recommendation hidden.'));
    await loadModeData();
    await onProfileUpdated();
  }

  async function withdrawApp(appId: number) {
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/me/applications/${appId}/withdraw`, { method: 'POST' });
      setMsg(tx('Application withdrawn.'));
      await loadModeData();
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx('Action failed.'));
    }
  }

  async function respondContactReq(reqId: number, decision: 'accepted' | 'declined') {
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/me/contact-requests/${reqId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ decision, share_contact: decision === 'accepted' }),
      });
      setMsg(
        decision === 'accepted'
          ? tx('Accepted. The company can now see your phone number and email.')
          : tx('Employer contact request declined.'),
      );
      await loadModeData();
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx('Action failed.'));
    }
  }

  async function markNotifRead(id: string) {
    await apiFetch(`/api/v1/me/notifications/${id}/read`, { method: 'POST' });
    await loadModeData();
  }

  async function markAllRead() {
    await apiFetch('/api/v1/me/notifications/read-all', { method: 'POST' });
    setMsg(tx('All notifications marked as read.'));
    await loadModeData();
  }

  async function togglePref(key: string) {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    await apiFetch('/api/v1/me/notification-preferences', {
      method: 'PATCH',
      body: JSON.stringify({ [key]: next[key] }),
    });
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {err}
        </div>
      )}

      {/* 1. MY NETWORK & COMPANY AFFILIATIONS */}
      {mode === 'network' && (
        <>
          {/* Incoming Connection Requests */}
          {incomingConns.length > 0 && (
            <div className="rounded-2xl border border-[#0055FF]/30 bg-[#F5F9FF] p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-[#111318]">
                {tx('Pending Connection Requests ({0})', [incomingConns.length])}
              </h2>
              <div className="space-y-2.5">
                {incomingConns.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
                    <div>
                      <p className="font-display text-sm font-bold text-[#111318]">{c.peer.name}</p>
                      <p className="text-xs text-[#525866]">{c.peer.headline || tx('Skilled Professional')}</p>
                      {c.note && <p className="mt-1 text-xs italic text-[#374151]">&ldquo;{c.note}&rdquo;</p>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => actConnection(c.id, 'accept')}
                        className="inline-flex items-center gap-1 rounded-full bg-[#0055FF] px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check className="h-3.5 w-3.5" />{' '}{tx('Accept')}
                      </button>
                      <button
                        type="button"
                        onClick={() => actConnection(c.id, 'decline')}
                        className="inline-flex items-center gap-1 rounded-full border border-[#D2D2D7] px-3.5 py-1.5 text-xs font-semibold text-[#525866]"
                      >
                        <X className="h-3.5 w-3.5" />{' '}{tx('Decline')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Accepted Connections */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111318]">
                <Users className="h-4 w-4 text-[#0055FF]" />
                {tx('My Connections ({0})', [connections.length])}
              </h2>
              <Link href="/professionals" className="text-xs font-semibold text-[#0055FF] hover:underline">
                {tx('Discover Professionals →')}
              </Link>
            </div>
            {connections.length === 0 ? (
              <p className="text-xs text-[#6E6E73]">
                {tx('No connections yet. Browse the professional directory to connect with fellow electricians, supervisors, and contractors.')}
              </p>
            ) : (
              <div className="divide-y divide-[#F0F0F2]">
                {connections.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      {c.peer.slug ? (
                        <Link href={`/in/${c.peer.slug}`} className="font-display text-sm font-bold text-[#111318] hover:text-[#0055FF]">
                          {c.peer.name}
                        </Link>
                      ) : (
                        <p className="font-display text-sm font-bold text-[#111318]">{c.peer.name}</p>
                      )}
                      <p className="text-xs text-[#525866]">
                        {c.peer.headline} {c.peer.district ? `· ${tx(c.peer.district)}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => actConnection(c.id, 'remove')}
                      className="rounded-full border border-[#E5E7EB] px-3 py-1 text-xs font-semibold text-[#525866] hover:border-rose-300 hover:text-rose-600"
                    >
                      {tx('Remove')}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {outgoingConns.length > 0 && (
              <div className="border-t border-[#F0F0F2] pt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6E6E73]">
                  {tx('Sent Requests ({0})', [outgoingConns.length])}
                </p>
                <div className="mt-2 space-y-2">
                  {outgoingConns.map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-xs">
                      <span>{tx('{0} (Pending)', [c.peer.name])}</span>
                      <button
                        type="button"
                        onClick={() => actConnection(c.id, 'cancel')}
                        className="text-rose-600 hover:underline"
                      >
                        {tx('Cancel')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Company Affiliations Verification */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111318]">
                  <Link2 className="h-4 w-4 text-[#0055FF]" />
                  {tx('Company Affiliations & Verified Employment')}
                </h2>
                <p className="text-xs text-[#6E6E73]">
                  {tx('Link your work experiences to registered Blu companies to request employer confirmation. Companies cannot edit your personal profile.')}
                </p>
              </div>
              <Link href="/companies" className="text-xs font-semibold text-[#0055FF] hover:underline">
                {tx('Browse Companies →')}
              </Link>
            </div>

            {!profile || profile.experiences.length === 0 ? (
              <p className="text-xs text-[#6E6E73]">
                {tx('Add employment history under Skills & Experience first, then request company verification here.')}
              </p>
            ) : (
              <div className="space-y-3">
                {profile.experiences.map((exp) => (
                  <div key={exp.id} className="rounded-xl border border-[#E5E7EB] p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-[#111318]">
                          {exp.job_title} · {exp.company_name}
                        </p>
                        <p className="text-xs text-[#525866]">
                          {tx('Affiliation Status:')}{' '}
                          <strong className="capitalize">
                            {exp.affiliation_status === 'verified'
                              ? tx('Verified by Employer')
                              : exp.affiliation_status === 'pending'
                              ? tx('Pending Employer Confirmation')
                              : tx('Self-Declared')}
                          </strong>
                        </p>
                      </div>
                      {exp.affiliation_status === 'verified' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                          <ShieldCheck className="h-3.5 w-3.5" />{' '}{tx('Verified Affiliation')}
                        </span>
                      )}
                    </div>

                    {exp.affiliation_status === 'self_declared' || exp.affiliation_status === 'rejected' ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={affCompanyChoice[exp.id] || ''}
                          onChange={(e) =>
                            setAffCompanyChoice((p) => ({ ...p, [exp.id]: e.target.value }))
                          }
                          className="blu-input w-auto min-w-[220px] text-xs"
                        >
                          <option value="">{tx('Select registered Blu company...')}</option>
                          {allCompanies.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({tx(c.district)})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => requestAffiliation(exp.id)}
                          className="rounded-full bg-[#111318] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0055FF]"
                        >
                          {tx('Request Verification')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => withdrawAffiliation(exp.id)}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        {tx('Withdraw company link (keeps my personal employment record)')}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Followed Companies & Blocked Accounts */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#111318]">
                {tx('Followed Companies ({0})', [followedCompanies.length])}
              </h3>
              {followedCompanies.length === 0 ? (
                <p className="text-xs text-[#6E6E73]">{tx('Follow companies to get notified of new roles.')}</p>
              ) : (
                followedCompanies.map((c) => (
                  <Link key={c.id} href={`/company/${c.slug}`} className="flex items-center justify-between text-xs font-semibold text-[#111318] hover:text-[#0055FF]">
                    <span>{c.name}</span>
                    <span>{tx('{0} jobs →', [c.active_jobs_count])}</span>
                  </Link>
                ))
              )}
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#111318]">
                {tx('Blocked Accounts ({0})', [blockedUsers.length])}
              </h3>
              {blockedUsers.length === 0 ? (
                <p className="text-xs text-[#6E6E73]">{tx('No blocked accounts.')}</p>
              ) : (
                blockedUsers.map((b) => (
                  <div key={b.blocked_user_id} className="flex items-center justify-between text-xs">
                    <span>{b.name}</span>
                    <button type="button" onClick={() => unblock(b.blocked_user_id)} className="font-semibold text-[#0055FF] hover:underline">
                      {tx('Unblock')}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* 2. RECOMMENDATIONS */}
      {mode === 'recommendations' && (
        <>
          {/* Incoming Requests to Write Recommendations */}
          {incomingRecReqs.length > 0 && (
            <div className="rounded-2xl border border-[#0055FF]/30 bg-[#F5F9FF] p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-[#111318]">
                {tx('Recommendation Requests For You ({0})', [incomingRecReqs.length])}
              </h2>
              {incomingRecReqs.map((rq) => (
                <div key={rq.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
                  <div>
                    <p className="font-display text-sm font-bold text-[#111318]">
                      {rq.requester?.name} ({tx(rq.relationship_type.replace('_', ' '))})
                    </p>
                    {rq.message && <p className="text-xs text-[#525866]">{rq.message}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => setWriteForReq(rq)}
                    className="rounded-full bg-[#0055FF] px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    {tx('Write Recommendation')}
                  </button>
                </div>
              ))}
            </div>
          )}

          {writeForReq && (
            <form onSubmit={fulfillRecRequest} className="rounded-2xl border border-[#111318] bg-white p-6 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#111318]">
                {tx('Write Recommendation for {0}', [writeForReq.requester?.name])}
              </h3>
              <textarea
                required
                minLength={20}
                rows={4}
                value={writeBody}
                onChange={(e) => setWriteBody(e.target.value)}
                placeholder={tx('Share specific workmanship, reliability, and technical strengths...')}
                className="blu-input text-xs"
              />
              <div className="flex gap-2">
                <button type="submit" className="rounded-full bg-[#0055FF] px-4 py-2 text-xs font-semibold text-white">
                  {tx('Submit Recommendation')}
                </button>
                <button type="button" onClick={() => setWriteForReq(null)} className="rounded-full border border-[#D2D2D7] px-4 py-2 text-xs font-semibold">
                  {tx('Cancel')}
                </button>
              </div>
            </form>
          )}

          {/* Received Recommendations (Approve/Hide) */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111318]">
              <Award className="h-4 w-4 text-[#0055FF]" />
              {tx('Recommendations Received ({0})', [receivedRecs.length])}
            </h2>
            {receivedRecs.length === 0 ? (
              <p className="text-xs text-[#6E6E73]">
                {tx('No recommendations received yet. Ask a connected supervisor, employer, or colleague below.')}
              </p>
            ) : (
              <div className="space-y-3">
                {receivedRecs.map((rec) => (
                  <div key={rec.id} className="rounded-xl border border-[#E5E7EB] p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-[#111318]">
                          {rec.author.name} ·{' '}
                          <span className="font-normal capitalize text-[#525866]">
                            {tx(rec.relationship_type.replace('_', ' '))}
                          </span>
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            rec.evidence_level === 'self_declared'
                              ? 'bg-[#F5F5F7] text-[#6E6E73]'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {tx(rec.evidence_label)}
                        </span>
                      </div>
                      <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 text-[11px] font-bold uppercase">
                        {tx(rec.status?.replace('_', ' '))}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#252830]">&ldquo;{rec.body}&rdquo;</p>
                    <div className="flex gap-2 pt-1">
                      {rec.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => respondRec(rec.id, 'approve')}
                          className="rounded-full bg-[#0055FF] px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          {tx('Approve & Show on Profile')}
                        </button>
                      )}
                      {rec.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => respondRec(rec.id, 'reject')}
                          className="rounded-full border border-[#D2D2D7] px-3.5 py-1.5 text-xs font-semibold text-[#525866]"
                        >
                          {tx('Hide')}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Request a Recommendation from a Connection */}
          <form onSubmit={sendRecRequest} className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#111318]">
              {tx('Request a Professional Recommendation')}
            </h2>
            {connections.length === 0 ? (
              <p className="text-xs text-[#6E6E73]">{tx('Connect with a colleague, supervisor, or employer first to send a request.')}</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  required
                  value={reqTargetUserId}
                  onChange={(e) => setReqTargetUserId(e.target.value)}
                  className="blu-input text-xs"
                >
                  <option value="">{tx('Choose a connection...')}</option>
                  {connections.map((c) => (
                    <option key={c.peer.user_id} value={c.peer.user_id}>
                      {c.peer.name}
                    </option>
                  ))}
                </select>
                <select value={reqRelType} onChange={(e) => setReqRelType(e.target.value)} className="blu-input text-xs">
                  <option value="colleague">{tx('Colleague')}</option>
                  <option value="supervisor">{tx('Supervisor')}</option>
                  <option value="current_employer">{tx('Current Employer')}</option>
                  <option value="former_employer">{tx('Former Employer')}</option>
                  <option value="training_instructor">{tx('Training Instructor')}</option>
                </select>
                <input
                  value={reqMessage}
                  onChange={(e) => setReqMessage(e.target.value)}
                  placeholder={tx('Optional short reminder about the project we worked on...')}
                  className="blu-input text-xs sm:col-span-2"
                />
                <button type="submit" className="w-fit rounded-full bg-[#111318] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0055FF]">
                  {tx('Send Request')}
                </button>
              </div>
            )}
          </form>

          {authoredRecs.length > 0 && (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-2">
              <h3 className="font-display text-sm font-bold text-[#111318]">
                {tx('Recommendations You Wrote ({0})', [authoredRecs.length])}
              </h3>
              {authoredRecs.map((rec) => (
                <div key={rec.id} className="flex items-center justify-between py-2 text-xs">
                  <span>
                    {tx('For {0}', [rec.recipient_name])} ({tx(rec.status?.replace('_', ' '))})
                  </span>
                  <span className="text-[#6E6E73]">{tx(rec.evidence_label)}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* 3. MY OPPORTUNITIES, APPLICATIONS & OUTREACH */}
      {mode === 'careers' && (
        <>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111318]">
                <Briefcase className="h-4 w-4 text-[#0055FF]" />
                {tx('My Job Applications ({0})', [applications.length])}
              </h2>
              <Link href="/jobs" className="text-xs font-semibold text-[#0055FF] hover:underline">
                {tx('Browse Open Roles →')}
              </Link>
            </div>
            {applications.length === 0 ? (
              <p className="text-xs text-[#6E6E73]">
                {tx("You haven't applied to any opportunities yet. Apply in one tap from Blu Careers.")}
              </p>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => (
                  <div key={app.id} className="rounded-xl border border-[#E5E7EB] p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <Link href={`/jobs/${app.opportunity?.slug || ''}`} className="font-display text-sm font-bold text-[#111318] hover:text-[#0055FF]">
                          {app.opportunity?.title || tx('Opportunity')}
                        </Link>
                        <p className="text-xs text-[#525866]">
                          {app.opportunity?.company_name} · {tx(app.opportunity?.district)}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#0055FF]/10 px-3 py-1 text-xs font-bold uppercase text-[#0055FF]">
                        {tx(app.status.replace('_', ' '))}
                      </span>
                    </div>
                    {app.timeline && app.timeline.length > 0 && (
                      <div className="text-[11px] text-[#6E6E73]">
                        {tx('Latest update: {0}', [app.timeline[app.timeline.length - 1].note || tx(app.status.replace('_', ' '))])}
                      </div>
                    )}
                    {app.status === 'withdrawn' && app.opportunity?.status === 'published' && (
                      <Link href={`/jobs/${app.opportunity.slug}`} className="text-xs font-semibold text-[#0055FF] hover:underline">
                        {tx('Apply again')}
                      </Link>
                    )}
                    {!['withdrawn', 'hired', 'rejected'].includes(app.status) && (
                      <button
                        type="button"
                        onClick={() => withdrawApp(app.id)}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        {tx('Withdraw Application')}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3">
              <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#111318]">
                <Bookmark className="h-4 w-4 text-[#0055FF]" />
                {tx('Saved Opportunities ({0})', [savedJobs.length])}
              </h3>
              {savedJobs.length === 0 ? (
                <p className="text-xs text-[#6E6E73]">{tx('No saved opportunities yet.')}</p>
              ) : (
                savedJobs.map((j) => (
                  <Link key={j.id} href={`/jobs/${j.slug}`} className="flex items-center justify-between rounded-xl bg-[#F7F6F2] p-3 text-xs hover:bg-[#EFECE4]">
                    <div>
                      <p className="font-bold text-[#111318]">{j.title}</p>
                      <p className="text-[#525866]">{j.company_name} · {tx(j.district)}</p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-[#0055FF]" />
                  </Link>
                ))
              )}
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3">
              <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#111318]">
                <Building2 className="h-4 w-4 text-[#0055FF]" />
                {tx('Employer Contact Requests ({0})', [contactRequests.length])}
              </h3>
              {contactRequests.length === 0 ? (
                <p className="text-xs text-[#6E6E73]">{tx('No direct employer contact requests yet.')}</p>
              ) : (
                contactRequests.map((cr) => (
                  <div key={cr.id} className="rounded-xl border border-[#E5E7EB] p-3 text-xs space-y-2">
                    <p className="font-bold text-[#111318]">{cr.company?.name}</p>
                    <p className="text-[#525866]">{cr.message}</p>
                    {cr.status === 'pending' ? (
                      <>
                        <p className="text-[#6E6E73]">
                          {tx('If you accept, this company will see your phone number and email.')}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => respondContactReq(cr.id, 'accepted')} className="rounded-full bg-[#0055FF] px-3 py-1 font-semibold text-white">
                            {tx('Accept and share my contact')}
                          </button>
                          <button type="button" onClick={() => respondContactReq(cr.id, 'declined')} className="rounded-full border border-[#D2D2D7] px-3 py-1 font-semibold">
                            {tx('Decline')}
                          </button>
                        </div>
                      </>
                    ) : (
                      <span className="font-semibold capitalize text-[#6E6E73]">{tx(cr.status)}</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* 4. NOTIFICATIONS & STRUCTURED PROFESSIONAL ACTIVITY */}
      {mode === 'notifications' && (
        <>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111318]">
                <Bell className="h-4 w-4 text-[#0055FF]" />
                {tx('Notification Center')}
              </h2>
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded-full border border-[#D2D2D7] px-3.5 py-1.5 text-xs font-semibold text-[#111318] hover:border-[#111318]"
              >
                <CheckCheck className="h-3.5 w-3.5" />{' '}{tx('Mark all read')}
              </button>
            </div>

            {notifications.length === 0 ? (
              <p className="text-xs text-[#6E6E73]">{tx('No notifications yet.')}</p>
            ) : (
              <div className="divide-y divide-[#F0F0F2]">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex flex-wrap items-start justify-between gap-3 py-3.5 ${
                      n.is_read ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {!n.is_read && <span className="h-2 w-2 rounded-full bg-[#0055FF]" />}
                        <p className="font-display text-sm font-bold text-[#111318]">{n.title}</p>
                      </div>
                      <p className="mt-0.5 text-xs text-[#525866]">{n.body}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {n.action_url && (
                        // A full page load, so a link to another tab of this same page works too.
                        <a
                          href={n.action_url}
                          onClick={() => {
                            if (!n.is_read) void apiFetch(`/api/v1/me/notifications/${n.id}/read`, { method: 'POST', keepalive: true }).catch(() => {});
                          }}
                          className="text-xs font-semibold text-[#0055FF] hover:underline"
                        >
                          {tx('Open')}
                        </a>
                      )}
                      {!n.is_read && (
                        <button
                          type="button"
                          onClick={() => markNotifRead(n.id)}
                          className="rounded-full border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-semibold text-[#525866]"
                        >
                          {tx('Read')}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Notification Preferences */}
            <div className="border-t border-[#E5E7EB] pt-4">
              <p className="text-xs font-bold text-[#111318]">{tx('Notification Preferences')}</p>
              <div className="mt-2.5 grid gap-2 text-xs sm:grid-cols-3">
                {[
                  ['notify_connections', 'Connections'],
                  ['notify_recommendations', 'Recommendations'],
                  ['notify_affiliations', 'Company Affiliations'],
                  ['notify_applications', 'Job Applications'],
                  ['notify_opportunities', 'New Opportunities'],
                  ['notify_verification', 'Verification Status'],
                  ['notify_posts', 'Likes and Comments'],
                ].map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2 text-[#374151]">
                    <input
                      type="checkbox"
                      checked={Boolean(prefs[key] ?? true)}
                      onChange={() => togglePref(key)}
                      className="h-3.5 w-3.5 rounded accent-[#0055FF]"
                    />
                    {tx(label)}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Structured Professional Activity Stream (Zero Generic Social Spam) */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111318]">
                <Activity className="h-4 w-4 text-[#0055FF]" />
                {tx('Professional Network Activity')}
              </h2>
              <p className="text-xs text-[#6E6E73]">
                {tx('Structured updates: newly published portfolios, verified affiliations, career milestones, and active opportunities across Sri Lanka.')}
              </p>
            </div>

            {profile?.published && (
              <Link
                href="/dashboard?tab=posts"
                className="inline-flex rounded-full bg-[#111318] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0055FF]"
              >
                {tx('Share your work')}
              </Link>
            )}

            <div className="divide-y divide-[#F0F0F2]">
              {activityEvents.map((ev) => (
                <div key={ev.id} className="flex items-start justify-between gap-3 py-3 text-xs">
                  <div>
                    <span className="rounded-full bg-[#F7F6F2] px-2 py-0.5 text-[10px] font-bold uppercase text-[#525866]">
                      {tx(ev.event_type.replace('_', ' '))}
                    </span>
                    <p className="mt-1 font-display text-sm font-bold text-[#111318]">{ev.title}</p>
                    {ev.summary && <p className="text-[#525866]">{ev.summary}</p>}
                  </div>
                  {ev.action_url && (
                    <Link href={ev.action_url} className="shrink-0 font-semibold text-[#0055FF] hover:underline">
                      {tx('View →')}
                    </Link>
                  )}
                </div>
              ))}
              {activityEvents.length === 0 && (
                <p className="py-4 text-xs text-[#6E6E73]">{tx('No recent network milestones yet.')}</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
