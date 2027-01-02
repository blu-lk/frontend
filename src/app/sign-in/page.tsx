'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';
import { useLocale, useT } from '@/lib/i18n';
import { safeNextPath, withNext } from '@/lib/safe-next';

function SignInInner() {
  const tx = useT();
  const router = useRouter();
  const params = useSearchParams();
  const { user, authenticated, loading, login } = useAuth();
  const { dict } = useLocale();
  const nextPath = safeNextPath(params.get('next'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && authenticated && user && !submitting) {
      if (nextPath) {
        router.replace(nextPath);
      } else {
        router.replace(getDashboardHomeForUser(user));
      }
    }
  }, [loading, authenticated, user, submitting, nextPath, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const signedInUser = await login(email, password, rememberMe);
      if (nextPath) {
        router.push(nextPath);
      } else if (signedInUser.legacy_opt_in_required && !signedInUser.is_privileged) {
        router.push('/onboarding');
      } else {
        router.push(getDashboardHomeForUser(signedInUser));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Unable to sign in.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid flex-1 bg-white lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-[440px]">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blu-electric">
            {tx('Blu Professional Network')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-blu-ink sm:text-4xl">
            {dict.auth?.signInTitle || 'Sign in to your account'}
          </h1>
          <p className="mt-2 text-sm text-blu-inkSecondary">
            {dict.auth?.signInSubtitle ||
              'Manage your Blu Professional Profile, portfolio projects, Blu Card, PDF CV, and Employer workspace.'}
          </p>

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Email address')}</span>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" aria-hidden="true" />
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="blu-input pl-10"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Password')}</span>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" aria-hidden="true" />
                <input
                  type={showPw ? 'text' : 'password'}
                  name="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tx('Enter your password')}
                  className="blu-input pl-10 pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? tx('Hide password') : tx('Show password')}
                  aria-pressed={showPw}
                  className="absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-blu-inkSecondary transition-colors duration-150 hover:bg-blu-iceSubtle hover:text-blu-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
                >
                  {showPw ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{showPw ? tx('Hide') : tx('Show')}</span>
                </button>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-medium text-blu-inkSecondary">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-blu-borderStrong accent-blu-electric"
              />
              <span>{tx('Keep me signed in for 7 days')}</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-blu-charcoal px-6 py-3.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {submitting ? tx('Signing in…') : tx('Sign In')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-blu-inkSecondary">
            {tx('New to Blu?')}{' '}
            <Link
              href={withNext('/sign-up', nextPath)}
              className="rounded-sm font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
            >
              {tx('Create a free professional profile')}
            </Link>
          </p>
        </div>
      </div>

      {/* Right Documentary Editorial Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-blu-charcoal p-12 text-white lg:col-span-6 lg:flex">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <img
            src="/images/workforce/electrical-craft.jpg"
            alt={tx('Sri Lankan electrical technician testing a modern three-phase distribution switchboard')}
            width={960}
            height={600}
            className="aspect-[16/10] w-full object-cover"
          />
        </div>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blu-sky">
            {tx('Portable Career Identity')}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-snug">
            {tx('Your skills, projects, and NVQ credentials in one verified link.')}
          </h2>

          <ul className="mt-6 grid gap-2.5 text-sm text-blu-darkSecondary sm:grid-cols-2">
            {[
              'Shareable blu.lk/in/ profile',
              'Integrated QR Blu Card & .vcf',
              'Trilingual PDF CV export',
              'Privacy-controlled contacts',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-blu-electric" aria-hidden="true" />
                <span>{tx(item)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-blu-darkMuted">
            <ShieldCheck className="h-4 w-4 text-blu-electric" aria-hidden="true" />
            {tx('Protected by HttpOnly encrypted session cookies & CSRF validation')}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-white" />}>
      <SignInInner />
    </Suspense>
  );
}
