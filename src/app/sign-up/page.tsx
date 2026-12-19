'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Briefcase, Building2, Check, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useLocale } from '@/lib/i18n';
import { getSriLankanPhoneError } from '@/lib/phone';

function SignUpInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { register } = useAuth();
  const { locale, dict } = useLocale();
  const nextPath = params.get('next') || '/onboarding';
  const requestedHandle = (params.get('handle') || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  const [intent, setIntent] = useState<'professional' | 'employer'>(
    params.get('intent') === 'employer' ||
      (params.get('next') || '').startsWith('/companies/register') ||
      (params.get('next') || '').startsWith('/employer')
      ? 'employer'
      : 'professional'
  );
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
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
      });

      if (!created) {
        setError('Unable to complete registration. Please check your details and try again.');
        return;
      }

      if (intent === 'employer') {
        router.push(nextPath.startsWith('/companies/register') ? nextPath : '/companies/register');
      } else {
        const safeNext = /^\/(?![\/\\])/.test(nextPath) ? nextPath : '/onboarding';
        if (requestedHandle && safeNext === '/onboarding') {
          router.push(`/onboarding?handle=${encodeURIComponent(requestedHandle)}`);
        } else {
          router.push(safeNext);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid flex-1 bg-white lg:grid-cols-12">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-[480px]">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
            Join Blu Free
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#111318] sm:text-4xl">
            {dict.auth?.signUpTitle || 'Create your Blu account'}
          </h1>
          <p className="mt-2.5 text-base text-[#525866]">
            {intent === 'employer' ? 'Register your company and manage recruitment with your team.' : 'Create your professional profile and digital Blu Card.'}
          </p>

          {requestedHandle && intent === 'professional' && (
            <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-[#0055FF]/25 bg-[#EEF4FF] px-4 py-3 text-sm">
              <span className="font-medium text-[#1D212A]">Reserved handle preview:</span>
              <span className="truncate font-mono font-bold text-[#0055FF]">
                blu.lk/in/{requestedHandle}
              </span>
            </div>
          )}

          {/* Account Intent Switcher */}
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={intent === 'professional'}
              onClick={() => setIntent('professional')}
              className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                intent === 'professional'
                  ? 'border-[#0055FF] bg-[#0055FF]/5'
                  : 'border-[#E5E7EB] bg-[#F7F6F2]/50 hover:border-[#111318]'
              }`}
            >
              <Briefcase className="h-4 w-4 text-[#0055FF]" />
              <span className="mt-2 text-xs font-bold text-[#111318]">Skilled Professional</span>
              <span className="text-[11px] text-[#525866]">Profile, Portfolio, Card &amp; CV</span>
            </button>
            <button
              type="button"
              aria-pressed={intent === 'employer'}
              onClick={() => setIntent('employer')}
              className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                intent === 'employer'
                  ? 'border-[#0055FF] bg-[#0055FF]/5'
                  : 'border-[#E5E7EB] bg-[#F7F6F2]/50 hover:border-[#111318]'
              }`}
            >
              <Building2 className="h-4 w-4 text-[#0055FF]" />
              <span className="mt-2 text-xs font-bold text-[#111318]">Employer / Institute</span>
              <span className="text-[11px] text-[#525866]">Company page &amp; hiring</span>
            </button>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[#111318]">First Name *</span>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Kasun"
                  className="blu-input mt-1.5"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-[#111318]">Last Name *</span>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Perera"
                  className="blu-input mt-1.5"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[#111318]">Email Address *</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kasun@example.com"
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#111318]">
                Phone / WhatsApp (Optional)
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+94 77 123 4567"
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#111318]">Password (8+ chars) *</span>
              <div className="relative mt-1.5">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="blu-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E73]"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0055FF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0044CC] disabled:opacity-60"
            >
              {submitting
                ? 'Creating account...'
                : intent === 'employer'
                  ? 'Continue to Company Registration'
                  : 'Continue to Profile Setup'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#6E6E73]">
            Nothing on your profile is published publicly until you explicitly opt in and confirm
            your privacy settings.
          </p>

          <p className="mt-4 text-center text-sm text-[#525866]">
            Already have a Blu account?{' '}
            <Link
              href={nextPath && nextPath !== '/onboarding' ? `/sign-in?next=${encodeURIComponent(nextPath)}` : '/sign-in'}
              className="font-semibold text-[#0055FF] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right Documentary Editorial Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#111318] p-12 text-white lg:col-span-6 lg:flex">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <img
            src="/images/workforce/hvac-plant.jpg"
            alt="Sri Lankan HVAC and MEP mechanical technician commissioning commercial cooling equipment"
            className="aspect-[16/10] w-full object-cover"
          />
        </div>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#93B5FF]">
            Built for Sri Lanka&apos;s Skilled Workforce
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-snug">
            Own your professional identity across every project and employer.
          </h2>
          <ul className="mt-6 space-y-2.5 text-sm text-[#D1D5DB]">
            {[
              'Free core profile with custom blu.lk/in/ handle',
              'Before & after portfolio showcase with EXIF privacy stripping',
              'Optional NIC & NVQ verification clearly separated from self-declared items',
              'Instant WhatsApp Blu Card & multilingual PDF CV download',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#0055FF]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#9CA3AF]">
            <ShieldCheck className="h-4 w-4 text-[#0055FF]" />
            Strict opt-in publication consent · Unpublish anytime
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
