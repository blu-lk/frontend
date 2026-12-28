'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useT } from '@/lib/i18n';
import { usePathname, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { LanguageSwitcher } from './LanguageSwitcher';
import { withNext } from '@/lib/safe-next';

const AUTH_ROUTES = ['/sign-in', '/sign-up', '/verify-email'];
const STANDALONE_WORKSPACE_ROUTES = ['/account', '/dashboard', '/employer', '/admin', '/onboarding'];

function AuthSwitchLink({ next }: { next: string | null }) {
  const tx = useT();
  const onSignIn = usePathname() === '/sign-in';
  return (
    <Link
      href={withNext(onSignIn ? '/sign-up' : '/sign-in', next)}
      className="text-sm font-semibold text-[#0055FF] transition hover:text-[#0044CC]"
    >
      {onSignIn ? tx('Join Blu') : tx('Sign in')}
    </Link>
  );
}

function AuthSwitchLinkWithNext() {
  return <AuthSwitchLink next={useSearchParams().get('next')} />;
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const tx = useT();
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
                alt={tx('Blu')}
                className="h-9 w-9 rounded-full object-contain"
              />
              <span className="font-display text-xl font-bold tracking-[-0.03em] text-[#111318]">
                {tx('Blu')}
              </span>
            </Link>

            <div className="flex items-center gap-2.5 sm:gap-4">
              <LanguageSwitcher />
              <Suspense fallback={<AuthSwitchLink next={null} />}>
                <AuthSwitchLinkWithNext />
              </Suspense>
              <Link
                href="/"
                className="hidden items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111318] transition hover:border-[#111318] hover:bg-[#F7F6F2] sm:inline-flex"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {tx('Back to Blu')}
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
