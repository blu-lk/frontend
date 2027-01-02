'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  ChevronDown,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { BluMarkSvg } from '@/components/brand/BluLogo';
import type { BluUser } from '@/types/blu';

export interface AdminSubTabItem {
  id: string;
  label: string;
  badge?: number;
}

export interface AdminTopGroup {
  id: string;
  label: string;
  defaultTab: string;
  tabs: AdminSubTabItem[];
  badge?: number;
}

interface AdminBentoShellProps {
  user: BluUser;
  groups: AdminTopGroup[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
  totalPending: number;
  syncedLabel: string;
  onLogout: () => Promise<void> | void;
  children: React.ReactNode;
}

export function AdminBentoShell({
  user,
  groups,
  activeTab,
  onSelectTab,
  onRefresh,
  refreshing,
  totalPending,
  syncedLabel,
  onLogout,
  children,
}: AdminBentoShellProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const profileRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeGroup = useMemo(
    () => groups.find((g) => g.tabs.some((t) => t.id === activeTab)) || groups[0],
    [groups, activeTab]
  );

  const activeTabItem = useMemo(
    () => activeGroup?.tabs.find((t) => t.id === activeTab) || activeGroup?.tabs[0],
    [activeGroup, activeTab]
  );

  const allTabs = useMemo(
    () => groups.flatMap((g) => g.tabs.map((t) => ({ ...t, groupLabel: g.label }))),
    [groups]
  );

  const filteredTabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allTabs;
    return allTabs.filter(
      (t) => t.label.toLowerCase().includes(q) || t.groupLabel.toLowerCase().includes(q) || t.id.includes(q)
    );
  }, [allTabs, searchQuery]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setProfileMenuOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    function onDocClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [profileMenuOpen]);

  useEffect(() => {
    if (!statusNotice) return;
    const t = setTimeout(() => setStatusNotice(''), 3200);
    return () => clearTimeout(t);
  }, [statusNotice]);

  const initials = (user.display_name || user.first_name || user.email || 'AD')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#EEF0F3] p-3 text-blu-ink sm:p-5 lg:p-7">
      <div className="blu-bento-shell mx-auto max-w-[1400px] overflow-x-clip">
        {/* 1. TOP NAVIGATION BAR */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-blu-border/70 bg-white/65 px-5 pb-4 pt-5 backdrop-blur-sm sm:px-8">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="flex items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blu-charcoal to-blu-electric shadow-sm">
              <BluMarkSvg theme="dark" className="h-4 w-auto" />
              <span
                className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white"
                aria-hidden="true"
              />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span translate="no" className="font-display text-[17px] font-extrabold tracking-tight text-blu-ink">
                  BLU
                </span>
                <span className="rounded-md bg-blu-warm px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-blu-inkMuted">
                  Operations
                </span>
              </div>
            </div>
          </button>

          {/* Center Floating Horizontal Nav Pills */}
          <nav
            aria-label="Admin sections"
            className="blu-no-scrollbar order-3 flex w-full items-center gap-1 overflow-x-auto py-1 lg:order-2 lg:w-auto"
          >
            {groups.map((group) => {
              const isActive = activeGroup?.id === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => onSelectTab(group.defaultTab)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                    isActive
                      ? 'bg-blu-charcoal text-white shadow-sm'
                      : 'text-blu-inkSecondary hover:bg-blu-border/45 hover:text-blu-ink'
                  }`}
                >
                  <span>{group.label}</span>
                  {typeof group.badge === 'number' && group.badge > 0 && (
                    <span
                      className={`inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                        isActive ? 'bg-blu-electric text-white' : 'bg-blu-ice text-blu-electric'
                      }`}
                    >
                      {group.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Utility Controls & Admin Profile Dropdown */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              title="Quick Jump (⌘K)"
              aria-label="Quick search admin sections"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-blu-border bg-white text-blu-inkSecondary shadow-sm transition-[border-color,color,transform] duration-150 hover:border-blu-borderStrong hover:text-blu-ink active:scale-[0.95] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="Refresh Live Data"
              aria-label="Refresh live admin metrics"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-blu-border bg-white text-blu-inkSecondary shadow-sm transition-[border-color,color,transform] duration-150 hover:border-blu-borderStrong hover:text-blu-ink active:scale-[0.95] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusNotice(
                  totalPending === 0
                    ? 'Live Production · Sri Lanka: All moderation queues are clear.'
                    : `Live Production · Sri Lanka: ${totalPending} moderation item${totalPending === 1 ? '' : 's'} pending review.`
                )
              }
              title="Live Production Status"
              aria-label="Live production queue status"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-blu-border bg-white text-blu-inkSecondary shadow-sm transition-[border-color,color,transform] duration-150 hover:border-blu-borderStrong hover:text-blu-ink active:scale-[0.95] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span
                className={`absolute right-2 top-2 h-2 w-2 rounded-full ring-2 ring-white ${
                  totalPending > 0 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                aria-hidden="true"
              />
            </button>

            {/* Admin Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-blu-border bg-white py-1 pl-1 pr-2.5 shadow-sm transition-[border-color,transform] duration-150 hover:border-blu-borderStrong active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blu-electric to-blu-charcoal text-[11px] font-bold text-white">
                  {initials}
                </span>
                <span className="hidden text-xs font-semibold text-blu-ink sm:inline">
                  {user.first_name || 'Admin'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-blu-inkMuted" aria-hidden="true" />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="blu-popover-enter absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-blu-border bg-white py-2 shadow-blu-elevated"
                >
                  <div className="border-b border-blu-border/70 px-4 py-2.5">
                    <p className="truncate text-[13px] font-semibold text-blu-ink">
                      {user.display_name || 'BLU Administrator'}
                    </p>
                    <p className="truncate text-[11px] text-blu-inkMuted">{user.email}</p>
                  </div>
                  <div className="py-1.5">
                    {[
                      { label: 'Discover Professionals', href: '/professionals' },
                      { label: 'Blu Trade Toolkit', href: '/tools' },
                      { label: 'Public Website (blu.lk)', href: '/' },
                    ].map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-2 text-[12.5px] font-medium text-blu-inkSecondary transition-colors hover:bg-blu-warm hover:text-blu-ink"
                      >
                        <span>{link.label}</span>
                        <span className="text-[11px] text-blu-inkMuted" aria-hidden="true">↗</span>
                      </Link>
                    ))}
                  </div>
                  <div className="border-t border-blu-border/70 px-2 pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* 2. MAIN WORKSPACE STAGE */}
        <main className="px-5 py-6 sm:px-8">
          {/* Page Header Bar */}
          <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-[26px] font-extrabold tracking-[-0.03em] text-blu-ink sm:text-[30px]">
                {activeTabItem?.label || 'Command Overview'}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3 py-1.5 text-[11.5px] font-semibold text-blu-inkSecondary shadow-sm">
                <span
                  className={`h-2 w-2 rounded-full ${totalPending > 0 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  aria-hidden="true"
                />
                <span>Live Production · Sri Lanka</span>
              </span>
              <span className="hidden text-[11.5px] text-blu-inkMuted sm:inline">{syncedLabel}</span>
            </div>

            {/* Compact Pill Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectTab('users')}
                className="rounded-full border border-blu-border bg-white px-3.5 py-2 text-[12.5px] font-semibold text-blu-inkSecondary shadow-sm transition-[border-color,background-color,color,transform] duration-150 hover:border-blu-borderStrong hover:bg-blu-warm hover:text-blu-ink active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
              >
                Manage Users
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('hardware')}
                className="rounded-full border border-blu-border bg-white px-3.5 py-2 text-[12.5px] font-semibold text-blu-inkSecondary shadow-sm transition-[border-color,background-color,color,transform] duration-150 hover:border-blu-borderStrong hover:bg-blu-warm hover:text-blu-ink active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
              >
                Hardware Stores
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('blogs')}
                className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-[background-color,transform] duration-150 hover:bg-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Write Journal Article
              </button>
            </div>
          </div>

          {/* Secondary Sub-Section Pill Bar (keeps ALL 20 live CRUD sections 1 tap away) */}
          {activeGroup && activeGroup.tabs.length > 1 && (
            <div
              role="tablist"
              aria-label={`${activeGroup.label} subsections`}
              className="blu-no-scrollbar mb-6 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-blu-border/80 bg-white p-1.5 shadow-sm"
            >
              {activeGroup.tabs.map((sub) => {
                const selected = sub.id === activeTab;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectTab(sub.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                      selected
                        ? 'bg-blu-electric text-white shadow-sm'
                        : 'text-blu-inkSecondary hover:bg-blu-warm hover:text-blu-ink'
                    }`}
                  >
                    <span>{sub.label}</span>
                    {typeof sub.badge === 'number' && sub.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                          selected ? 'bg-white/20 text-white' : 'bg-blu-ice text-blu-electric'
                        }`}
                      >
                        {sub.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {children}
        </main>
      </div>

      {/* Quick Search / Command Modal (⌘K) */}
      {searchOpen && (
        <div
          className="blu-modal-backdrop fixed inset-0 z-50 flex items-start justify-center bg-blu-charcoal/40 p-4 pt-20 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick jump to admin section"
            className="blu-modal-surface w-full max-w-md overflow-hidden rounded-3xl border border-blu-border bg-white shadow-blu-elevated"
          >
            <div className="flex items-center gap-2.5 border-b border-blu-border/70 p-4">
              <Search className="h-4 w-4 text-blu-inkMuted" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to queues, users, hardware, blogs, audit…"
                className="flex-1 bg-transparent text-[13.5px] text-blu-ink placeholder:text-blu-inkMuted focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close quick jump"
                onClick={() => setSearchOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blu-warm text-blu-inkMuted hover:text-blu-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2.5">
              {filteredTabs.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-blu-inkMuted">
                  No matching admin sections.
                </p>
              ) : (
                filteredTabs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-blu-ink transition-colors hover:bg-blu-warm"
                  >
                    <span>
                      {item.label}{' '}
                      <span className="text-[11px] font-normal text-blu-inkMuted">
                        · {item.groupLabel}
                      </span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="rounded-full bg-blu-ice px-2 py-0.5 text-[11px] font-bold tabular-nums text-blu-electric">
                        {item.badge} pending
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Floating Status Toast */}
      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="blu-popover-enter fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-blu-charcoal px-4 py-3 text-[12.5px] font-medium text-white shadow-blu-elevated"
        >
          <span
            className={`h-2 w-2 rounded-full ${totalPending > 0 ? 'bg-amber-400' : 'bg-emerald-400'}`}
            aria-hidden="true"
          />
          <span>{statusNotice}</span>
        </div>
      )}
    </div>
  );
}
