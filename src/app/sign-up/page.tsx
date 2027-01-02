'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Check, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useLocale, useT } from '@/lib/i18n';
import { getSriLankanPhoneError } from '@/lib/phone';
import { safeNextPath, withNext } from '@/lib/safe-next';

function SignUpInner() {
  const tx = useT();
  const router = useRouter();
  const params = useSearchParams();
  const { register } = useAuth();
  const { locale, dict } = useLocale();
  const nextPath = safeNextPath(params.get('next')) || '/onboarding';
  const requestedHandle = (params.get('handle') || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  const intent: 'professional' | 'employer' =
    params.get('intent') === 'employer' ||
    nextPath.startsWith('/companies/register') ||
    nextPath.startsWith('/employer')
      ? 'employer'
      : 'professional';
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const phoneErr = getSriLankanPhoneError(phone);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const created = await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        account_intent: intent,
        user_type: intent === 'employer' ? 'user' : 'worker',
        contact_number: phone.trim() || undefined,
        preferred_locale: locale,
        remember: rememberMe,
      });

      if (!created) {
        setError(tx('Unable to complete registration. Please check your details and try again.'));
        return;
      }

      if (intent === 'employer') {
        // Someone invited to a team joins that company instead of registering a new one.
        const keepsNext = nextPath.startsWith('/companies/register') || nextPath.startsWith('/employer/dashboard?invite=');
        router.push(keepsNext ? nextPath : '/companies/register');
      } else {
        if (requestedHandle && nextPath === '/onboarding') {
          router.push(`/onboarding?handle=${encodeURIComponent(requestedHandle)}`);
        } else {
          router.push(nextPath);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Unable to create account.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid flex-1 bg-white lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-[480px]">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blu-electric">
            {tx('Join Blu Free')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-blu-ink sm:text-4xl">
            {dict.auth?.signUpTitle || 'Create your Blu account'}
          </h1>
          <p className="mt-2.5 text-base text-blu-inkSecondary">
            {intent === 'employer' ? tx('Register your company and manage recruitment with your team.') : tx('Create your professional profile and digital Blu Card.')}
          </p>

          {requestedHandle && intent === 'professional' && (
            <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-blu-electric/25 bg-blu-ice px-4 py-3 text-sm">
              <span className="font-medium text-blu-charcoal2">{tx('Reserved handle preview:')}</span>
              <span translate="no" className="truncate font-mono font-bold text-blu-electric">
                blu.lk/in/{requestedHandle}
              </span>
            </div>
          )}

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('First Name *')}</span>
                <input
                  type="text"
                  name="first_name"
                  autoComplete="given-name"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder={tx('Kasun')}
                  className="blu-input mt-1.5"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Last Name *')}</span>
                <input
                  type="text"
                  name="last_name"
                  autoComplete="family-name"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder={tx('Perera')}
                  className="blu-input mt-1.5"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Email Address *')}</span>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kasun@example.com"
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">
                {tx('Phone / WhatsApp (Optional)')}
              </span>
              <input
                type="tel"
                name="phone"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+94 77 123 4567"
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Password (8+ chars) *')}</span>
              <div className="relative mt-1.5">
                <input
                  type={showPw ? 'text' : 'password'}
                  name="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tx('Create a strong password')}
                  className="blu-input pr-20"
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
              className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-blu-electric px-6 py-3.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {submitting
                ? tx('Creating account…')
                : intent === 'employer'
                  ? tx('Continue to Company Registration')
                  : tx('Continue to Profile Setup')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-blu-inkSecondary">
            {tx('By creating an account you agree to these documents:')}{' '}
            <Link href="/legal/terms" className="rounded-sm font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric">{tx('Terms & Conditions')}</Link>
            {' · '}
            <Link href="/legal/privacy-policy" className="rounded-sm font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric">{tx('Privacy Policy')}</Link>
            {' · '}
            <Link href="/legal/disclaimer" className="rounded-sm font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric">{tx('Disclaimer')}</Link>
          </p>
          <p className="mt-3 text-center text-xs text-blu-inkMuted">
            {tx('Nothing on your profile is published publicly until you explicitly opt in and confirm your privacy settings.')}
          </p>

          <p className="mt-4 text-center text-sm text-blu-inkSecondary">
            {tx('Already have a Blu account?')}{' '}
            <Link
              href={nextPath === '/onboarding' ? '/sign-in' : withNext('/sign-in', nextPath)}
              className="rounded-sm font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
            >
              {tx('Sign in')}
            </Link>
          </p>
        </div>
      </div>

      {/* Right Documentary Editorial Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-blu-charcoal p-12 text-white lg:col-span-6 lg:flex">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <img
            src="/images/workforce/hvac-plant.jpg"
            alt={tx('Sri Lankan HVAC and MEP mechanical technician commissioning commercial cooling equipment')}
            width={960}
            height={600}
            className="aspect-[16/10] w-full object-cover"
          />
        </div>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blu-sky">
            {tx("Built for Sri Lanka's Skilled Workforce")}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-snug">
            {tx('Own your professional identity across every project and employer.')}
          </h2>
          <ul className="mt-6 space-y-2.5 text-sm text-blu-darkSecondary">
            {[
              'Free core profile with custom blu.lk/in/ handle',
              'Before & after portfolio showcase with EXIF privacy stripping',
              'Optional NIC & NVQ verification clearly separated from self-declared items',
              'Instant WhatsApp Blu Card & multilingual PDF CV download',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-blu-electric" aria-hidden="true" />
                <span>{tx(item)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-blu-darkMuted">
            <ShieldCheck className="h-4 w-4 text-blu-electric" aria-hidden="true" />
            {tx('Strict opt-in publication consent · Unpublish anytime')}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-white" />}>
      <SignUpInner />
    </Suspense>
  );
}
