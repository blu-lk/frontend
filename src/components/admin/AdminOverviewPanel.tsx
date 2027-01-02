'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { AdminWeeklyReport } from '@/components/admin/AdminWeeklyReport';

export interface AdminOverviewMetrics {
  published_profiles: number;
  total_profiles: number;
  restricted_profiles: number;
  published_projects: number;
  pending_kyc_documents: number;
  pending_blogs?: number;
  pending_company_verifications?: number;
  verified_companies?: number;
  open_opportunities?: number;
  suspended_companies?: number;
  pending_qualifications: number;
  open_reports: number;
  new_employer_inquiries: number;
  pending_hardware_stores?: number;
  approved_hardware_stores?: number;
  new_open_source_requests?: number;
}

export interface AdminInsightsPayload {
  summary: {
    total_users: number;
    new_users_7d: number;
    suspended_users: number;
    published_blogs: number;
    draft_blogs: number;
    newsletter_subscribers: number;
    unread_contact_messages: number;
    saved_tool_items: number;
    active_trade_categories: number;
    active_skills: number;
  };
  breakdowns: {
    profiles_by_district: { label: string; count: number }[];
    profiles_by_trade: { label: string; count: number }[];
    hardware_by_district: { label: string; count: number }[];
  };
  recent_users: {
    id: number;
    name: string;
    email: string;
    user_type: string;
    account_intent?: string | null;
    status: number;
    is_admin?: boolean;
    created_at?: string | null;
  }[];
}

interface WeeklyPoint {
  starts_on: string;
  workers_contacted: number;
}

const QUICK_COMMANDS: { cmd: string; tab: string }[] = [
  { cmd: '/newsletter', tab: 'newsletter' },
  { cmd: '/kyc-reviews', tab: 'kyc' },
  { cmd: '/hardware-stores', tab: 'hardware' },
  { cmd: '/write-article', tab: 'blogs' },
  { cmd: '/tool-requests', tab: 'opensource' },
];

