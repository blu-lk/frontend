'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await apiFetch('/api/forgot-password', {
        method: 'POST',
        token: null,
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset link.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="blu-container max-w-md py-16">
      <div className="blu-card p-8">
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-muted hover:text-blu-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
        <h1 className="mt-4 text-2xl font-extrabold text-blu-ink">Reset your password</h1>
        <p className="mt-1 text-sm text-blu-readable">
          Enter your email and we&apos;ll send instructions to recover your Blu account.
        </p>

        {sent ? (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            If an account exists for {email}, recovery instructions have been sent.
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-blu-graphite">
                <Mail className="h-3.5 w-3.5 text-blu-muted" /> Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="blu-input mt-1.5"
              />
            </div>
            <button type="submit" disabled={submitting} className="blu-btn-primary w-full">
              {submitting ? 'Sending...' : 'Send Recovery Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
