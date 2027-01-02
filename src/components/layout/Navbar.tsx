'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';
import { BLU_FEATURES } from '@/lib/features';
import { useLocale } from '@/lib/i18n';
import { BluLogo } from '@/components/brand/BluLogo';

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const { dict, locale, tx } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer cleanly on route navigation or Escape key
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const dashboardHref = getDashboardHomeForUser(user);
  const isDarkHero =
    pathname === '/' ||
    pathname === '/professionals' ||
    pathname === '/match' ||
    pathname === '/jobs' ||
    pathname === '/companies' ||
    pathname === '/hardware' ||
    pathname === '/blog' ||
    pathname.startsWith('/blog/') ||
    (pathname.startsWith('/jobs/') &&
      !pathname.startsWith('/jobs/category/') &&
      !pathname.startsWith('/jobs/location/'));

  // Keep secondary utility links tucked into the menu drawer until xl (1280px+) so
  // Hardware and Journal never collide with the language switcher on smaller laptops.
  const utilityClass = { en: 'hidden xl:inline-block', si: 'hidden 2xl:inline-block', ta: 'hidden' }[locale];
  // Contact is also in the footer and menu drawer, so it joins the bar at 2xl.
  const contactClass = locale === 'ta' ? 'hidden' : 'hidden 2xl:inline-block';
  const menuHiddenFrom = { en: 'xl:hidden', si: '2xl:hidden', ta: '' }[locale];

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
          className="hidden min-w-0 flex-1 items-center justify-center gap-3 overflow-hidden px-2 xl:gap-4 2xl:gap-5 lg:flex"
          aria-label={tx('Main navigation')}
        >
          {primaryNavLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`relative whitespace-nowrap rounded-md px-1 py-1.5 text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky xl:text-[14px] ${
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
                {active && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-1 -bottom-0.5 h-[2px] rounded-full ${
                      isDarkHero ? 'bg-blu-sky' : 'bg-blu-electric'
                    }`}
                  />
                )}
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
                aria-current={active ? 'page' : undefined}
                className={`${link.href === '/contact' ? contactClass : utilityClass} relative whitespace-nowrap rounded-md px-1 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky xl:text-[14px] ${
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
                {active && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-1 -bottom-0.5 h-[2px] rounded-full ${
                      isDarkHero ? 'bg-blu-sky' : 'bg-blu-electric'
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {!loading && user ? (
            <>
              <Link
                href={dashboardHref}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors duration-150 xl:px-4 xl:text-[13.5px] ${
                  isDarkHero
                    ? 'border border-white/15 bg-blu-charcoal3 text-white hover:border-white/30'
                    : 'bg-blu-iceSubtle text-blu-ink hover:bg-blu-border'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-blu-electric" aria-hidden="true" />
                <span>{dict.nav.dashboard}</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-[13px] font-semibold transition-colors duration-150 xl:px-3.5 xl:text-[13.5px] ${
                  isDarkHero
                    ? 'border-white/20 bg-white/[0.06] text-blu-iceInk hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200'
                    : 'border-blu-borderStrong bg-white text-blu-inkSecondary hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700'
                }`}
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.nav.signOut || tx('Sign out')}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={`whitespace-nowrap px-2 py-2 text-[13px] font-semibold transition-colors duration-150 xl:text-[14px] ${
                  isDarkHero
                    ? 'text-blu-darkSecondary hover:text-white'
                    : 'text-blu-charcoal3 hover:text-blu-electric'
                }`}
              >
                {dict.nav.signIn}
              </Link>
              <Link
                href="/sign-up"
                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] xl:px-4 xl:py-2 xl:text-[14px] ${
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
              className="whitespace-nowrap rounded-full bg-blu-electric px-4 py-2 text-sm font-semibold text-white transition-[background-color,transform] duration-150 active:scale-[0.97] hover:bg-blu-electricHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky lg:hidden"
            >
              {dict.nav.joinBlu}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-[background-color,transform] duration-150 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky ${
              isDarkHero
                ? 'border border-white/15 bg-blu-charcoal3 text-white hover:border-white/30'
                : 'bg-blu-iceSubtle text-blu-ink hover:bg-blu-border'
            }`}
            aria-label={mobileOpen ? tx('Close navigation menu') : tx('Open navigation menu')}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={`blu-drawer-menu max-h-[calc(100vh-76px)] overflow-y-auto overscroll-contain border-b px-6 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] backdrop-blur-2xl ${menuHiddenFrom} ${
            isDarkHero
              ? 'border-blu-sky/20 bg-blu-charcoal text-white'
              : 'border-blu-border bg-blu-surface text-blu-ink'
          }`}
        >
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
                  className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border py-3.5 text-base font-semibold ${
                    isDarkHero
                      ? 'border-white/20 text-white hover:border-rose-400/50 hover:text-rose-200'
                      : 'border-blu-borderStrong text-blu-ink hover:border-rose-300 hover:text-rose-700'
                  }`}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.nav.signOut || tx('Sign out')}</span>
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
