'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useT } from '@/lib/i18n';

export interface TeamMemberRow {
  id: number;
  user_id: number;
  role: string;
  user?: { name: string; email: string } | null;
}

export interface TeamInvitationRow {
  id: number;
  email: string;
  role: string;
  expires_at?: string | null;
}

type InviteRole = 'admin' | 'recruiter' | 'member';

export function EmployerTeamPanel({
  companyId,
  currentUserId,
  members,
  invitations,
  canManage,
  isOwner,
  onChanged,
  onLeft,
}: {
  companyId: number;
  currentUserId: number;
  members: TeamMemberRow[];
  invitations: TeamInvitationRow[];
  canManage: boolean;
  isOwner: boolean;
  onChanged: () => Promise<void>;
  onLeft: () => Promise<void>;
}) {
  const tx = useT();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<InviteRole>('recruiter');
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const ownerCount = members.filter((m) => m.role === 'owner').length;

  async function run(action: () => Promise<string>, after: () => Promise<void> = onChanged) {
    setBusy(true);
    setMsg('');
    setErr('');
    setInviteLink('');
    setCopied(false);
    try {
      const done = await action();
      await after();
      setMsg(done);
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx('Action failed.'));
    } finally {
      setBusy(false);
    }
  }

  function invite(e: React.FormEvent) {
    e.preventDefault();
    const address = email.trim();
    void run(async () => {
      const res = await apiFetch<{ email_sent: boolean; invitation: { invite_url: string } }>(
        `/api/v1/companies/${companyId}/invitations`,
        { method: 'POST', body: JSON.stringify({ email: address, role }) }
      );
      setEmail('');
      setInviteLink(res.invitation.invite_url);
      return res.email_sent
        ? tx('Invitation emailed to {0}. You can also share this link with them:', [address])
        : tx('The invitation was created, but the email could not be sent. Share this link with {0}:', [address]);
    });
  }

  function changeRole(member: TeamMemberRow, nextRole: string) {
    if (
      nextRole === 'owner' &&
      !window.confirm(tx('Make {0} an owner? They will have full control of this company, including closing it.', [member.user?.name || '']))
    ) {
      return;
    }
    void run(async () => {
      await apiFetch(`/api/v1/companies/${companyId}/memberships/${member.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      return tx('Role updated.');
    });
  }

  function remove(member: TeamMemberRow) {
    if (!window.confirm(tx('Remove {0} from this company?', [member.user?.name || '']))) return;
    void run(async () => {
      await apiFetch(`/api/v1/companies/${companyId}/memberships/${member.id}`, { method: 'DELETE' });
      return tx('Team member removed.');
    });
  }

  function leave(member: TeamMemberRow) {
    if (!window.confirm(tx('Leave this company? You will lose access to its jobs and applicants.'))) return;
    void run(async () => {
      await apiFetch(`/api/v1/companies/${companyId}/memberships/${member.id}`, { method: 'DELETE' });
      return '';
    }, onLeft);
  }

  return (
    <div className="space-y-4 rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">
        {tx('Organization Team ({0})', [members.length])}
      </h2>

      {(msg || err) && (
        <div
          role={err ? 'alert' : 'status'}
          className={`space-y-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            err ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <p>{err || msg}</p>
          {!err && inviteLink && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                readOnly
                value={inviteLink}
                aria-label={tx('Invitation link')}
                onFocus={(e) => e.target.select()}
                className="blu-input min-w-0 flex-1 bg-white text-xs"
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(inviteLink).then(() => setCopied(true), () => {})}
                className="rounded-full bg-blu-charcoal px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                {copied ? tx('Copied') : tx('Copy link')}
              </button>
            </div>
          )}
        </div>
      )}

      {canManage && (
        <form onSubmit={invite} className="grid gap-3 rounded-xl bg-blu-warm p-4 sm:grid-cols-12">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={tx('Colleague email address')}
            aria-label={tx('Colleague email address')}
            className="blu-input text-xs sm:col-span-6"
          />
          <select
            aria-label={tx('Team member role')}
            value={role}
            onChange={(e) => setRole(e.target.value as InviteRole)}
            className="blu-input text-xs sm:col-span-3"
          >
            <option value="recruiter">{tx('Recruiter')}</option>
            <option value="admin">{tx('Administrator')}</option>
            <option value="member">{tx('Member')}</option>
          </select>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric disabled:opacity-60 sm:col-span-3"
          >
            {tx('Invite Member')}
          </button>
        </form>
      )}

      <div className="divide-y divide-blu-iceSubtle">
        {members.map((m) => {
          const isSelf = m.user_id === currentUserId;
          const soleOwner = m.role === 'owner' && ownerCount === 1;
          const editable = canManage && !soleOwner && (isOwner || m.role !== 'owner');
          return (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
              <div className="min-w-0">
                <p className="font-bold text-blu-ink">
                  {m.user?.name || tx('User #{0}', [m.user_id])} {isSelf && tx('(you)')}
                </p>
                <p className="break-all text-blu-inkMuted">{m.user?.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {editable ? (
                  <select
                    aria-label={tx('Team member role')}
                    value={m.role}
                    disabled={busy}
                    onChange={(e) => changeRole(m, e.target.value)}
                    className="blu-input w-auto text-xs"
                  >
                    {isOwner && <option value="owner">{tx('Owner')}</option>}
                    <option value="admin">{tx('Administrator')}</option>
                    <option value="recruiter">{tx('Recruiter')}</option>
                    <option value="member">{tx('Member')}</option>
                  </select>
                ) : (
                  <span className="rounded-full bg-blu-warm px-3 py-1 font-bold uppercase text-blu-ink">
                    {tx(m.role)}
                  </span>
                )}
                {isSelf && !soleOwner && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => leave(m)}
                    className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700"
                  >
                    {tx('Leave company')}
                  </button>
                )}
                {!isSelf && editable && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => remove(m)}
                    className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700"
                  >
                    {tx('Remove')}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {isOwner && ownerCount === 1 && (
        <p className="text-xs text-blu-inkMuted">
          {tx('You are the only owner. To leave, first make another member an owner. To close the company, go to Settings.')}
        </p>
      )}

      {canManage && invitations.length > 0 && (
        <div className="border-t border-blu-border pt-4">
          <h3 className="text-xs font-bold text-blu-ink">{tx('Invitations waiting for an answer')}</h3>
          <div className="divide-y divide-blu-iceSubtle">
            {invitations.map((inv) => (
              <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                <span className="break-all">
                  {inv.email} · {tx(inv.role)}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await apiFetch(`/api/v1/companies/${companyId}/invitations/${inv.id}`, { method: 'DELETE' });
                      return tx('Invitation cancelled.');
                    })
                  }
                  className="rounded-full border border-blu-borderStrong px-3 py-1 font-semibold text-blu-ink"
                >
                  {tx('Cancel invitation')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
