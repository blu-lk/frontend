'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Check, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { getDashboardHomeForUser, setPreferredPortalMode, useAuth } from '@/lib/auth';

function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const requestedNext = params.get('next');
  const initialRole = params.get('role') === 'worker' ? 'worker' : 'user';
  const { login } = useAuth();

  const [role, setRole] = useState<'user' | 'worker'>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const signedInUser = await login(email, password);
      setPreferredPortalMode(role === 'worker' ? 'worker' : 'customer');
      const defaultTarget = getDashboardHomeForUser(signedInUser);
      if (requestedNext && requestedNext.startsWith('/') && requestedNext !== '/dashboard') {
        router.push(requestedNext);
      } else {
        router.push(defaultTarget);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex-1 grid lg:grid-cols-12 bg-white">
      {/* Left 6 Cols: Architectural Auth Form */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-[440px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
            Blu Account
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-[-0.035em] text-[#111318] sm:text-[38px]">
            Welcome back.
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#525866]">
            Select your account workspace to continue with Blu.
          </p>

          {/* Refined Customer / Worker Switcher */}
          <div className="mt-8 grid grid-cols-2 gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#F7F6F2] p-1">
            <button
              type="button"
              onClick={() => setRole('user')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                role === 'user'
                  ? 'bg-[#111318] text-white shadow-sm'
                  : 'text-[#525866] hover:text-[#111318]'
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setRole('worker')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                role === 'worker'
                  ? 'bg-[#111318] text-white shadow-sm'
                  : 'text-[#525866] hover:text-[#111318]'
              }`}
            >
              Professional
            </button>
          </div>

          {error && (
            <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#252830]">
                Email address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="blu-input mt-2"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#252830]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#0055FF] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-2">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="blu-input pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#111318]"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="blu-btn-primary w-full !py-3.5"
            >
              {submitting
                ? 'Signing in...'
                : role === 'worker'
                ? 'Sign in to Worker Workspace'
                : 'Sign in to Blu'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-8 space-y-4 border-t border-[#E5E7EB] pt-6 text-sm text-[#525866]">
            <p className="text-center">
              New to Blu?{' '}
              <Link
                href={`/sign-up?role=${role}`}
                className="font-semibold text-[#0055FF] hover:underline"
              >
                Create a {role === 'worker' ? 'Professional' : 'Customer'} account
              </Link>
            </p>
            <div className="flex items-center justify-center">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] transition hover:text-[#111318]"
              >
                <Lock className="h-3.5 w-3.5" />
                Administrator? Open Blu Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Right 6 Cols: Architectural Editorial Photography Panel */}
      <div className="relative hidden lg:col-span-6 lg:block bg-[#111318]">
        <img
          src={
            role === 'worker'
              ? '/images/blu-customer-home-care-v2.webp'
              : '/images/blu-home-services-hero-v2.webp'
          }
          alt={role === 'worker' ? 'Blu Professional Workspace' : 'Blu Home Care'}
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111318] via-[#111318]/40 to-transparent" />

        <div className="absolute inset-x-10 bottom-10 border border-white/15 bg-[#111318]/90 p-8 text-white backdrop-blur-xl rounded-2xl">
          <div className="flex items-center gap-4">
            <img
              src={
                role === 'worker'
                  ? '/images/blu-worker-app.png'
                  : '/images/blu-customer-app.png'
              }
              alt="Blu App"
              className="h-12 w-12 rounded-xl object-cover ring-1 ring-white/20"
            />
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#93B5FF]">
                {role === 'worker' ? 'Blu Worker Workspace' : 'Blu Customer Dashboard'}
              </span>
              <h2 className="mt-1 text-2xl font-semibold tracking-[-0.025em]">
                {role === 'worker'
                  ? 'Manage bookings, slots, and direct earnings.'
                  : 'Your bookings, receipts, and home tools in one place.'}
              </h2>
            </div>
          </div>

          <ul className="mt-6 grid gap-2.5 text-sm text-[#D1D5DB] sm:grid-cols-2">
            {(role === 'worker'
              ? [
                  'Direct booking dispatch',
                  'Weekly availability slots',
                  'Tiered KYC verification',
                  'Cloud-saved invoices & portfolios',
                ]
              : [
                  'Transparent LKR pricing',
                  'ID-verified professionals',
                  'PayHere & manual settlement',
                  '17 free browser Digital Tools',
                ]
            ).map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#0055FF]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#9CA3AF]">
            <ShieldCheck className="h-4 w-4 text-[#0055FF]" />
            Encrypted Sanctum session protection
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="blu-container py-20 text-sm text-[#6B7280]">Loading...</div>}>
      <SignInForm />
    </Suspense>
  );
}
