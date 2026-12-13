'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function Footer() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'ok' | 'err'>('idle');

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState('saving');
    try {
      await apiFetch('/api/web/subscribe', {
        method: 'POST',
        token: null,
        body: JSON.stringify({ email: email.trim() }),
      });
      setState('ok');
      setEmail('');
    } catch {
      setState('err');
    }
  }

  return (
    <footer className="border-t border-[#D2D2D7]/70 bg-[#F5F5F7] text-[#1D1D1F] print:hidden">
      <div className="blu-container py-16 lg:py-20">
        {/* Top Brand + Minimal Newsletter */}
        <div className="grid gap-12 border-b border-[#D2D2D7]/70 pb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/images/blu-logo.png"
                alt="Blu"
                className="h-10 w-10 rounded-full object-contain"
              />
              <span className="font-display text-2xl font-bold tracking-[-0.035em] text-[#1D1D1F]">
                Blu
              </span>
            </Link>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#6E6E73]">
              Professional care for the spaces you live in. Verified technicians across Sri Lanka,
              paired with 17 free browser Digital Tools.
            </p>
          </div>

          <form onSubmit={subscribe} className="lg:col-span-6 lg:max-w-md lg:justify-self-end w-full">
            <label className="block text-xs font-semibold text-[#1D1D1F]">
              Subscribe to The Blu Dispatch
            </label>
            <div className="mt-2.5 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="flex-1 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:border-[#0055FF] focus:outline-none"
              />
              <button
                type="submit"
                disabled={state === 'saving'}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1D1D1F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-50"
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

        {/* Clean Apple-Style Directory Grid */}
        <div className="grid grid-cols-2 gap-10 py-12 sm:grid-cols-4">
          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F]">Marketplace</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#6E6E73]">
              <li><Link href="/services" className="hover:text-[#1D1D1F] transition">Explore Services</Link></li>
              <li><Link href="/categories" className="hover:text-[#1D1D1F] transition">All Categories</Link></li>
              <li><Link href="/partner" className="hover:text-[#1D1D1F] transition">Become a Professional</Link></li>
              <li><Link href="/blog" className="hover:text-[#1D1D1F] transition">Blu Journal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F]">Digital Tools</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#6E6E73]">
              <li><Link href="/tools" className="hover:text-[#1D1D1F] transition">All 17 Tools</Link></li>
              <li><Link href="/tools/sign" className="hover:text-[#1D1D1F] transition">Visual PDF Signer</Link></li>
              <li><Link href="/tools/warranty" className="hover:text-[#1D1D1F] transition">Warranty Certificate</Link></li>
              <li><Link href="/tools/electricity" className="hover:text-[#1D1D1F] transition">CEB Power Calculator</Link></li>
              <li><Link href="/tools/business" className="hover:text-[#1D1D1F] transition">Invoices &amp; Quotes</Link></li>
              <li><Link href="/tools/card" className="hover:text-[#1D1D1F] transition">Business Card</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F]">Account</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#6E6E73]">
              <li><Link href="/dashboard" className="hover:text-[#1D1D1F] transition">Manage Dashboard</Link></li>
              <li><Link href="/sign-in" className="hover:text-[#1D1D1F] transition">Sign In</Link></li>
              <li><Link href="/sign-up" className="hover:text-[#1D1D1F] transition">Create Account</Link></li>
              <li><Link href="/admin" className="hover:text-[#1D1D1F] transition">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F]">Blu Sri Lanka</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#6E6E73]">
              <li><Link href="/about" className="hover:text-[#1D1D1F] transition">About Blu</Link></li>
              <li><Link href="/contact" className="hover:text-[#1D1D1F] transition">Contact Us</Link></li>
              <li><Link href="/legal/privacy-policy" className="hover:text-[#1D1D1F] transition">Privacy Policy</Link></li>
              <li><Link href="/legal/terms" className="hover:text-[#1D1D1F] transition">Terms of Use</Link></li>
              <li><Link href="/legal/refund-policy" className="hover:text-[#1D1D1F] transition">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Contact Line */}
        <div className="flex flex-col justify-between gap-3 border-t border-[#D2D2D7]/70 pt-6 text-xs text-[#6E6E73] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span>Colombo, Sri Lanka</span>
            <a href="mailto:support@blu.lk" className="hover:text-[#1D1D1F]">support@blu.lk</a>
            <a href="tel:+94777934540" className="hover:text-[#1D1D1F]">+94 777 934 540</a>
          </div>
          <span>© {new Date().getFullYear()} Blu Innovations (Private) Limited.</span>
        </div>
      </div>
    </footer>
  );
}
