'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';

const AUTH_ROUTES = ['/sign-in', '/sign-up', '/forgot-password'];
const STANDALONE_WORKSPACE_ROUTES = ['/account', '/dashboard', '/employer', '/admin', '/onboarding'];

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isStandaloneWorkspace = STANDALONE_WORKSPACE_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`)
  );

  // Dashboards and onboarding are dedicated full-viewport app shells with zero public navbar/footer.
  if (isStandaloneWorkspace) {
    return <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#111318]">{children}</div>;
  }

  // Digital Blu Card views render in a clean minimal standalone canvas for QR & mobile sharing.
  if (pathname.startsWith('/in/') && pathname.endsWith('/card')) {
    return <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#111318]">{children}</div>;
  }

  const isAuth = AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));

  if (isAuth) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <header className="sticky top-0 z-50 h-[68px] border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xl print:hidden">
          <div className="blu-container flex h-full items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <img
                src="/images/blu-logo.png"
                alt="Blu"
                className="h-9 w-9 rounded-full object-contain"
              />
              <span className="font-display text-xl font-bold tracking-[-0.03em] text-[#111318]">
                Blu
              </span>
            </Link>

            <div className="flex items-center gap-4">
              {pathname === '/sign-in' ? (
                <Link
                  href="/sign-up"
                  className="text-sm font-semibold text-[#0055FF] transition hover:text-[#0044CC]"
                >
                  Join Blu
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111318] transition hover:border-[#111318] hover:bg-[#F7F6F2]"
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
    <div className="flex min-h-screen flex-col pb-[62px] lg:pb-0">
      <Navbar />
      <main id="blu-main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
