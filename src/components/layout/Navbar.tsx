'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';
import { BLU_FEATURES } from '@/lib/features';
import { useLocale } from '@/lib/i18n';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const { dict, locale, tx } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = getDashboardHomeForUser(user);
  const isDarkHero =
    pathname === '/' ||
    pathname === '/professionals' ||
    pathname === '/jobs' ||
    pathname === '/companies' ||
    pathname === '/hardware' ||
    (pathname.startsWith('/jobs/') &&
      !pathname.startsWith('/jobs/category/') &&
      !pathname.startsWith('/jobs/location/'));

  // Sinhala and Tamil labels are longer, so secondary links move into the menu until they fit.
  const utilityClass = { en: '', si: 'hidden xl:inline-block', ta: 'hidden' }[locale];
  // Contact is also in the footer, so it gives way first when the bar gets tight.
  const contactClass = locale === 'ta' ? 'hidden' : 'hidden 2xl:inline-block';
  const menuHiddenFrom = { en: 'lg:hidden', si: 'xl:hidden', ta: '' }[locale];

  const primaryNavLinks = [
    { href: '/professionals', label: dict.nav.professionals },
    { href: '/match', label: tx('Blu Match') },
    { href: '/updates', label: tx('Updates') },
    ...(BLU_FEATURES.careers
      ? [
          { href: '/jobs', label: dict.nav.opportunities },
          { href: '/companies', label: dict.nav.companies },
        ]
      : []),
  ];

  const utilityNavLinks = [
    { href: '/tools', label: dict.nav.tradeTools },
    { href: '/hardware', label: dict.nav.hardware },
    { href: '/blog', label: dict.nav.journal },
    { href: '/contact', label: dict.nav.contact || 'Contact' },
  ];

  const navLinks = [...primaryNavLinks, ...utilityNavLinks];

  return (
    <header
      className={`sticky top-0 z-50 h-[80px] border-b backdrop-blur-2xl transition-colors print:hidden ${
        isDarkHero
          ? 'border-white/[0.1] bg-[#181C23]/95 text-white'
          : 'border-[#E5E7EB] bg-white/95 text-[#111318]'
      }`}
    >
      <div className="blu-container flex h-full items-center justify-between gap-2 xl:gap-4">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <img
            src="/images/blu-logo.png"
            alt={tx('Blu')}
            className="h-10 w-10 rounded-full object-contain transition-transform duration-300 group-hover:scale-105 xl:h-11 xl:w-11"
          />
          <span
            className={`font-display text-[23px] font-extrabold tracking-[-0.035em] xl:text-[26px] ${
              isDarkHero ? 'text-white' : 'text-[#111318]'
            }`}
          >
            {tx('Blu')}
          </span>
        </Link>

        <nav
          className="hidden min-w-0 items-center gap-2.5 xl:gap-5 lg:flex"
          aria-label={tx('Main navigation')}
        >
          {primaryNavLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap text-[13px] font-semibold tracking-[-0.01em] transition-colors xl:text-[15px] ${
                  active
                    ? isDarkHero
                      ? 'text-[#60A5FA]'
                      : 'text-[#0055FF]'
                    : isDarkHero
                      ? 'text-[#F3F5F9] hover:text-white'
                      : 'text-[#111318] hover:text-[#0055FF]'
                }`}
              >
                {tx(link.label)}
              </Link>
            );
          })}

          <span
            aria-hidden="true"
            className={`h-4 w-px shrink-0 ${utilityClass} ${isDarkHero ? 'bg-white/15' : 'bg-[#D2D2D7]'}`}
          />

          {utilityNavLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${link.href === '/contact' ? contactClass : utilityClass} whitespace-nowrap text-[12.5px] font-medium tracking-[-0.01em] transition-colors xl:text-[14.5px] ${
                  active
                    ? isDarkHero
                      ? 'text-[#60A5FA]'
                      : 'text-[#0055FF]'
                    : isDarkHero
                      ? 'text-[#B4BAC6] hover:text-white'
                      : 'text-[#525866] hover:text-[#0055FF]'
                }`}
              >
                {tx(link.label)}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-1.5 xl:gap-3 lg:flex">
          <LanguageSwitcher dark={isDarkHero} />
          {!loading && user ? (
            <>
              <Link
                href={dashboardHref}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition xl:px-5 xl:py-2.5 xl:text-[14.5px] ${
                  isDarkHero
                    ? 'border border-white/15 bg-[#252830] text-white hover:bg-[#323743]'
                    : 'bg-[#F5F5F7] text-[#111318] hover:bg-[#E5E7EB]'
                }`}
              >
                <LayoutDashboard className="h-4 w-4 text-[#0055FF]" />
                <span>{dict.nav.dashboard}</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition xl:h-10 xl:w-10 ${
                  isDarkHero
                    ? 'text-[#B4BAC6] hover:bg-white/10 hover:text-rose-400'
                    : 'text-[#525866] hover:bg-[#F5F5F7] hover:text-rose-600'
                }`}
                title={tx('Sign out')}
                aria-label={tx('Sign out')}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={`whitespace-nowrap px-1.5 py-2 text-[13px] font-semibold transition xl:px-3 xl:text-[15px] ${
                  isDarkHero
                    ? 'text-[#D1D5DB] hover:text-white'
                    : 'text-[#252830] hover:text-[#0055FF]'
                }`}
              >
                {dict.nav.signIn}
              </Link>
              <Link
                href="/sign-up"
                className="whitespace-nowrap rounded-full bg-[#0055FF] px-3.5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#1A6BFF] xl:px-5 xl:py-2.5 xl:text-[15px]"
              >
                {dict.nav.joinBlu}
              </Link>
            </>
          )}
        </div>

        {/* Menu for small screens and for languages whose links do not all fit */}
        <div className={`flex shrink-0 items-center gap-2.5 ${menuHiddenFrom}`}>
          {!loading && !user && (
            <Link
              href="/sign-up"
              className="whitespace-nowrap rounded-full bg-[#0055FF] px-4 py-2 text-sm font-semibold text-white lg:hidden"
            >
              {dict.nav.joinBlu}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition ${
              isDarkHero
                ? 'border border-white/15 bg-[#252830] text-white'
                : 'bg-[#F5F5F7] text-[#111318]'
            }`}
            aria-label={tx('Toggle navigation')}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={`max-h-[calc(100vh-84px)] overflow-y-auto border-b px-6 py-6 backdrop-blur-2xl ${menuHiddenFrom} ${
            isDarkHero
              ? 'border-white/[0.1] bg-[#181C23] text-white'
              : 'border-[#E5E7EB] bg-white text-[#111318]'
          }`}
        >
          <div className="mb-4">
            <LanguageSwitcher dark={isDarkHero} fullNames />
          </div>
          <div
            className={`flex flex-col divide-y ${
              isDarkHero ? 'divide-white/[0.08]' : 'divide-[#E5E7EB]'
            }`}
          >
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-4 text-lg font-semibold ${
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
            className={`mt-6 flex flex-col gap-3 border-t pt-6 ${
              isDarkHero ? 'border-white/[0.1]' : 'border-[#E5E7EB]'
            }`}
          >
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#0055FF] py-3.5 text-base font-semibold text-white"
                >
                  {dict.nav.dashboard}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-full border py-3.5 text-base font-semibold ${
                    isDarkHero
                      ? 'border-white/20 text-white'
                      : 'border-[#D2D2D7] text-[#111318]'
                  }`}
                >
                  {dict.nav.signOut || 'Sign Out'}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-full border py-3.5 text-base font-semibold ${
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
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#0055FF] py-3.5 text-base font-semibold text-white"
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
