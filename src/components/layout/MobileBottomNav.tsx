'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, Home, UserCircle2, Users } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';

/**
 * Native-feeling thumb-zone bottom navigation bar for mobile viewports (< lg).
 * Automatically yields on job/profile detail routes that render a dedicated sticky action bar.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const dashboardHref = getDashboardHomeForUser(user);

  const isDetailWithStickyBar =
    (pathname.startsWith('/jobs/') &&
      !pathname.startsWith('/jobs/category/') &&
      !pathname.startsWith('/jobs/location/')) ||
    (pathname.startsWith('/in/') && !pathname.endsWith('/card'));

  if (isDetailWithStickyBar) return null;

  const accountHref = !loading && user ? dashboardHref : '/sign-in';
  const accountLabel = !loading && user ? 'Workspace' : 'Sign In';

  const items = [
    { href: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
    {
      href: '/professionals',
      label: 'Talent',
      icon: Users,
      match: (p: string) => p === '/professionals' || p.startsWith('/professionals/'),
    },
    {
      href: '/jobs',
      label: 'Careers',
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
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-blu-border bg-white/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 px-2 py-2 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blu-electric ${
                active ? 'text-blu-electric' : 'text-blu-inkSecondary hover:text-blu-ink'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
