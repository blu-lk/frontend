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
    <footer className="border-t border-[#E5E5EA] bg-[#F5F5F7] text-[#111318] print:hidden">
      <div className="blu-container py-16 lg:py-20">
        {/* Top Row: Brand & Editorial Newsletter */}
        <div className="grid gap-10 border-b border-[#D2D2D7]/70 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/images/blu-logo.png"
                alt="Blu"
                className="h-9 w-9 rounded-full object-contain"
              />
              <span className="font-display text-2xl font-bold tracking-[-0.035em] text-[#111318]">
                Blu
              </span>
            </Link>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#525866]">
              Professional identity, proof-of-work portfolios, digital Blu Cards, and practical
              trade tools built for Sri Lanka&apos;s skilled workforce.
            </p>
          </div>

          <form onSubmit={subscribe} className="w-full lg:col-span-6 lg:max-w-md lg:justify-self-end">
            <label htmlFor="footer-newsletter-email" className="block text-xs font-semibold text-[#111318]">
              Subscribe to Blu Career &amp; Trade Updates
            </label>
            <div className="mt-2.5 flex gap-2">
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="flex-1 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-sm text-[#111318] placeholder:text-[#86868B] focus:border-[#0055FF] focus:outline-none"
              />
              <button
                type="submit"
                disabled={state === 'saving'}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#111318] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-50"
              >
                {state === 'ok' ? 'Joined' : 'Join'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {state === 'err' && (
              <p className="mt-2 pl-2 text-xs text-rose-600">Please enter a valid email address.</p>
            )}
            {state === 'ok' && (
              <p className="mt-2 pl-2 text-xs text-emerald-700">Subscribed to Blu updates.</p>
            )}
          </form>
        </div>

        {/* Directory Columns */}
        <div className="grid grid-cols-2 gap-10 py-12 sm:grid-cols-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111318]">
              Priority Trades
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#525866]">
              {PRIORITY_TRADE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition hover:text-[#111318]">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/categories" className="font-medium text-[#0055FF] hover:underline">
                  All Trade Categories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111318]">
              Platform &amp; Toolkit
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#525866]">
              <li><Link href="/professionals" className="transition hover:text-[#111318]">Discover Professionals</Link></li>
              <li><Link href="/jobs" className="transition hover:text-[#111318]">Career Opportunities</Link></li>
              <li><Link href="/companies" className="transition hover:text-[#111318]">Verified Companies</Link></li>
              <li><Link href="/companies/register" className="transition hover:text-[#111318]">Register a Company</Link></li>
              <li><Link href="/employer/dashboard" className="transition hover:text-[#111318]">Employer Dashboard</Link></li>
              <li><Link href="/tools" className="transition hover:text-[#111318]">Blu Trade Toolkit</Link></li>
              <li><Link href="/blog" className="transition hover:text-[#111318]">Blu Journal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111318]">
              Professionals
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#525866]">
              <li><Link href="/sign-up" className="transition hover:text-[#111318]">Create Free Profile</Link></li>
              <li><Link href="/onboarding" className="transition hover:text-[#111318]">Guided Onboarding</Link></li>
              <li><Link href="/dashboard" className="transition hover:text-[#111318]">Professional Dashboard</Link></li>
              <li><Link href="/sign-in" className="transition hover:text-[#111318]">Sign In</Link></li>
              <li><Link href="/admin" className="transition hover:text-[#111318]">Admin Moderation</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111318]">
              Blu Sri Lanka
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#525866]">
              <li><Link href="/about" className="transition hover:text-[#111318]">About Blu</Link></li>
              <li><Link href="/contact" className="transition hover:text-[#111318]">Contact Us</Link></li>
              <li><Link href="/legal/privacy-policy" className="transition hover:text-[#111318]">Privacy &amp; Data Notice</Link></li>
              <li><Link href="/legal/terms" className="transition hover:text-[#111318]">Terms of Use</Link></li>
            </ul>
            <div className="mt-5 flex items-center gap-2 text-xs">
              {(['en', 'si', 'ta'] as BluLocale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`rounded-full px-2.5 py-1 font-semibold transition ${
                    locale === code
                      ? 'bg-[#111318] text-white'
                      : 'bg-white text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  {code === 'en' ? 'English' : code === 'si' ? 'සිංහල' : 'தமிழ்'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-[#D2D2D7]/70 pt-6 text-xs text-[#6E6E73] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Blu Innovations (Private) Limited. Colombo, Sri Lanka.</p>
          <p>support@blu.lk · +94 777 934 540 · Sri Lanka</p>
        </div>
      </div>
    </footer>
  );
}
