'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useLocale, type BluLocale } from '@/lib/i18n';

const PRIORITY_TRADE_LINKS = [
  { href: '/professionals/electrical-industrial-wiring', label: 'Electrical & Wiring' },
  { href: '/professionals/hvac-refrigeration', label: 'HVAC & Refrigeration' },
  { href: '/professionals/solar-renewable-energy', label: 'Solar PV & Renewables' },
  { href: '/professionals/plumbing-mep', label: 'Plumbing & MEP' },
  { href: '/professionals/automotive-heavy-machinery', label: 'Automotive & Machinery' },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'ok' | 'err'>('idle');
  const { locale, setLocale } = useLocale();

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
      {/* NestJS-Style Clean Centered Newsletter Strip */}
      <div className="border-t border-[#E5E7EB] bg-[#F7F6F2] text-[#111318]">
        <div className="blu-container py-14 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
                Stay Updated
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-[#111318] sm:text-3xl">
                Join the Blu Career &amp; Trade Dispatch.
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#525866]">
                Get curated domestic technical opportunities, NVQ verification updates, and practical
                Sri Lankan trade guides delivered cleanly to your inbox.
              </p>
            </div>

            <form
              onSubmit={subscribe}
              className="w-full lg:col-span-6 lg:max-w-lg lg:justify-self-end"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for Blu updates
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-full border border-[#D2D2D7] bg-white px-5 py-3 text-sm text-[#111318] placeholder:text-[#6E6E73] focus:border-[#0055FF] focus:outline-none focus:ring-4 focus:ring-[#0055FF]/15"
                />
                <button
                  type="submit"
                  disabled={state === 'saving'}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0055FF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0044CC] disabled:opacity-50"
                >
                  {state === 'ok' ? 'Subscribed' : 'Subscribe'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {state === 'err' && (
                <p className="mt-2 pl-2 text-xs font-medium text-rose-600">
                  Please enter a valid email address.
                </p>
              )}
              {state === 'ok' && (
                <p className="mt-2 pl-2 text-xs font-medium text-emerald-700">
                  Subscribed to Blu Career &amp; Trade updates.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Deep Graphite Architectural Footer */}
      <div className="border-t border-white/[0.08] bg-[#111318] text-white">
        <div className="blu-container py-16">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <img
                  src="/images/blu-logo.png"
                  alt="Blu"
                  className="h-9 w-9 rounded-full object-contain"
                />
                <span className="font-display text-2xl font-extrabold tracking-[-0.035em] text-white">
                  Blu
                </span>
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9CA3AF]">
                Sri Lanka&apos;s professional identity, proof-of-work portfolio, digital Blu Card,
                and domestic career network built for skilled technical professionals.
              </p>

              <div className="mt-6 flex items-center gap-2 text-xs">
                {(['en', 'si', 'ta'] as BluLocale[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    className={`rounded-full px-3 py-1.5 font-semibold transition ${
                      locale === code
                        ? 'bg-[#0055FF] text-white'
                        : 'border border-white/15 bg-white/[0.03] text-[#B4BAC6] hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {code === 'en' ? 'English' : code === 'si' ? 'සිංහල' : 'தமிழ்'}
                  </button>
                ))}
              </div>
            </div>

            {/* Directory Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                  Priority Trades
                </h3>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#9CA3AF]">
                  {PRIORITY_TRADE_LINKS.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="transition hover:text-white">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/categories"
                      className="font-semibold text-[#60A5FA] transition hover:text-white"
                    >
                      All Trade Categories
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                  Network &amp; Careers
                </h3>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#9CA3AF]">
                  <li>
                    <Link href="/professionals" className="transition hover:text-white">
                      Discover Professionals
                    </Link>
                  </li>
                  <li>
                    <Link href="/jobs" className="transition hover:text-white">
                      Career Opportunities
                    </Link>
                  </li>
                  <li>
                    <Link href="/companies" className="transition hover:text-white">
                      Company Directory
                    </Link>
                  </li>
                  <li>
                    <Link href="/companies/register" className="transition hover:text-white">
                      Register a Company
                    </Link>
                  </li>
                  <li>
                    <Link href="/employer/dashboard" className="transition hover:text-white">
                      Employer Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/tools" className="transition hover:text-white">
                      Blu Trade Toolkit
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="transition hover:text-white">
                      Blu Journal
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                  Professionals
                </h3>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#9CA3AF]">
                  <li>
                    <Link href="/sign-up" className="transition hover:text-white">
                      Create Free Profile
                    </Link>
                  </li>
                  <li>
                    <Link href="/onboarding" className="transition hover:text-white">
                      Guided Onboarding
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="transition hover:text-white">
                      Professional Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/sign-in" className="transition hover:text-white">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin" className="transition hover:text-white">
                      Admin Moderation
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                  Blu Sri Lanka
                </h3>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#9CA3AF]">
                  <li>
                    <Link href="/about" className="transition hover:text-white">
                      About Blu
                    </Link>
                  </li>
                  <li>
                    <Link href="/employers" className="transition hover:text-white">
                      For Employers
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="transition hover:text-white">
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <Link href="/legal/privacy-policy" className="transition hover:text-white">
                      Privacy &amp; Data Notice
                    </Link>
                  </li>
                  <li>
                    <Link href="/legal/terms" className="transition hover:text-white">
                      Terms of Use
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/[0.08] pt-6 text-xs text-[#8C94A3] sm:flex-row sm:items-center">
            <p>
              &copy; {new Date().getFullYear()} Blu Innovations (Private) Limited. Colombo, Sri
              Lanka.
            </p>
            <p className="tabular-nums">support@blu.lk · +94 777 934 540 · Sri Lanka</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
