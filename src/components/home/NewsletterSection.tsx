'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'ok' | 'err'>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState('saving');
    setMessage('');
    try {
      const res = await apiFetch<{ message?: string }>('/api/web/subscribe', {
        method: 'POST',
        token: null,
        body: JSON.stringify({ email: email.trim() }),
      });
      setState('ok');
      setMessage(res.message || 'Subscribed to The Blu Dispatch.');
      setEmail('');
    } catch {
      setState('err');
      setMessage('Please enter a valid email address.');
    }
  }

  return (
    <section className="bg-blu-iceSubtle py-20 sm:py-24">
      <div className="blu-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.035em] text-blu-ink sm:text-5xl">
            Stay in the know.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-blu-inkMuted sm:text-lg">
            Seasonal Sri Lankan home maintenance notes, transparent LKR repair guides, and new Blu
            Digital Tools releases delivered weekly.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-full border border-blu-borderStrong bg-white px-5 py-3.5 text-sm text-blu-ink placeholder:text-blu-inkMuted focus:border-blu-electric focus:outline-none"
            />
            <button
              type="submit"
              disabled={state === 'saving'}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-blu-electric px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blu-electricHover disabled:opacity-50"
            >
              {state === 'saving' ? 'Joining...' : 'Subscribe'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {message && (
            <p
              className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold ${
                state === 'ok' ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {state === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
