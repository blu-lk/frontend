'use client';

import { AdminWeeklyReport } from '@/components/admin/AdminWeeklyReport';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  Flag,
  FolderKanban,
  Mail,
  ShieldCheck,
  Store,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';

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

function BreakdownCard({
  title,
  subtitle,
  items,
  accentClass = 'bg-blu-electric',
  emptyText,
}: {
  title: string;
  subtitle: string;
  items: { label: string; count: number }[];
  accentClass?: string;
  emptyText: string;
}) {
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-inkSecondary">{subtitle}</p>
      <h3 className="mt-1 font-display text-base font-extrabold text-blu-ink">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-4 text-xs text-blu-inkMuted">{emptyText}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((row) => (
            <div key={row.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-semibold text-blu-ink">{row.label}</span>
                <span className="ml-2 font-mono font-bold tabular-nums text-blu-inkSecondary">
                  {row.count}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-blu-iceSubtle">
                <div
                  className={`h-full rounded-full transition-[width] duration-200 ${accentClass}`}
                  style={{ width: `${Math.max(6, Math.round((row.count / max) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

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
  const pendingItems = [
    {
      tab: 'kyc',
      label: 'Identity KYC Reviews',
      count: metrics?.pending_kyc_documents ?? 0,
      icon: ShieldCheck,
    },
    {
      tab: 'qualifications',
      label: 'NVQ / Trade Credentials',
      count: metrics?.pending_qualifications ?? 0,
      icon: Award,
    },
    {
      tab: 'companies',
      label: 'Company BR Reviews',
      count: metrics?.pending_company_verifications ?? 0,
      icon: Building2,
    },
    {
      tab: 'blogs',
      label: 'Blogs by Workers',
      count: metrics?.pending_blogs ?? 0,
      icon: BookOpen,
    },
    {
      tab: 'hardware',
      label: 'Hardware Store Submissions',
      count: metrics?.pending_hardware_stores ?? 0,
      icon: Store,
    },
    {
      tab: 'audience',
      label: 'Unread Contact Messages',
      count: insights?.summary.unread_contact_messages ?? 0,
      icon: Mail,
    },
    {
      tab: 'reports',
      label: 'Open Content Reports',
      count: metrics?.open_reports ?? 0,
      icon: Flag,
    },
    {
      tab: 'employers',
      label: 'Employer Inquiries',
      count: metrics?.new_employer_inquiries ?? 0,
      icon: Briefcase,
    },
  ];

  const totalPending = pendingItems.reduce((sum, item) => sum + item.count, 0);

  const kpiCards = [
    {
      label: 'Registered Accounts',
      value: insights?.summary.total_users ?? metrics?.total_profiles ?? 0,
      sub: `+${insights?.summary.new_users_7d ?? 0} in last 7 days`,
      icon: Users,
      tab: 'users',
      tone: 'bg-blu-electric/10 text-blu-electric',
    },
    {
      label: 'Published Profiles',
      value: metrics?.published_profiles ?? 0,
      sub: `${metrics?.total_profiles ?? 0} total profiles created`,
      icon: ShieldCheck,
      tab: 'profiles',
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Approved Hardware Stores',
      value: metrics?.approved_hardware_stores ?? 0,
      sub: `${metrics?.pending_hardware_stores ?? 0} awaiting review`,
      icon: Store,
      tab: 'hardware',
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Published Journal Posts',
      value: insights?.summary.published_blogs ?? 0,
      sub: `${insights?.summary.draft_blogs ?? 0} drafts saved`,
      icon: BookOpen,
      tab: 'blogs',
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Verified Companies',
      value: metrics?.verified_companies ?? 0,
      sub: `${metrics?.open_opportunities ?? 0} open job listings`,
      icon: Building2,
      tab: 'companies',
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Portfolio Projects',
      value: metrics?.published_projects ?? 0,
      sub: 'Live proof-of-work showcases',
      icon: FolderKanban,
      tab: 'projects',
      tone: 'bg-violet-50 text-violet-700',
    },
    {
      label: 'Newsletter Subscribers',
      value: insights?.summary.newsletter_subscribers ?? 0,
      sub: `${insights?.summary.unread_contact_messages ?? 0} unread inbox messages`,
      icon: Mail,
      tab: 'audience',
      tone: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Saved Toolkit Items',
      value: insights?.summary.saved_tool_items ?? 0,
      sub: `${insights?.summary.active_trade_categories ?? 15} trades · ${insights?.summary.active_skills ?? 0} skills`,
      icon: Wrench,
      tab: 'tools',
      tone: 'bg-blu-charcoal/10 text-blu-ink',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Command Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-blu-charcoal p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blu-electric/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-blu-sky">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Blu Sri Lanka Operations · Live Production
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
              {totalPending === 0
                ? 'All moderation queues are clear.'
                : `${totalPending} ${totalPending === 1 ? 'item needs' : 'items need'} your attention today.`}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-blu-darkSecondary">
              Manage Blu Journal SEO articles, user accounts, identity &amp; NVQ verification,
              registered companies, hardware stores, Trade Toolkit visibility, and audience inbox
              from one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('blogs')}
              className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1A68FF]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Write Journal Article
            </button>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
            >
              <Users className="h-3.5 w-3.5" />
              Manage Users
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hardware')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
            >
              <Store className="h-3.5 w-3.5" />
              Hardware Stores
            </button>
          </div>
        </div>

        {/* Live Action Queue Strip */}
        <div className="relative mt-6 grid gap-2.5 border-t border-white/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {pendingItems.map((item) => {
            const Icon = item.icon;
            const active = item.count > 0;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-blu-electric/60 bg-blu-electric/15 hover:bg-blu-electric/25'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`h-4 w-4 ${active ? 'text-blu-sky' : 'text-blu-darkMuted'}`} />
                  <span
                    className={`font-mono text-lg font-extrabold tabular-nums ${
                      active ? 'text-white' : 'text-blu-inkMuted'
                    }`}
                  >
                    {item.count}
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-semibold leading-snug text-blu-darkSecondary">
                  {item.label}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <AdminWeeklyReport />

      {/* Primary KPI Grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="group flex flex-col justify-between rounded-2xl border border-blu-border bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-blu-ink hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-blu-inkSecondary">{card.label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <p className="font-display text-3xl font-extrabold tracking-[-0.03em] text-blu-ink tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-blu-inkMuted">{card.sub}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-blu-darkMuted transition group-hover:translate-x-0.5 group-hover:text-blu-electric" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Real Database Distributions */}
      <section className="grid gap-5 lg:grid-cols-3">
        <BreakdownCard
          title="Hardware Stores by District"
          subtitle="Approved Supply Network"
          items={insights?.breakdowns.hardware_by_district || []}
          accentClass="bg-blu-electric"
          emptyText="Run the hardware importer or approve stores to see district distribution."
        />
        <BreakdownCard
          title="Professionals by District"
          subtitle="Published Talent Map"
          items={insights?.breakdowns.profiles_by_district || []}
          accentClass="bg-emerald-600"
          emptyText="No published professional district records yet."
        />
        <BreakdownCard
          title="Professionals by Trade"
          subtitle="Top Skilled Categories"
          items={insights?.breakdowns.profiles_by_trade || []}
          accentClass="bg-blu-charcoal"
          emptyText="No trade category assignments yet."
        />
      </section>

      {/* Recent Signups + Live SEO & Platform Health */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-blu-border bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-inkSecondary">
                Latest Registrations
              </p>
              <h3 className="mt-1 font-display text-base font-extrabold text-blu-ink">
                Recent Accounts Joined Blu
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="text-xs font-semibold text-blu-electric hover:underline"
            >
              View All Users →
            </button>
          </div>
          <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
            {(insights?.recent_users || []).length === 0 ? (
              <p className="py-4 text-blu-inkMuted">No recent user registrations found.</p>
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
                          className="rounded-full border border-blu-borderStrong bg-white px-2.5 py-1 text-[11px] font-semibold text-blu-ink hover:border-blu-ink disabled:opacity-50"
                        >
                          {u.status === 1 ? 'Suspend' : 'Reinstate'}
                        </button>
                      )}
                      {!locked && onDeleteRecentUser && (
                        <button
                          type="button"
                          disabled={mutatingKey === `recent-usr-del-${u.id}`}
                          onClick={() => onDeleteRecentUser(u)}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" />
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

        <div className="rounded-2xl border border-blu-border bg-white p-6 lg:col-span-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-inkSecondary">
            SEO, GEO &amp; Live Endpoints
          </p>
          <h3 className="mt-1 font-display text-base font-extrabold text-blu-ink">
            Quick Production Verification Links
          </h3>
          <div className="mt-4 space-y-2.5 text-xs">
            {[
              { label: 'Public Sitemap XML', href: '/sitemap.xml', desc: 'All 285+ SEO routes' },
              { label: 'Robots & AI Crawlers', href: '/robots.txt', desc: 'Google, Bing, ChatGPT, Perplexity' },
              { label: 'GEO AI Reference (llms.txt)', href: '/llms.txt', desc: 'Direct AI answers & index' },
              { label: 'Live Hardware Directory', href: '/hardware', desc: 'All 25 Sri Lankan districts' },
              { label: 'Live Blu Journal', href: '/blog', desc: 'SEO articles & guides' },
              { label: 'Public Professionals Directory', href: '/professionals', desc: 'Verified Sri Lankan pros' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target="_blank"
                className="flex items-center justify-between rounded-xl border border-blu-border bg-blu-warm/60 px-3.5 py-2.5 transition hover:border-blu-electric hover:bg-white"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <div>
                    <p className="font-bold text-blu-ink">{item.label}</p>
                    <p className="text-[11px] text-blu-inkSecondary">{item.desc}</p>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-blu-inkSecondary" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
