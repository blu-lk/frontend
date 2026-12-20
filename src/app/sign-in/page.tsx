'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';
import { useLocale } from '@/lib/i18n';

function SignInInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, authenticated, loading, login } = useAuth();
  const { dict } = useLocale();
  const nextPath = params.get('next') || '';

  useEffect(() => {
    if (!loading && authenticated && user) {
      if (nextPath && /^\/(?![\/\\])/.test(nextPath)) {
        router.replace(nextPath);
      } else {
        router.replace(getDashboardHomeForUser(user));
      }
    }
  }, [loading, authenticated, user, nextPath, router]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const signedInUser = await login(email, password, rememberMe);
      if (nextPath && /^\/(?![\/\\])/.test(nextPath)) {
        router.push(nextPath);
      } else if (signedInUser.legacy_opt_in_required && !signedInUser.is_privileged) {
        router.push('/onboarding');
      } else {
        router.push(getDashboardHomeForUser(signedInUser));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid flex-1 bg-white lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-[440px]">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
            Blu Professional Network
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#111318] sm:text-4xl">
            {dict.auth?.signInTitle || 'Sign in to your account'}
          </h1>
          <p className="mt-2 text-sm text-[#525866]">
            {dict.auth?.signInSubtitle ||
              'Manage your Blu Professional Profile, portfolio projects, Blu Card, PDF CV, and Employer workspace.'}
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#111318]">Email address</span>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="blu-input pl-10"
                />
              </div>
            </label>

            <label className="block">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111318]">Password</span>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#0055FF] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]" />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="blu-input pl-10 pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  aria-pressed={showPw}
                  className="absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#525866] transition hover:bg-[#F3F4F6] hover:text-[#111318]"
                >
                  {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showPw ? 'Hide' : 'Show'}</span>
                </button>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-medium text-[#525866]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#D2D2D7] accent-[#0055FF]"
              />
              <span>Keep me signed in for 7 days</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111318] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0055FF] disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#525866]">
            New to Blu?{' '}
            <Link
              href={nextPath ? `/sign-up?next=${encodeURIComponent(nextPath)}` : '/sign-up'}
              className="font-semibold text-[#0055FF] hover:underline"
            >
              Create a free professional profile
            </Link>
          </p>
        </div>
      </div>

      {/* Right Documentary Editorial Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#111318] p-12 text-white lg:col-span-6 lg:flex">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <img
            src="/images/workforce/electrical-craft.jpg"
            alt="Sri Lankan electrical technician testing a modern three-phase distribution switchboard"
            className="aspect-[16/10] w-full object-cover"
          />
        </div>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#93B5FF]">
            Portable Career Identity
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-snug">
            Your skills, projects, and NVQ credentials in one verified link.
          </h2>

          <ul className="mt-6 grid gap-2.5 text-sm text-[#D1D5DB] sm:grid-cols-2">
            {[
              'Shareable blu.lk/in/ profile',
              'Integrated QR Blu Card & .vcf',
              'Trilingual PDF CV export',
              'Privacy-controlled contacts',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#0055FF]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#9CA3AF]">
            <ShieldCheck className="h-4 w-4 text-[#0055FF]" />
            Protected by HttpOnly encrypted session cookies &amp; CSRF validation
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
