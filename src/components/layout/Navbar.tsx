'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';
import { BLU_FEATURES } from '@/lib/features';
import { useLocale, type BluLocale } from '@/lib/i18n';

const LOCALES: { code: BluLocale; short: string }[] = [
  { code: 'en', short: 'EN' },
  { code: 'si', short: 'සිං' },
  { code: 'ta', short: 'தமி' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const { locale, dict, setLocale } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = getDashboardHomeForUser(user);
  const isDarkHero = pathname === '/';

  const navLinks = [
    { href: '/professionals', label: dict.nav.professionals },
    ...(BLU_FEATURES.careers
      ? [
          { href: '/jobs', label: dict.nav.opportunities },
          { href: '/companies', label: dict.nav.companies },
        ]
      : []),
    { href: '/tools', label: dict.nav.tradeTools },
    { href: '/blog', label: dict.nav.journal },
  ];

  return (
    <header
      className={`sticky top-0 z-50 h-[72px] border-b backdrop-blur-2xl transition-colors print:hidden ${
        isDarkHero
          ? 'border-white/[0.08] bg-[#111318]/90 text-white'
          : 'border-black/[0.06] bg-white/88 text-[#111318]'
      }`}
    >
      <div className="blu-container flex h-full items-center justify-between gap-4">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <img
            src="/images/blu-logo.png"
            alt="Blu"
            className="h-9 w-9 rounded-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span
            className={`font-display text-[21px] font-extrabold tracking-[-0.035em] ${
              isDarkHero ? 'text-white' : 'text-[#111318]'
            }`}
          >
            Blu
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[13.5px] font-semibold tracking-[-0.01em] transition-colors ${
                  active
                    ? isDarkHero
                      ? 'text-[#60A5FA]'
                      : 'text-[#0055FF]'
                    : isDarkHero
                      ? 'text-[#C8CDD8] hover:text-white'
                      : 'text-[#1D1D1F]/75 hover:text-[#111318]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {/* Trilingual Language Switcher */}
          <div
            className={`inline-flex items-center rounded-full border p-0.5 ${
              isDarkHero
                ? 'border-white/[0.12] bg-[#181C24]'
                : 'border-[#E5E7EB] bg-[#F7F6F2]'
            }`}
            role="group"
            aria-label="Language"
          >
            {LOCALES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLocale(item.code)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  locale === item.code
                    ? isDarkHero
                      ? 'bg-white text-[#111318]'
                      : 'bg-[#111318] text-white'
                    : isDarkHero
                      ? 'text-[#9CA3AF] hover:text-white'
                      : 'text-[#525866] hover:text-[#111318]'
                }`}
              >
                {item.short}
              </button>
            ))}
          </div>

          {!loading && user ? (
            <>
              <Link
                href={dashboardHref}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                  isDarkHero
                    ? 'border border-white/15 bg-white/10 text-white hover:bg-white/15'
                    : 'bg-[#F5F5F7] text-[#111318] hover:bg-[#E8E8ED]'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[#0055FF]" />
                <span>{dict.nav.dashboard}</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                  isDarkHero
                    ? 'text-[#9CA3AF] hover:bg-white/10 hover:text-rose-400'
                    : 'text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-rose-600'
                }`}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={`px-3 py-1.5 text-[13.5px] font-semibold transition ${
                  isDarkHero
                    ? 'text-[#C8CDD8] hover:text-white'
                    : 'text-[#1D1D1F]/80 hover:text-[#111318]'
                }`}
              >
                {dict.nav.signIn}
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-[#0055FF] px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#1A6BFF]"
              >
                {dict.nav.joinBlu}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          {!loading && !user && (
            <Link
              href="/sign-up"
              className="rounded-full bg-[#0055FF] px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              {dict.nav.joinBlu}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition ${
              isDarkHero
                ? 'border border-white/15 bg-white/5 text-white'
                : 'bg-[#F5F5F7] text-[#111318]'
            }`}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={`border-b px-6 py-6 backdrop-blur-2xl lg:hidden ${
            isDarkHero
              ? 'border-white/[0.08] bg-[#111318]/98 text-white'
              : 'border-black/[0.08] bg-white/95 text-[#111318]'
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                isDarkHero ? 'text-[#9CA3AF]' : 'text-[#6E6E73]'
              }`}
            >
              Language
            </span>
            <div
              className={`inline-flex items-center rounded-full border p-0.5 ${
                isDarkHero
                  ? 'border-white/15 bg-[#181C24]'
                  : 'border-[#E5E7EB] bg-[#F7F6F2]'
              }`}
            >
              {LOCALES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    locale === item.code
                      ? isDarkHero
                        ? 'bg-white text-[#111318]'
                        : 'bg-[#111318] text-white'
                      : isDarkHero
                        ? 'text-[#9CA3AF]'
                        : 'text-[#525866]'
                  }`}
                >
                  {item.short}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`flex flex-col divide-y ${
              isDarkHero ? 'divide-white/[0.08]' : 'divide-[#F5F5F7]'
            }`}
          >
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-3.5 text-base font-medium ${
                    active
                      ? isDarkHero
                        ? 'text-[#60A5FA]'
                        : 'text-[#0055FF]'
                      : isDarkHero
                        ? 'text-white'
                        : 'text-[#111318]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div
            className={`mt-5 flex flex-col gap-2.5 border-t pt-5 ${
              isDarkHero ? 'border-white/[0.08]' : 'border-[#E5E5EA]'
            }`}
          >
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#0055FF] py-3 text-sm font-semibold text-white"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className={`inline-flex w-full items-center justify-center rounded-full border py-3 text-sm font-semibold ${
                    isDarkHero
                      ? 'border-white/20 text-white'
                      : 'border-[#D2D2D7] text-[#111318]'
                  }`}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className={`inline-flex w-full items-center justify-center rounded-full border py-3 text-sm font-semibold ${
                    isDarkHero
                      ? 'border-white/20 text-white'
                      : 'border-[#D2D2D7] text-[#111318]'
                  }`}
                >
                  {dict.nav.signIn}
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#0055FF] py-3 text-sm font-semibold text-white"
                >
                  {dict.nav.joinBlu}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
