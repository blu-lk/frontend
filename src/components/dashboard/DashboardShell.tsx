'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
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
    <div className="flex h-full flex-col bg-[#111318] text-white">
      {/* Top Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[#252830] px-5">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/images/blu-logo.png"
            alt={tx('Blu')}
            className="h-8 w-8 rounded-full object-contain ring-1 ring-white/15"
          />
          <div>
            <div className="font-display text-lg font-bold leading-none tracking-[-0.03em] text-white">
              {tx('Blu')}
            </div>
            <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#93B5FF]">
              {resolvedLabel}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-[#9CA3AF] hover:bg-[#252830] hover:text-white lg:hidden"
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
              <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
                {groupName}
              </div>
              <nav className="space-y-0.5">
                {items.map((item) => {
                  const active = activeId === item.id;
                  const cls = `flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[#0055FF] text-white'
                      : 'text-[#D1D5DB] hover:bg-[#1C2029] hover:text-white'
                  }`;
                  const inner = (
                    <>
                      <span className="inline-flex items-center gap-3 min-w-0">
                        <item.icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-white' : 'text-[#9CA3AF]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof (item.count ?? item.badge) === 'number' && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                            active
                              ? 'bg-black/20 text-white'
                              : 'bg-[#1F242D] text-[#9CA3AF]'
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
      <div className="border-t border-[#252830] p-4 space-y-3">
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
                className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#9CA3AF] transition hover:bg-[#1C2029] hover:text-white"
              >
                <span>{lnk.label}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                key={lnk.label}
                href={lnk.href}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#9CA3AF] transition hover:bg-[#1C2029] hover:text-white"
              >
                <span>{lnk.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )
          )}
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#252830] bg-[#181B22] p-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0055FF] text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">
                {user.display_name || user.first_name || tx('Blu Member')}
              </div>
              <div className="truncate text-[11px] text-[#9CA3AF]">{user.email}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onLogout()}
            title={tx('Sign out')}
            aria-label={tx('Sign out')}
            className="rounded-lg p-1.5 text-[#9CA3AF] transition hover:bg-rose-500/15 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F6F2] text-[#111318]">
      {/* Fixed Architectural Left Sidebar (Desktop) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[272px] lg:flex-col">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#111318]/65 backdrop-blur-sm"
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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white/95 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111318] lg:hidden"
              aria-label={tx('Open menu')}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold tracking-[-0.02em] text-[#111318]">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-[#6B7280] sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
            {showLanguage && (
              <div className="hidden sm:block">
                <LanguageSwitcher />
              </div>
            )}
            {topAction}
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
