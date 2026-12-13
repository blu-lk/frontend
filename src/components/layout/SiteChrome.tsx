'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

const AUTH_ROUTES = ['/sign-in', '/sign-up', '/forgot-password'];
const STANDALONE_DASHBOARD_ROUTES = ['/account', '/dashboard', '/admin'];

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isStandaloneDashboard = STANDALONE_DASHBOARD_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`)
  );

  // Dashboards are dedicated full-viewport app shells with zero public website navbar or footer.
  if (isStandaloneDashboard) {
    return <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#111318]">{children}</div>;
  }

  const isAuth = AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));

  if (isAuth) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <header className="sticky top-0 z-50 h-20 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xl print:hidden">
          <div className="blu-container flex h-full items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3">
              <img
                src="/images/blu-logo.png"
                alt="Blu"
                className="h-10 w-10 rounded-full object-contain"
              />
              <span className="font-display text-2xl font-bold tracking-[-0.03em] text-[#111318]">
                Blu
              </span>
            </Link>

            <div className="flex items-center gap-4">
              {pathname === '/sign-in' ? (
                <Link
                  href="/sign-up"
                  className="text-sm font-semibold text-[#0055FF] transition hover:text-[#0044CC]"
                >
                  Create account
                </Link>
              ) : (
                <Link
                  href="/sign-in"
                  className="text-sm font-semibold text-[#0055FF] transition hover:text-[#0044CC]"
                >
                  Sign in
                </Link>
              )}
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111318] transition hover:border-[#111318] hover:bg-[#F7F6F2]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Blu
              </Link>
            </div>
          </div>
        </header>
        <main className="flex-1 flex flex-col">{children}</main>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
