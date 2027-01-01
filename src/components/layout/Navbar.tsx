'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';
import { BLU_FEATURES } from '@/lib/features';
import { useLocale } from '@/lib/i18n';
import { BluLogo } from '@/components/brand/BluLogo';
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
    pathname === '/open-source' ||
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
    { href: '/open-source', label: tx('Open Source') },
    { href: '/hardware', label: dict.nav.hardware },
    { href: '/blog', label: dict.nav.journal },
    { href: '/contact', label: dict.nav.contact || 'Contact' },
  ];

  const navLinks = [...primaryNavLinks, ...utilityNavLinks];

  return (
    <header
      className={`sticky top-0 z-50 h-[76px] border-b backdrop-blur-2xl transition-colors duration-150 print:hidden ${
        isDarkHero
          ? 'border-blu-sky/20 bg-blu-charcoal/95 text-white'
          : 'border-blu-border bg-blu-surface/95 text-blu-ink'
      }`}
    >
      <div className="blu-container flex h-full items-center justify-between gap-2 xl:gap-4">
        <Link
          href="/"
          aria-label={tx('BLU Home')}
          className="group inline-flex shrink-0 items-center rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky focus-visible:ring-offset-2"
        >
          <BluLogo
            variant="horizontal"
            theme={isDarkHero ? 'dark' : 'light'}
            size="md"
          />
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
                className={`whitespace-nowrap text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-150 xl:text-[15px] ${
                  active
                    ? isDarkHero
                      ? 'text-blu-sky'
                      : 'text-blu-electric'
                    : isDarkHero
                      ? 'text-blu-iceInk hover:text-white'
                      : 'text-blu-ink hover:text-blu-electric'
                }`}
              >
                {tx(link.label)}
              </Link>
            );
          })}

          <span
            aria-hidden="true"
            className={`h-4 w-px shrink-0 ${utilityClass} ${isDarkHero ? 'bg-white/15' : 'bg-blu-borderStrong'}`}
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
                      ? 'text-blu-sky'
                      : 'text-blu-electric'
                    : isDarkHero
                      ? 'text-blu-darkSecondary hover:text-white'
                      : 'text-blu-inkSecondary hover:text-blu-electric'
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
                    ? 'border border-white/15 bg-blu-charcoal3 text-white hover:bg-blu-charcoal3'
                    : 'bg-blu-iceSubtle text-blu-ink hover:bg-blu-border'
                }`}
              >
                <LayoutDashboard className="h-4 w-4 text-blu-electric" />
                <span>{dict.nav.dashboard}</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition xl:h-10 xl:w-10 ${
                  isDarkHero
                    ? 'text-blu-darkSecondary hover:bg-white/10 hover:text-rose-400'
                    : 'text-blu-inkSecondary hover:bg-blu-iceSubtle hover:text-rose-600'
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
                    ? 'text-blu-darkSecondary hover:text-white'
                    : 'text-blu-charcoal3 hover:text-blu-electric'
                }`}
              >
                {dict.nav.signIn}
              </Link>
              <Link
                href="/sign-up"
                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] xl:px-5 xl:py-2.5 xl:text-[15px] ${
                  isDarkHero
                    ? 'bg-blu-iceInk text-blu-charcoal hover:bg-white'
                    : 'bg-blu-electric text-white hover:bg-blu-electricHover'
                }`}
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
              className="whitespace-nowrap rounded-full bg-blu-electric px-4 py-2 text-sm font-semibold text-white lg:hidden"
            >
              {dict.nav.joinBlu}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition ${
              isDarkHero
                ? 'border border-white/15 bg-blu-charcoal3 text-white'
                : 'bg-blu-iceSubtle text-blu-ink'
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
          className={`max-h-[calc(100vh-76px)] overflow-y-auto overscroll-contain border-b px-6 py-6 backdrop-blur-2xl ${menuHiddenFrom} ${
            isDarkHero
              ? 'border-blu-sky/20 bg-blu-charcoal text-white'
              : 'border-blu-border bg-blu-surface text-blu-ink'
          }`}
        >
          <div className="mb-4">
            <LanguageSwitcher dark={isDarkHero} fullNames />
          </div>
          <div
            className={`flex flex-col divide-y ${
              isDarkHero ? 'divide-white/[0.08]' : 'divide-blu-border'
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
                        ? 'text-blu-sky'
                        : 'text-blu-electric'
                      : isDarkHero
                        ? 'text-white'
                        : 'text-blu-ink'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div
            className={`mt-6 flex flex-col gap-3 border-t pt-6 ${
              isDarkHero ? 'border-white/[0.1]' : 'border-blu-border'
            }`}
          >
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-blu-electric py-3.5 text-base font-semibold text-white"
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
                      : 'border-blu-borderStrong text-blu-ink'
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
                      : 'border-blu-borderStrong text-blu-ink'
                  }`}
                >
                  {dict.nav.signIn}
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-blu-electric py-3.5 text-base font-semibold text-white"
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
