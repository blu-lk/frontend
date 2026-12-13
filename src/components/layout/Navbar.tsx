'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';

const navLinks = [
  { href: '/services', label: 'Services' },
  { href: '/categories', label: 'Categories' },
  { href: '/blog', label: 'Journal' },
  { href: '/tools', label: 'Tools' },
  { href: '/partner', label: 'Partner' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = getDashboardHomeForUser(user);

  return (
    <header className="sticky top-0 z-50 h-[68px] border-b border-black/[0.06] bg-white/75 text-[#1D1D1F] backdrop-blur-2xl backdrop-saturate-[180%] transition-colors print:hidden">
      <div className="blu-container flex h-full items-center justify-between gap-6">
        {/* Official Brand Mark + Capitalized Blu */}
        <Link href="/" className="group flex items-center gap-2.5 shrink-0">
          <img
            src="/images/blu-logo.png"
            alt="Blu"
            className="h-9 w-9 rounded-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-display text-[21px] font-bold tracking-[-0.035em] text-[#1D1D1F]">
            Blu
          </span>
        </Link>

        {/* Whisper-Quiet Apple-Style Navigation */}
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[13.5px] font-medium transition-colors ${
                  active ? 'text-[#0055FF]' : 'text-[#1D1D1F]/75 hover:text-[#1D1D1F]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Minimal Right Actions */}
        <div className="hidden items-center gap-3 lg:flex shrink-0">
          {!loading && user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F7] px-4 py-2 text-[13px] font-semibold text-[#1D1D1F] transition hover:bg-[#E8E8ED]"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[#0055FF]" />
                <span>Dashboard</span>
              </Link>
              <button
                onClick={() => logout()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#6E6E73] transition hover:bg-[#F5F5F7] hover:text-rose-600"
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
                className="px-3 py-1.5 text-[13.5px] font-medium text-[#1D1D1F]/80 transition hover:text-[#1D1D1F]"
              >
                Sign in
              </Link>
              <Link
                href="/services"
                className="rounded-full bg-[#0055FF] px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#0044CC]"
              >
                Find a service
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-black/[0.08] bg-white/95 px-6 py-6 backdrop-blur-2xl lg:hidden">
          <div className="flex flex-col divide-y divide-[#F5F5F7]">
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-3.5 text-base font-medium ${
                    active ? 'text-[#0055FF]' : 'text-[#1D1D1F]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-5 flex flex-col gap-2.5 border-t border-[#E5E5EA] pt-5">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="blu-btn-dark w-full"
                >
                  Open Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="blu-btn-outline w-full"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className="blu-btn-outline w-full"
                >
                  Sign in
                </Link>
                <Link
                  href="/services"
                  onClick={() => setMobileOpen(false)}
                  className="blu-btn-primary w-full"
                >
                  Find a service
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
