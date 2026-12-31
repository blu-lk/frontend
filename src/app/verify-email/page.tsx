'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, XCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';

export default function VerifyEmailPage() {
  const tx = useT();
  const { user, refreshUser } = useAuth();
  const [state, setState] = useState<'checking' | 'done' | 'failed'>('checking');
  const [message, setMessage] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.search).get('token');
    // Keep the one-time token out of browser history and referrer headers.
    window.history.replaceState(null, '', '/verify-email');
    if (!token) {
      setState('failed');
      return;
    }
    apiFetch('/api/v1/auth/email/verify', { method: 'POST', body: JSON.stringify({ token }) })
      .then(async () => {
        setState('done');
        await refreshUser();
      })
      .catch((e) => {
        setMessage(e instanceof Error ? e.message : '');
        setState('failed');
      });
  }, [refreshUser]);

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div role="status" className="w-full max-w-md text-center">
        {state === 'checking' && <p className="text-base text-blu-inkSecondary">{tx('Confirming your email address...')}</p>}
        {state === 'done' && (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
            <h1 className="mt-4 font-display text-2xl font-bold text-blu-ink">{tx('Your email address is confirmed')}</h1>
          </>
        )}
        {state === 'failed' && (
          <>
            <XCircle className="mx-auto h-12 w-12 text-rose-600" aria-hidden="true" />
            <h1 className="mt-4 font-display text-2xl font-bold text-blu-ink">{tx('We could not confirm your email address')}</h1>
            <p className="mt-2 text-sm text-blu-inkSecondary">
              {message || tx('This link is not valid.')} {tx('Sign in to your dashboard to get a new link.')}
            </p>
          </>
        )}
        {state !== 'checking' && (
          <Link
            href={user ? '/dashboard' : '/sign-in'}
            className="mt-6 inline-flex rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white hover:bg-blu-electricHover"
          >
            {user ? tx('Go to dashboard') : tx('Sign in')}
          </Link>
        )}
      </div>
    </div>
  );
}
