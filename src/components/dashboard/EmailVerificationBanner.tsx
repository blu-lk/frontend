'use client';

import { useState } from 'react';
import { MailCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { isAdminUser, useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';

/** Shown to signed-in members until they confirm their email address. Administrators are never asked. */
export function EmailVerificationBanner() {
  const tx = useT();
  const { user, refreshUser } = useAuth();
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  if (!user || user.is_email_verified !== false || isAdminUser(user)) return null;

  async function resend() {
    setState('sending');
    setError('');
    try {
      const res = await apiFetch<{ already_verified: boolean }>('/api/v1/auth/email/resend', { method: 'POST' });
      if (res.already_verified) await refreshUser();
      setState('sent');
    } catch (e) {
      setError(e instanceof Error ? e.message : tx('Something went wrong. Please try again.'));
      setState('idle');
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blu-electric/25 bg-blu-ice p-4 text-sm text-blu-ink">
      <div className="flex min-w-0 items-start gap-2.5">
        <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-blu-electric" aria-hidden="true" />
        <div>
          <p className="font-semibold">{tx('Confirm your email address')}</p>
          <p role="status" className="break-words text-xs text-blu-inkSecondary">
            {state === 'sent'
              ? tx('We sent a new link to {0}. Check your spam folder too.', [user.email])
              : tx('Open the link we sent to {0}.', [user.email])}
          </p>
          {error && <p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
        </div>
      </div>
      <button
        type="button"
        disabled={state !== 'idle'}
        onClick={resend}
        className="rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
      >
        {state === 'sending' ? tx('Sending...') : state === 'sent' ? tx('Link sent') : tx('Send a new link')}
      </button>
    </div>
  );
}
