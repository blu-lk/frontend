'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { BluLogo } from '@/components/brand/BluLogo';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowUpRight,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import type { BluUser } from '@/types/blu';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  badge?: number;
  group?: string;
  href?: string;
}

interface DashboardShellProps {
  workspaceLabel?: string;
  brandBadge?: string;
  title: string;
  subtitle?: string;
  user: BluUser;
  navItems: DashboardNavItem[];
  activeId: string;
  onSelect?: (id: string) => void;
  onLogout: () => Promise<void> | void;
  topAction?: React.ReactNode;
  /** The admin console is English only, so it hides the language control. */
  showLanguage?: boolean;
  footerLinks?: { label: string; href: string; external?: boolean }[];
  children: React.ReactNode;
}

export function DashboardShell({
  workspaceLabel,
  brandBadge,
  title,
  subtitle,
  user,
  navItems,
  activeId,
  onSelect,
  onLogout,
  topAction,
  showLanguage = true,
  footerLinks = [
    { label: 'Discover Professionals', href: '/professionals' },
    { label: 'Blu Trade Toolkit', href: '/tools' },
    { label: 'Public Website', href: '/' },
  ],
  children,
}: DashboardShellProps) {
  const tx = useT();
  const resolvedLabel = workspaceLabel || brandBadge || 'Workspace';
  const [mobileOpen, setMobileOpen] = useState(false);

  const groups = Array.from(new Set(navItems.map((i) => i.group || 'Workspace')));
  const initials = (user.display_name || user.first_name || user.email || 'B')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-blu-charcoal text-white">
      {/* Top Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-blu-charcoal3 px-5">
        <Link href="/" className="flex flex-col justify-center">
          <BluLogo variant="horizontal" theme="dark" size="sm" />
          <div className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-blu-sky">
            {resolvedLabel}
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-blu-darkMuted hover:bg-blu-charcoal3 hover:text-white lg:hidden"
          aria-label={tx('Close sidebar')}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {groups.map((groupName) => {
          const items = navItems.filter((i) => (i.group || 'Workspace') === groupName);
          return (
            <div key={groupName}>
              <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-blu-darkMuted">
                {groupName}
              </div>
              <nav className="space-y-0.5">
                {items.map((item) => {
                  const active = activeId === item.id;
                  const cls = `flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-blu-electric text-white'
                      : 'text-blu-darkSecondary hover:bg-[#1C2029] hover:text-white'
                  }`;
                  const inner = (
                    <>
                      <span className="inline-flex items-center gap-3 min-w-0">
                        <item.icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-white' : 'text-blu-darkMuted'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof (item.count ?? item.badge) === 'number' && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                            active
                              ? 'bg-black/20 text-white'
                              : 'bg-[#1F242D] text-blu-darkMuted'
                          }`}
                        >
                          {item.count ?? item.badge}
                        </span>
                      )}
                    </>
                  );

                  if (item.href) {
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cls}
                      >
                        {inner}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelect?.(item.id);
                        setMobileOpen(false);
                      }}
                      className={cls}
                    >
                      {inner}
                    </button>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </div>

      {/* Bottom Quick Destinations + User Sign Out */}
      <div className="border-t border-blu-charcoal3 p-4 space-y-3">
        {showLanguage && (
          <div className="sm:hidden">
            <LanguageSwitcher dark />
          </div>
        )}
        <div className="space-y-1">
          {footerLinks.map((lnk) =>
            lnk.external ? (
              <a
                key={lnk.label}
                href={lnk.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-blu-darkMuted transition hover:bg-[#1C2029] hover:text-white"
              >
                <span>{lnk.label}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                key={lnk.label}
                href={lnk.href}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-blu-darkMuted transition hover:bg-[#1C2029] hover:text-white"
              >
                <span>{lnk.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )
          )}
        </div>

        <div className="space-y-2.5 rounded-xl border border-blu-charcoal3 bg-[#181B22] p-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blu-electric text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">
                {user.display_name || user.first_name || tx('Blu Member')}
              </div>
              <div className="truncate text-[11px] text-blu-darkMuted">{user.email}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onLogout();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-blu-iceInk transition-colors hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{tx('Sign out')}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-blu-warm text-blu-ink">
      {/* Fixed Architectural Left Sidebar (Desktop) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[272px] lg:flex-col">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-blu-charcoal/65 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-[280px] max-w-[85vw] flex-col shadow-2xl">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Stage */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[272px]">
        {/* Minimal Workspace Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-blu-border bg-white/95 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blu-border bg-white text-blu-ink lg:hidden"
              aria-label={tx('Open menu')}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold tracking-[-0.02em] text-blu-ink">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-blu-inkMuted sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3 whitespace-nowrap">
            {showLanguage && (
              <div className="hidden sm:block">
                <LanguageSwitcher />
              </div>
            )}
            {topAction}
            <button
              type="button"
              onClick={() => onLogout()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 text-xs font-semibold text-blu-inkSecondary transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tx('Sign out')}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 p-5 sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-[1200px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
