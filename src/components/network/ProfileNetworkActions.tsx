'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '@/lib/i18n';
import { Award, Ban, Bell, Check, Clock, UserCheck, UserPlus, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';

interface RelStatus {
  is_self: boolean;
  target_user_id?: number;
  target_profile_id?: number;
  is_following: boolean;
  is_blocked: boolean;
  connection: {
    id: number;
    status: 'pending' | 'accepted' | 'declined' | 'cancelled';
    direction: 'incoming' | 'outgoing';
  } | null;
}

export function ProfileNetworkActions({
  slug,
  profileId,
  profileName,
}: {
  slug: string;
  profileId: number;
  profileName: string;
}) {
  const tx = useT();
  const { authenticated } = useAuth();
  const [rel, setRel] = useState<RelStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const [recOpen, setRecOpen] = useState(false);
  const [relType, setRelType] = useState('colleague');
  const [relContext, setRelContext] = useState('');
  const [recBody, setRecBody] = useState('');
  const [recErr, setRecErr] = useState('');

  useEffect(() => {
    if (!authenticated) return;
    apiFetch<RelStatus>(`/api/v1/network/status/${encodeURIComponent(slug)}`)
      .then((res) => setRel(res))
      .catch(() => setRel(null));
  }, [authenticated, slug]);

  useEffect(() => {
    if (!recOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRecOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recOpen]);

  if (!authenticated || !rel || rel.is_self) {
    return null;
  }

  async function refreshStatus() {
    const res = await apiFetch<RelStatus>(`/api/v1/network/status/${encodeURIComponent(slug)}`);
    setRel(res);
  }

  async function sendConnect() {
    setBusy(true);
    setNotice('');
    try {
      await apiFetch('/api/v1/network/connections', {
        method: 'POST',
        body: JSON.stringify({ target_profile_id: profileId }),
      });
      setNotice(tx('Connection request sent.'));
      await refreshStatus();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : tx('Unable to send connection request.'));
    } finally {
      setBusy(false);
    }
  }

  async function acceptConnect() {
    if (!rel?.connection) return;
    setBusy(true);
    try {
      await apiFetch(`/api/v1/network/connections/${rel.connection.id}/accept`, { method: 'POST' });
      setNotice(tx('Connection accepted.'));
      await refreshStatus();
    } finally {
      setBusy(false);
    }
  }

  async function removeConnect() {
    if (!rel?.connection) return;
    setBusy(true);
    try {
      await apiFetch(`/api/v1/network/connections/${rel.connection.id}`, { method: 'DELETE' });
      setNotice(tx('Connection removed.'));
      await refreshStatus();
    } finally {
      setBusy(false);
    }
  }

  async function toggleFollow() {
    setBusy(true);
    try {
      await apiFetch('/api/v1/network/follows', {
        method: rel?.is_following ? 'DELETE' : 'POST',
        body: JSON.stringify({ followable_type: 'profile', followable_id: profileId }),
      });
      await refreshStatus();
    } finally {
      setBusy(false);
    }
  }

  async function blockPeer() {
    if (!rel?.target_user_id) return;
    setBusy(true);
    try {
      await apiFetch('/api/v1/network/blocks', {
        method: 'POST',
        body: JSON.stringify({ blocked_user_id: rel.target_user_id }),
      });
      setNotice(tx('Account blocked.'));
      await refreshStatus();
    } finally {
      setBusy(false);
    }
  }

  async function submitRec(e: React.FormEvent) {
    e.preventDefault();
    setRecErr('');
    setBusy(true);
    try {
      await apiFetch('/api/v1/network/recommendations', {
        method: 'POST',
        body: JSON.stringify({
          recipient_profile_id: profileId,
          relationship_type: relType,
          relationship_context: relContext.trim() || null,
          body: recBody.trim(),
        }),
      });
      setRecOpen(false);
      setRecBody('');
      setRelContext('');
      setNotice(tx("Recommendation submitted for {0}'s approval.", [profileName]));
    } catch (e2) {
      setRecErr(e2 instanceof Error ? e2.message : tx('Unable to submit recommendation.'));
    } finally {
      setBusy(false);
    }
  }

  if (rel.is_blocked) {
    return (
      <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
        {tx('Interaction restricted due to block settings.')}
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {rel.connection?.status === 'accepted' ? (
          <button
            type="button"
            disabled={busy}
            onClick={removeConnect}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition-[border-color,background-color,color,transform] duration-150 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('Connected')}
          </button>
        ) : rel.connection?.status === 'pending' && rel.connection.direction === 'incoming' ? (
          <button
            type="button"
            disabled={busy}
            onClick={acceptConnect}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-blu-electric px-3.5 py-1.5 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('Accept Connection')}
          </button>
        ) : rel.connection?.status === 'pending' ? (
          <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-blu-border bg-blu-warm px-3.5 py-1.5 text-xs font-semibold text-blu-inkSecondary">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('Request Pending')}
          </span>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={sendConnect}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-blu-electric px-3.5 py-1.5 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('Connect')}
          </button>
        )}

        <button
          type="button"
          disabled={busy}
          aria-pressed={rel.is_following}
          onClick={toggleFollow}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
            rel.is_following
              ? 'border-blu-ink bg-blu-charcoal text-white'
              : 'border-blu-borderStrong bg-white text-blu-ink hover:border-blu-ink'
          }`}
        >
          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
          {rel.is_following ? tx('Following') : tx('Follow')}
        </button>

        <button
          type="button"
          onClick={() => setRecOpen(true)}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 text-xs font-semibold text-blu-ink transition-[border-color,color,transform] duration-150 hover:border-blu-electric hover:text-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
        >
          <Award className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('Recommend')}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={blockPeer}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-blu-inkMuted transition-colors duration-150 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
        >
          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('Block')}
        </button>
      </div>

      {notice && (
        <p role="status" aria-live="polite" className="text-xs font-semibold text-blu-electric">
          {notice}
        </p>
      )}

      {recOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="blu-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-blu-charcoal/60 p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setRecOpen(false);
            }}
          >
            <form
              onSubmit={submitRec}
              role="dialog"
              aria-modal="true"
              aria-labelledby="recommend-pro-title"
              className="blu-modal-surface w-full max-w-lg space-y-4 rounded-3xl bg-white p-6 shadow-blu-elevated"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 id="recommend-pro-title" className="font-display text-lg font-bold text-blu-ink">
                    {tx('Recommend {0}', [profileName])}
                  </h3>
                  <p className="mt-1 text-xs text-blu-inkSecondary">
                    {tx('Recommendations appear only after {0} approves them. Verified Employer Affiliation labels apply automatically only when confirmed work history exists.', [profileName])}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={tx('Close dialog')}
                  onClick={() => setRecOpen(false)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-blu-inkMuted transition-[background-color,transform] duration-150 hover:bg-blu-iceSubtle active:scale-[0.95] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {recErr && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {recErr}
                </div>
              )}

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Working Relationship *')}</span>
                <select name="relationship_type" value={relType} onChange={(e) => setRelType(e.target.value)} className="blu-input mt-1 text-xs">
                  <option value="current_employer">{tx('Current Employer')}</option>
                  <option value="former_employer">{tx('Former Employer')}</option>
                  <option value="supervisor">{tx('Site Supervisor / Engineer')}</option>
                  <option value="colleague">{tx('Trade Colleague')}</option>
                  <option value="client">{tx('Project Client')}</option>
                  <option value="training_instructor">{tx('Vocational Training Instructor')}</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Project or Workplace Context (Optional)')}</span>
                <input
                  type="text"
                  name="relationship_context"
                  value={relContext}
                  onChange={(e) => setRelContext(e.target.value)}
                  placeholder={tx('e.g. Colombo 03 Commercial Tower MEP Upgrade')}
                  className="blu-input mt-1 text-xs"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Recommendation *')}</span>
                <textarea
                  name="body"
                  required
                  minLength={20}
                  rows={4}
                  value={recBody}
                  onChange={(e) => setRecBody(e.target.value)}
                  placeholder={tx('Describe technical workmanship, safety standards, punctuality, and reliability…')}
                  className="blu-input mt-1 text-xs"
                />
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRecOpen(false)}
                  className="min-h-[40px] rounded-full border border-blu-borderStrong px-4 py-2 text-xs font-semibold text-blu-ink transition-[border-color,transform] duration-150 hover:border-blu-ink active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
                >
                  {tx('Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[40px] rounded-full bg-blu-electric px-5 py-2 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {busy ? tx('Submitting…') : tx('Submit Recommendation')}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
