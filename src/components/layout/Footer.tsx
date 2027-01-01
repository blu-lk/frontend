'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useLocale, useT } from '@/lib/i18n';
import { BluLogo } from '@/components/brand/BluLogo';

const PRIORITY_TRADE_LINKS = [
  { href: '/professionals/electrical-industrial-wiring', label: 'Electrical & Wiring' },
  { href: '/professionals/hvac-refrigeration', label: 'HVAC & Refrigeration' },
  { href: '/professionals/solar-renewable-energy', label: 'Solar PV & Renewables' },
  { href: '/professionals/plumbing-mep', label: 'Plumbing & MEP' },
  { href: '/professionals/automotive-heavy-machinery', label: 'Automotive & Machinery' },
];

/** The server runs on UTC, so both sides use Sri Lanka's year to show the same text. */
function sriLankaYear(): string {
  return new Intl.DateTimeFormat('en', { timeZone: 'Asia/Colombo', year: 'numeric' }).format(new Date());
}

export function Footer() {
  const tx = useT();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'ok' | 'err'>('idle');
  const { dict } = useLocale();

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState('saving');
    try {
      await apiFetch('/api/web/subscribe', {
        method: 'POST',
        token: null,
        body: JSON.stringify({ email: email.trim(), source: 'footer' }),
      });
      setState('ok');
      setEmail('');
    } catch {
      setState('err');
    }
  }

  return (
    <footer className="print:hidden">
      {/* Spacious Centered Newsletter Strip */}
      <div className="border-t border-blu-border bg-blu-warm text-blu-ink">
        <div className="blu-container py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="blu-eyebrow blu-peak-rule">
                {dict.footer.dispatchEyebrow}
              </p>
              <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-4xl">
                {dict.footer.dispatchTitle}
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-blu-inkSecondary">
                {dict.footer.dispatchSubtitle}
              </p>
            </div>

            <form
              onSubmit={subscribe}
              className="w-full lg:col-span-6 lg:max-w-xl lg:justify-self-end"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                {tx('Email address for Blu updates')}
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={`${dict.footer.emailPlaceholder.replace(/\.\.\.$/, '')}…`}
                  className="min-h-[54px] flex-1 rounded-full border border-blu-borderStrong bg-blu-surface px-6 py-3.5 text-base text-blu-ink placeholder:text-blu-inkMuted focus:border-blu-electric focus:outline-none focus:ring-4 focus:ring-blu-electric/15"
                />
                <button
                  type="submit"
                  disabled={state === 'saving'}
                  className="blu-btn-primary min-h-[54px] shrink-0"
                >
                  {state === 'ok'
                    ? dict.footer.subscribed
                    : state === 'saving'
                      ? tx('Saving…')
                      : dict.footer.subscribe}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div aria-live="polite" className="min-h-[20px]">
                {state === 'err' && (
                  <p className="mt-2.5 pl-2 text-sm font-medium text-blu-danger">
                    {tx('Please enter a valid email address and try again.')}
                  </p>
                )}
                {state === 'ok' && (
                  <p className="mt-2.5 pl-2 text-sm font-medium text-blu-verified">
                    {tx('Subscribed to BLU Career & Trade updates.')}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Bigger Deep Charcoal Architectural Footer */}
      <div className="border-t border-white/[0.1] bg-blu-charcoal text-white">
        <div className="blu-container py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <Link
                href="/"
                aria-label={tx('BLU Home')}
                className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky focus-visible:ring-offset-2 focus-visible:ring-offset-blu-charcoal"
              >
                <BluLogo variant="stacked" theme="dark" className="h-20" />
              </Link>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-blu-darkSecondary">
                {dict.footer.brandDesc}
              </p>
            </div>

            {/* Directory Columns */}
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-4 lg:col-span-8">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                  {tx('Priority Trades')}
                </h3>
                <ul className="mt-5 space-y-3 text-[15px] text-blu-darkSecondary">
                  {PRIORITY_TRADE_LINKS.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="transition hover:text-white">
                        {tx(item.label)}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/categories"
                      className="font-semibold text-blu-sky transition hover:text-white"
                    >
                      {tx('All Trade Categories')}
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                  {tx('Network & Careers')}
                </h3>
                <ul className="mt-5 space-y-3 text-[15px] text-blu-darkSecondary">
                  <li>
                    <Link href="/professionals" className="transition hover:text-white">
                      {tx('Discover Professionals')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/updates" className="transition hover:text-white">
                      {tx('Work updates')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/jobs" className="transition hover:text-white">
                      {tx('Career Opportunities')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/companies" className="transition hover:text-white">
                      {tx('Company Directory')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/companies/register" className="transition hover:text-white">
                      {tx('Register a Company')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/employer/dashboard" className="transition hover:text-white">
                      {tx('Employer Dashboard')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/hardware" className="transition hover:text-white">
                      {tx('Hardware Near Me')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/tools" className="transition hover:text-white">
                      {tx('Open Source & Trade Tools')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/tools#request-tool" className="transition hover:text-white">
                      {tx('Request an Open Source Tool')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="transition hover:text-white">
                      {tx('Blu Journal')}
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                  {tx('Professionals')}
                </h3>
                <ul className="mt-5 space-y-3 text-[15px] text-blu-darkSecondary">
                  <li>
                    <Link href="/sign-up" className="transition hover:text-white">
                      {tx('Create Free Profile')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/onboarding" className="transition hover:text-white">
                      {tx('Guided Onboarding')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="transition hover:text-white">
                      {tx('Professional Dashboard')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/sign-in" className="transition hover:text-white">
                      {tx('Sign In')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin" className="transition hover:text-white">
                      {tx('Admin Moderation')}
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                  {tx('Blu Sri Lanka')}
                </h3>
                <ul className="mt-5 space-y-3 text-[15px] text-blu-darkSecondary">
                  <li>
                    <Link href="/about" className="transition hover:text-white">
                      {tx('About Blu')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/employers" className="transition hover:text-white">
                      {tx('For Employers')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="transition hover:text-white">
                      {tx('Contact Us')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/legal/privacy-policy" className="transition hover:text-white">
                      {tx('Privacy Policy')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/legal/terms" className="transition hover:text-white">
                      {tx('Terms & Conditions')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/legal/disclaimer" className="transition hover:text-white">
                      {tx('Disclaimer')}
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <p className="mt-16 max-w-4xl text-xs leading-relaxed text-blu-darkMuted">
            {tx('Blu is only a platform where workers present themselves. Blu does not recommend or endorse any worker, workers are not employed by or affiliated with Blu, and Blu takes no responsibility for their skills, the quality of their work, or anything they claim.')}
          </p>
          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-white/[0.1] pt-7 text-sm text-blu-darkMuted sm:flex-row sm:items-center">
            {/* A cached page can still hold last year's text just after New Year. */}
            <p suppressHydrationWarning>
              {tx('© {0} Blu Innovations (Private) Limited. Colombo, Sri Lanka.', [sriLankaYear()])}
            </p>
            <p className="font-medium tabular-nums text-blu-darkSecondary">
              {tx('support@blu.lk · +94 777 934 540 · Sri Lanka')}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