export function AdminOverviewPanel({
  metrics,
  insights,
  onNavigate,
  currentAdminId,
  mutatingKey,
  onToggleRecentUserStatus,
  onDeleteRecentUser,
}: {
  metrics: AdminOverviewMetrics | null;
  insights: AdminInsightsPayload | null;
  onNavigate: (tab: string) => void;
  currentAdminId?: number;
  mutatingKey?: string | null;
  onToggleRecentUserStatus?: (u: AdminInsightsPayload['recent_users'][number]) => void;
  onDeleteRecentUser?: (u: AdminInsightsPayload['recent_users'][number]) => void;
}) {
  const [activeFunnelIdx, setActiveFunnelIdx] = useState(0);
  const [commandInput, setCommandInput] = useState('');
  const [activeCmdPill, setActiveCmdPill] = useState('/hardware-stores');
  const [insightSlide, setInsightSlide] = useState(0);
  const [showFullWeeklyTable, setShowFullWeeklyTable] = useState(false);
  const [weeklySeries, setWeeklySeries] = useState<WeeklyPoint[]>([]);

  useEffect(() => {
    let active = true;
    apiFetch<{ weeks?: WeeklyPoint[] }>('/api/v1/admin/weekly-report')
      .then((res) => {
        if (active && Array.isArray(res.weeks)) {
          setWeeklySeries(res.weeks.slice(0, 6).reverse());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const approvedStores = metrics?.approved_hardware_stores ?? 0;
  const pendingStores = metrics?.pending_hardware_stores ?? 0;
  const totalUsers = insights?.summary.total_users ?? metrics?.total_profiles ?? 0;
  const newUsers7d = insights?.summary.new_users_7d ?? 0;
  const publishedBlogs = insights?.summary.published_blogs ?? 0;
  const draftBlogs = insights?.summary.draft_blogs ?? 0;
  const totalProfiles = metrics?.total_profiles ?? 0;
  const publishedProfiles = metrics?.published_profiles ?? 0;
  const verifiedCompanies = metrics?.verified_companies ?? 0;
  const openOpps = metrics?.open_opportunities ?? 0;

  const funnelCols = [
    {
      label: 'Approved Stores',
      value: approvedStores,
      main: `${approvedStores} approved stores`,
      sub: `${pendingStores} awaiting review`,
      delta: pendingStores === 0 ? 'Clear' : `${pendingStores} pending`,
      tab: 'hardware',
    },
    {
      label: 'Accounts',
      value: totalUsers,
      main: `${totalUsers} registered accounts`,
      sub: `+${newUsers7d} in last 7 days`,
      delta: 'Active',
      tab: 'users',
    },
    {
      label: 'Journal Posts',
      value: publishedBlogs,
      main: `${publishedBlogs} published articles`,
      sub: `${draftBlogs} drafts saved`,
      delta: 'SEO live',
      tab: 'blogs',
    },
    {
      label: 'Profiles',
      value: totalProfiles,
      main: `${totalProfiles} profiles created`,
      sub: `${publishedProfiles} published live`,
      delta: publishedProfiles > 0 ? 'Live' : 'Ready',
      tab: 'profiles',
    },
    {
      label: 'Companies',
      value: verifiedCompanies,
      main: `${verifiedCompanies} verified companies`,
      sub: `${openOpps} open job listings`,
      delta: openOpps > 0 ? `${openOpps} roles` : 'Ready',
      tab: 'companies',
    },
  ];

  // Visual bar heights stepped proportionally on a log curve so both 476 and 1 read clearly
  const maxLog = Math.max(...funnelCols.map((c) => Math.log10(c.value + 1.5)), 1);
  const barHeights = funnelCols.map((c) =>
    Math.max(24, Math.round((Math.log10(c.value + 1.5) / maxLog) * 150))
  );

  const queues = [
    { tab: 'kyc', name: 'Identity KYC Reviews', count: metrics?.pending_kyc_documents ?? 0 },
    { tab: 'qualifications', name: 'NVQ / Trade Credentials', count: metrics?.pending_qualifications ?? 0 },
    { tab: 'companies', name: 'Company BR Reviews', count: metrics?.pending_company_verifications ?? 0 },
    { tab: 'blogs', name: 'Blogs by Workers', count: metrics?.pending_blogs ?? 0 },
    { tab: 'hardware', name: 'Hardware Store Submissions', count: pendingStores },
    { tab: 'opensource', name: 'Open Source Requests', count: metrics?.new_open_source_requests ?? 0 },
    { tab: 'audience', name: 'Unread Contact Messages', count: insights?.summary.unread_contact_messages ?? 0 },
    { tab: 'reports', name: 'Open Content Reports', count: metrics?.open_reports ?? 0 },
  ];

  const totalPending = queues.reduce((sum, q) => sum + q.count, 0);
  const clearQueuesCount = queues.filter((q) => q.count === 0).length;
  const clearPercent = Math.round((clearQueuesCount / queues.length) * 100);

  const topHardwareDistricts = (insights?.breakdowns.hardware_by_district || []).slice(0, 3);
  const topHardwareMax = Math.max(...topHardwareDistricts.map((d) => d.count), 1);
  const topDistrict = insights?.breakdowns.profiles_by_district?.[0];
  const topTrade = insights?.breakdowns.profiles_by_trade?.[0];

  const insightSlides = [
    {
      badge: 'Moderation Status',
      stat: `${clearPercent}%`,
      title:
        totalPending === 0
          ? 'All moderation queues are clear.'
          : `${totalPending} moderation ${totalPending === 1 ? 'item needs' : 'items need'} review.`,
      desc: 'KYC Reviews, NVQ Credentials, Company BR, Hardware Stores, Open Source Requests, and Reports synced live.',
    },
    {
      badge: 'Published Talent Map',
      stat: String(totalProfiles),
      title: topDistrict
        ? `${topDistrict.label} District · ${topTrade?.label || 'Skilled Trades'}`
        : 'Talent Directory Ready Across 25 Districts',
      desc: `${publishedProfiles} public profiles published live out of ${totalProfiles} profiles created across Sri Lanka.`,
    },
    {
      badge: 'Open Source & Toolkit',
      stat: String(insights?.summary.active_trade_categories ?? 15),
      title: `${insights?.summary.active_trade_categories ?? 15} trades · ${insights?.summary.active_skills ?? 54} skills mapped.`,
      desc: `${approvedStores} hardware stores active across Sri Lanka with ${metrics?.new_open_source_requests ?? 0} community tool requests.`,
    },
  ];

  const activeSlide = insightSlides[insightSlide] || insightSlides[0];

  // Weekly stepped chart geometry derived from real weekly-report points
  const chartPoints =
    weeklySeries.length >= 2
      ? weeklySeries
      : [
          { starts_on: 'W1', workers_contacted: 0 },
          { starts_on: 'W2', workers_contacted: 0 },
          { starts_on: 'W3', workers_contacted: 0 },
          { starts_on: 'W4', workers_contacted: 0 },
          { starts_on: 'W5', workers_contacted: 0 },
          { starts_on: 'Now', workers_contacted: 0 },
        ];
  const maxWeekly = Math.max(...chartPoints.map((w) => w.workers_contacted), 1);
  const currentWeekContacted = chartPoints[chartPoints.length - 1]?.workers_contacted ?? 0;
  const lastWeekContacted = chartPoints[chartPoints.length - 2]?.workers_contacted ?? 0;
  const stepWidth = 224 / chartPoints.length;
  const steppedLine = chartPoints
    .map((pt, i) => {
      const x1 = 8 + i * stepWidth;
      const x2 = 8 + (i + 1) * stepWidth;
      const y = 112 - Math.round((pt.workers_contacted / maxWeekly) * 68);
      return i === 0 ? `M ${x1} ${y} H ${x2}` : `V ${y} H ${x2}`;
    })
    .join(' ');
  const steppedArea = `${steppedLine} V 126 H 8 Z`;

  function runCommand(cmdRaw: string) {
    const clean = cmdRaw.trim().toLowerCase();
    setActiveCmdPill(clean.startsWith('/') ? clean : `/${clean}`);
    if (clean.includes('news') || clean.includes('mail') || clean.includes('camp')) onNavigate('newsletter');
    else if (clean.includes('kyc') || clean.includes('verif')) onNavigate('kyc');
    else if (clean.includes('hw') || clean.includes('hardware') || clean.includes('store')) onNavigate('hardware');
    else if (clean.includes('article') || clean.includes('blog') || clean.includes('journal')) onNavigate('blogs');
    else if (clean.includes('user') || clean.includes('account')) onNavigate('users');
    else if (clean.includes('tool') || clean.includes('open')) onNavigate('opensource');
    else if (clean.includes('audit')) onNavigate('audit');
    else if (clean.includes('comp')) onNavigate('companies');
    else if (clean.includes('match')) onNavigate('match');
    else onNavigate('overview');
  }

  function handleCommandSubmit(e: React.FormEvent) {
    e.preventDefault();
    runCommand(commandInput || activeCmdPill);
    setCommandInput('');
  }

  // Dot-matrix visual bars scaled cleanly to counts
  const accDots = [1, 2, 1, 2, 3, 4, Math.min(5, Math.max(1, newUsers7d + 1)), 2, 1, 2, 1, 2];
  const journalDots = [1, 1, 2, 3, 2, 4, 3, 2, 1, 3, 2, Math.min(5, Math.max(1, Math.ceil(publishedBlogs / 4)))];

  const activeCol = funnelCols[activeFunnelIdx] || funnelCols[0];

  return (
    <div className="space-y-5">
      {/* ROW 1: ASYMMETRIC 8/4 BENTO GRID */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT HERO CARD: Ecosystem Overview Stepped Hatched-Gradient Funnel */}
        <div className="blu-bento-card flex flex-col justify-between overflow-hidden lg:col-span-8">
          <div className="p-6 pb-0">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[17px] font-bold text-blu-ink">
                  Ecosystem Overview
                </h2>
                <p className="mt-0.5 text-[12px] text-blu-inkMuted">
                  Live directory, accounts, publishing &amp; verification funnel
                </p>
              </div>
              <span className="hidden rounded-full border border-blu-border bg-blu-warm px-3 py-1 text-[11px] font-semibold text-blu-inkSecondary sm:inline-flex">
                {activeCol.main} · {activeCol.sub}
              </span>
            </div>

            {/* 5-Column Stepped Vertical Bar Chart */}
            <div className="grid h-[220px] grid-cols-5 items-end divide-x divide-blu-border/60 pt-2 sm:h-[240px]">
              {funnelCols.map((col, idx) => {
                const active = idx === activeFunnelIdx;
                return (
                  <button
                    key={col.label}
                    type="button"
                    onMouseEnter={() => setActiveFunnelIdx(idx)}
                    onFocus={() => setActiveFunnelIdx(idx)}
                    onClick={() => onNavigate(col.tab)}
                    className="group relative flex h-full flex-col justify-between px-2 pt-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blu-electric sm:px-3"
                  >
                    <div
                      className={`blu-funnel-spotlight pointer-events-none absolute inset-0 rounded-t-xl transition-opacity duration-200 ${
                        active ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div className="relative z-10 min-w-0">
                      <p className="truncate text-[11px] font-semibold text-blu-inkMuted group-hover:text-blu-inkSecondary">
                        {col.label}
                      </p>
                      <p
                        className={`mt-0.5 font-display text-[20px] font-extrabold tabular-nums transition-colors duration-150 sm:text-[24px] ${
                          active ? 'text-blu-ink' : 'text-blu-inkMuted/75 group-hover:text-blu-ink'
                        }`}
                      >
                        {col.value}
                      </p>
                    </div>
                    <div className="relative z-10 flex w-full flex-col items-center">
                      <div
                        className={`mb-1.5 h-1 w-6 rounded-full transition-colors ${
                          active ? 'bg-blu-electric' : 'bg-blu-sky/70'
                        }`}
                      />
                      <div
                        className={`w-full ${
                          active ? 'blu-hatched-blue-bar-active' : 'blu-hatched-blue-bar'
                        }`}
                        style={{ height: `${barHeights[idx]}px` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Embedded Frosted Quick Command / Explorer Bar */}
          <div className="blu-explorer-strip px-5 py-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-blu-ink">
                <Sparkles className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                <span>What would you like to manage next?</span>
              </div>
              <div className="hidden flex-wrap items-center gap-1.5 sm:flex">
                {QUICK_COMMANDS.map((item) => (
                  <button
                    key={item.cmd}
                    type="button"
                    onClick={() => runCommand(item.cmd)}
                    className="blu-cmd-chip"
                  >
                    {item.cmd}
                  </button>
                ))}
              </div>
            </div>
            <form
              onSubmit={handleCommandSubmit}
              className="flex items-center gap-2 rounded-xl border border-blu-border bg-white px-3.5 py-2 shadow-sm transition-[border-color] duration-150 focus-within:border-blu-electric"
            >
              <span className="hidden text-[12.5px] text-blu-inkMuted sm:inline">Jump to</span>
              <span className="blu-cmd-chip">{activeCmdPill}</span>
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="Type /kyc-reviews, /users, /hardware-stores, /write-article…"
                aria-label="Run admin quick jump command"
                className="min-w-0 flex-1 bg-transparent text-[12.5px] text-blu-ink placeholder:text-blu-inkMuted focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-blu-charcoal px-3 py-1 text-[11px] font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electric active:scale-[0.97]"
              >
                Run
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT CARD: Supply Network (Hardware Stores by District) */}
        <div className="blu-bento-card flex flex-col justify-between p-6 lg:col-span-4">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[17px] font-bold text-blu-ink">Supply Network</h2>
              <button
                type="button"
                onClick={() => onNavigate('hardware')}
                className="rounded-full border border-blu-border px-3 py-1 text-[11px] font-semibold text-blu-inkSecondary transition-colors hover:border-blu-electric hover:text-blu-electric"
              >
                Manage →
              </button>
            </div>

            <div className="mb-6 flex items-baseline gap-3">
              <span className="font-display text-[44px] font-extrabold leading-none tracking-tight text-blu-ink tabular-nums">
                {approvedStores}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold tabular-nums ${
                  pendingStores > 0
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-emerald-200/80 bg-emerald-50 text-emerald-700'
                }`}
              >
                <span className="text-[9px]" aria-hidden="true">▲</span> {pendingStores} awaiting
              </span>
            </div>

            <div className="mb-5 h-px bg-blu-border/70" />

            <div className="space-y-4">
              {topHardwareDistricts.length === 0 ? (
                <p className="text-xs text-blu-inkMuted">
                  No district distribution yet. Approve or import hardware stores to populate.
                </p>
              ) : (
                topHardwareDistricts.map((row, idx) => {
                  const barCls =
                    idx === 0
                      ? 'blu-striped-bar-mint'
                      : idx === 1
                        ? 'blu-striped-bar-blue'
                        : 'blu-striped-bar-rose';
                  const pct = Math.max(18, Math.round((row.count / topHardwareMax) * 92));
                  return (
                    <div key={row.label}>
                      <div className="mb-1.5 flex items-center justify-between text-[13px]">
                        <span className="font-medium text-blu-inkSecondary">{row.label}</span>
                        <span className="font-bold tabular-nums text-blu-ink">{row.count}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-blu-warm">
                        <div className={`${barCls} h-full rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-blu-border/70 pt-3.5 text-[11.5px] text-blu-inkMuted">
            <span>Hardware Stores by District</span>
            <span className="font-semibold text-blu-inkSecondary">25 districts covered</span>
          </div>
        </div>
      </div>

      {/* ROW 2: 3-COLUMN BENTO GRID (Weekly Report + Stacked Dot-Matrix + Mesh Gradient Insights) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
        {/* LEFT CARD: Weekly Report Stepped Pink Line Chart */}
        <div className="blu-bento-card flex flex-col justify-between p-6 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-[16px] font-bold text-blu-ink">Weekly Report</h2>
            <button
              type="button"
              onClick={() => setShowFullWeeklyTable((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-blu-border px-2.5 py-1 text-[11px] font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-electric"
            >
              {showFullWeeklyTable ? 'Hide' : 'Details'}
              {showFullWeeklyTable ? (
                <ChevronUp className="h-3 w-3" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="relative my-2">
            <div className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full border border-blu-border bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-blu-ink shadow-sm tabular-nums">
              Last wk: {lastWeekContacted}
            </div>
            <svg viewBox="0 0 240 138" className="h-36 w-full overflow-visible" aria-hidden="true">
              <defs>
                <pattern id="bluPinkStripes" width="5" height="5" patternUnits="userSpaceOnUse">
                  <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="#F472B6" strokeWidth="1.6" strokeOpacity="0.28" />
                </pattern>
                <linearGradient id="bluPinkFade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EC4899" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#EC4899" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d={steppedArea} fill="url(#bluPinkStripes)" />
              <path d={steppedArea} fill="url(#bluPinkFade)" />
              <path
                d={steppedLine}
                fill="none"
                stroke="#EC4899"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <g fontSize="10" fill="#5A6D8A" textAnchor="middle">
                {chartPoints.map((pt, i) => (
                  <text key={`${pt.starts_on}-${i}`} x={8 + i * stepWidth + stepWidth / 2} y="136">
                    {i === chartPoints.length - 1 ? 'Now' : `W${i + 1}`}
                  </text>
                ))}
              </g>
            </svg>
          </div>

          <p className="mt-1 text-[12px] leading-relaxed text-blu-inkSecondary tabular-nums">
            <strong className="text-blu-ink">{currentWeekContacted}</strong> workers contacted this week · Last week:{' '}
            <strong className="text-blu-ink">{lastWeekContacted}</strong>
          </p>
        </div>

        {/* MIDDLE COLUMN: 2 Stacked Dot-Matrix Mini-Cards */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Top Mini-Card: Registered Accounts */}
          <button
            type="button"
            onClick={() => onNavigate('users')}
            className="blu-bento-card blu-bento-card-interactive flex flex-1 flex-col justify-between p-5 text-left"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[15px] font-bold text-blu-ink">
                Registered Accounts
              </h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                Manage →
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div className="font-display text-[34px] font-extrabold leading-none tracking-tight text-blu-ink tabular-nums">
                {totalUsers}
              </div>

              <div className="flex items-end gap-1" aria-hidden="true">
                {accDots.map((lvl, idx) => (
                  <div key={idx} className="flex flex-col-reverse items-center gap-[3px]">
                    {Array.from({ length: lvl }).map((_, dotIdx) => (
                      <span
                        key={dotIdx}
                        className={`h-[7px] w-[7px] rounded-full ${
                          lvl >= 4 ? 'bg-emerald-600' : 'bg-emerald-300'
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>

              <div className="text-right">
                <p className="text-[11px] text-blu-inkMuted">last 7 days</p>
                <p className="font-display text-[18px] font-extrabold text-blu-ink tabular-nums">
                  +{newUsers7d}
                </p>
              </div>
            </div>
          </button>

          {/* Bottom Mini-Card: Journal & Toolkit */}
          <button
            type="button"
            onClick={() => onNavigate('blogs')}
            className="blu-bento-card blu-bento-card-interactive flex flex-1 flex-col justify-between p-5 text-left"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[15px] font-bold text-blu-ink">
                Journal &amp; Toolkit
              </h2>
              <span className="rounded-full bg-blu-ice px-2.5 py-0.5 text-[10.5px] font-semibold text-blu-electric tabular-nums">
                {insights?.summary.active_trade_categories ?? 15} trades · {insights?.summary.active_skills ?? 54} skills
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div className="font-display text-[34px] font-extrabold leading-none tracking-tight text-blu-ink tabular-nums">
                {publishedBlogs}
              </div>

              <div className="flex items-end gap-1" aria-hidden="true">
                {journalDots.map((lvl, idx) => (
                  <div key={idx} className="flex flex-col-reverse items-center gap-[3px]">
                    {Array.from({ length: lvl }).map((_, dotIdx) => (
                      <span
                        key={dotIdx}
                        className={`h-[7px] w-[7px] rounded-full ${
                          lvl >= 4 ? 'bg-blu-electric' : 'bg-blu-sky'
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>

              <div className="text-right">
                <p className="text-[11px] text-blu-inkMuted">drafts saved</p>
                <p className="font-display text-[18px] font-extrabold text-blu-ink tabular-nums">
                  {draftBlogs}
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* RIGHT CARD: Abstract Mesh Gradient Insights Card */}
        <div className="blu-insights-mesh-card flex min-h-[250px] flex-col justify-between p-6 text-white md:col-span-2 lg:col-span-4">
          <div className="blu-insights-glass-ribbon" aria-hidden="true" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-md">
              <span aria-hidden="true">✦</span>
              <span>{activeSlide.badge}</span>
            </span>
            <span className="text-[11px] font-semibold tabular-nums text-white/80">
              {insightSlide + 1} / {insightSlides.length}
            </span>
          </div>

          <div className="relative z-10 my-5">
            <div className="mb-3 font-display text-[46px] font-extrabold leading-none tracking-tight tabular-nums">
              {activeSlide.stat}
            </div>
            <h3 className="mb-1.5 font-display text-[17px] font-bold leading-snug">
              {activeSlide.title}
            </h3>
            <p className="text-[12.5px] leading-relaxed text-white/85">{activeSlide.desc}</p>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-2 pt-1">
            {insightSlides.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                aria-label={`Show ${s.badge}`}
                onClick={() => setInsightSlide(idx)}
                className={`h-1.5 rounded-full transition-colors ${
                  idx === insightSlide ? 'bg-white' : 'bg-white/35 hover:bg-white/65'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Expandable Full 8-Week Report Table */}
      {showFullWeeklyTable && <AdminWeeklyReport />}

      {/* ROW 3: MODERATION QUEUES & OPERATIONS STRIP */}
      <div className="blu-bento-card p-6">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-[16px] font-bold text-blu-ink">
              Moderation Queues &amp; Operations
            </h2>
            <p className="text-[12px] text-blu-inkMuted">
              Real-time verification compliance, submissions &amp; audience inbox
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3 py-1 text-[11.5px] font-semibold sm:self-auto ${
              totalPending === 0
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${totalPending === 0 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              aria-hidden="true"
            />
            {totalPending === 0
              ? `${clearQueuesCount} of ${queues.length} Queues Clear`
              : `${totalPending} Pending Across Queues`}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {queues.map((q) => {
            const hasItems = q.count > 0;
            return (
              <button
                key={q.tab + q.name}
                type="button"
                onClick={() => onNavigate(q.tab)}
                className={`group flex items-center justify-between rounded-2xl border p-3.5 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                  hasItems
                    ? 'border-blu-electric/35 bg-blu-ice/60 hover:border-blu-electric hover:bg-white'
                    : 'border-blu-border/70 bg-[#F8FAFC] hover:border-blu-borderStrong hover:bg-white'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      hasItems ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate text-[12.5px] font-semibold text-blu-inkSecondary group-hover:text-blu-ink">
                    {q.name}
                  </span>
                </div>
                <span
                  className={`ml-2 font-display text-[14px] font-extrabold tabular-nums ${
                    hasItems ? 'text-blu-electric' : 'text-blu-inkMuted group-hover:text-blu-ink'
                  }`}
                >
                  {q.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Metrics Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-blu-border/70 pt-4 sm:grid-cols-3 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="rounded-xl border border-blu-border/60 bg-[#F8FAFC] px-3.5 py-2.5 text-left transition-colors hover:border-blu-electric hover:bg-white"
          >
            <p className="text-[11px] font-medium text-blu-inkMuted">Portfolio Projects</p>
            <p className="mt-0.5 font-display text-[16px] font-extrabold tabular-nums text-blu-ink">
              {metrics?.published_projects ?? 0}{' '}
              <span className="text-[11px] font-normal text-blu-inkMuted">showcases</span>
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('newsletter')}
            className="rounded-xl border border-blu-border/60 bg-[#F8FAFC] px-3.5 py-2.5 text-left transition-colors hover:border-blu-electric hover:bg-white"
          >
            <p className="text-[11px] font-medium text-blu-inkMuted">Newsletter Studio</p>
            <p className="mt-0.5 font-display text-[16px] font-extrabold tabular-nums text-blu-ink">
              {insights?.summary.newsletter_subscribers ?? 0}{' '}
              <span className="text-[11px] font-normal text-blu-inkMuted">
                subscribers · send →
              </span>
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="rounded-xl border border-blu-border/60 bg-[#F8FAFC] px-3.5 py-2.5 text-left transition-colors hover:border-blu-electric hover:bg-white"
          >
            <p className="text-[11px] font-medium text-blu-inkMuted">Open Opportunities</p>
            <p className="mt-0.5 font-display text-[16px] font-extrabold tabular-nums text-blu-ink">
              {openOpps}{' '}
              <span className="text-[11px] font-normal text-blu-inkMuted">
                · {verifiedCompanies} companies
              </span>
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profiles')}
            className="rounded-xl border border-blu-border/60 bg-[#F8FAFC] px-3.5 py-2.5 text-left transition-colors hover:border-blu-electric hover:bg-white"
          >
            <p className="text-[11px] font-medium text-blu-inkMuted">Top Talent District</p>
            <p className="mt-0.5 truncate font-display text-[15px] font-extrabold text-blu-ink">
              {topDistrict ? (
                <>
                  {topDistrict.label}{' '}
                  <span className="tabular-nums text-blu-electric">· {topDistrict.count}</span>
                </>
              ) : (
                'Sri Lanka'
              )}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('taxonomy')}
            className="col-span-2 rounded-xl border border-blu-border/60 bg-[#F8FAFC] px-3.5 py-2.5 text-left transition-colors hover:border-blu-electric hover:bg-white sm:col-span-1"
          >
            <p className="text-[11px] font-medium text-blu-inkMuted">Top Skilled Category</p>
            <p className="mt-0.5 truncate font-display text-[14px] font-extrabold text-blu-ink">
              {topTrade ? (
                <>
                  {topTrade.label}{' '}
                  <span className="tabular-nums text-blu-electric">· {topTrade.count}</span>
                </>
              ) : (
                `${insights?.summary.active_trade_categories ?? 15} trades`
              )}
            </p>
          </button>
        </div>
      </div>

      {/* ROW 4: RECENT ACCOUNTS & LIVE SEO ENDPOINTS */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="blu-bento-card p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-[16px] font-bold text-blu-ink">Recent Accounts</h3>
              <p className="text-[12px] text-blu-inkMuted">Latest accounts registered on BLU</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="rounded-full bg-blu-warm px-3 py-1 text-xs font-semibold text-blu-electric hover:bg-blu-ice"
            >
              View All ({totalUsers}) →
            </button>
          </div>

          <div className="mt-4 divide-y divide-blu-border/60 text-xs">
            {(insights?.recent_users || []).length === 0 ? (
              <p className="py-6 text-center text-blu-inkMuted">No recent user registrations found.</p>
            ) : (
              (insights?.recent_users || []).map((u) => {
                const locked = u.id === currentAdminId || u.is_admin || u.user_type === 'admin';
                return (
                  <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <p className="font-bold text-blu-ink">{u.name}</p>
                      <p className="truncate text-blu-inkSecondary">{u.email}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-blu-warm px-2.5 py-0.5 text-[11px] font-semibold capitalize text-blu-inkSecondary">
                        {u.account_intent || u.user_type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          u.status === 1
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {u.status === 1 ? 'Active' : 'Suspended'}
                      </span>
                      {!locked && onToggleRecentUserStatus && (
                        <button
                          type="button"
                          disabled={mutatingKey === `recent-usr-${u.id}`}
                          onClick={() => onToggleRecentUserStatus(u)}
                          className="rounded-full border border-blu-borderStrong bg-white px-2.5 py-1 text-[11px] font-semibold text-blu-ink transition-colors hover:border-blu-ink disabled:opacity-50"
                        >
                          {u.status === 1 ? 'Suspend' : 'Reinstate'}
                        </button>
                      )}
                      {!locked && onDeleteRecentUser && (
                        <button
                          type="button"
                          disabled={mutatingKey === `recent-usr-del-${u.id}`}
                          onClick={() => onDeleteRecentUser(u)}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="blu-bento-card p-6 lg:col-span-5">
          <h3 className="font-display text-[16px] font-bold text-blu-ink">
            Live Public &amp; SEO Endpoints
          </h3>
          <p className="text-[12px] text-blu-inkMuted">Quick production verification links</p>
          <div className="mt-4 space-y-2 text-xs">
            {[
              { label: 'Public Sitemap XML', href: '/sitemap.xml', desc: 'All indexed SEO routes' },
              { label: 'Robots & AI Crawlers', href: '/robots.txt', desc: 'Google, Bing, ChatGPT, Perplexity' },
              { label: 'GEO AI Reference (llms.txt)', href: '/llms.txt', desc: 'Direct AI answers & index' },
              { label: 'Hardware Directory', href: '/hardware', desc: '25 Sri Lankan districts' },
              { label: 'BLU Open Source Toolkit', href: '/tools', desc: 'Free browser trade utilities' },
              { label: 'BLU Journal', href: '/blog', desc: 'Trade & home care guides' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target="_blank"
                className="flex items-center justify-between rounded-xl border border-blu-border/70 bg-[#F8FAFC] px-3.5 py-2.5 transition-colors hover:border-blu-electric hover:bg-white"
              >
                <div>
                  <p className="font-bold text-blu-ink">{item.label}</p>
                  <p className="text-[11px] text-blu-inkMuted">{item.desc}</p>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-blu-inkMuted" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
