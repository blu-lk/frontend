'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, Home, Layers, UserCircle2, Users } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';
import { useLocale, useT } from '@/lib/i18n';

/**
 * Native-feeling thumb-zone bottom navigation bar for mobile viewports (< lg).
 * Automatically yields on job/profile detail routes that render a dedicated sticky action bar.
 */
export function MobileBottomNav() {
  const tx = useT();
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const { dict, locale } = useLocale();
  const dashboardHref = getDashboardHomeForUser(user);

  const isDetailWithStickyBar =
    (pathname.startsWith('/jobs/') &&
      !pathname.startsWith('/jobs/category/') &&
      !pathname.startsWith('/jobs/location/')) ||
    (pathname.startsWith('/in/') && !pathname.endsWith('/card'));

  if (isDetailWithStickyBar) return null;

  const accountHref = !loading && user ? dashboardHref : '/sign-in';
  const accountLabel =
    !loading && user
      ? dict.mobileNav?.workspace || 'Workspace'
      : dict.mobileNav?.signIn || dict.nav.signIn;

  const items = [
    { href: '/', label: dict.mobileNav?.home || 'Home', icon: Home, match: (p: string) => p === '/' },
    {
      href: '/professionals',
      label: dict.mobileNav?.talent || dict.nav.professionals,
      icon: Users,
      match: (p: string) => p === '/professionals' || p.startsWith('/professionals/'),
    },
    { href: '/match', label: 'Match', icon: Layers, match: (p: string) => p === '/match' || p.startsWith('/match/') },
    {
      href: '/jobs',
      label: dict.mobileNav?.careers || dict.nav.opportunities,
      icon: Briefcase,
      match: (p: string) => p === '/jobs' || p.startsWith('/jobs/'),
    },
    {
      href: accountHref,
      label: accountLabel,
      icon: UserCircle2,
      match: (p: string) => p.startsWith('/dashboard') || p.startsWith('/employer'),
    },
  ];

  return (
    <nav
      aria-label={tx('Mobile bottom navigation')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-blu-border bg-white/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              // Tamil words are long, and five tabs leave about 75px each.
              className={`${locale === 'ta' ? 'px-px text-[9.5px] tracking-tight' : 'px-1 text-[11px]'} relative flex min-h-[58px] flex-col items-center justify-center gap-1 py-2 font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blu-electric ${
                active ? 'text-blu-electric' : 'text-blu-inkSecondary hover:text-blu-ink'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-blu-electric"
                />
              )}
              <Icon aria-hidden="true" className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
              <span className="max-w-full truncate">{tx(item.label)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
