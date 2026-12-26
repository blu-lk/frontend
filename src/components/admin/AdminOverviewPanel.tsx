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
    created_at?: string | null;
  }[];
}

function BreakdownCard({
  title,
  subtitle,
  items,
  accentClass = 'bg-[#0055FF]',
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
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#525866]">{subtitle}</p>
      <h3 className="mt-1 font-display text-base font-extrabold text-[#111318]">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-4 text-xs text-[#6E6E73]">{emptyText}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((row) => (
            <div key={row.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-semibold text-[#111318]">{row.label}</span>
                <span className="ml-2 font-mono font-bold tabular-nums text-[#525866]">
                  {row.count}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
                <div
                  className={`h-full rounded-full transition-all ${accentClass}`}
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
}: {
  metrics: AdminOverviewMetrics | null;
  insights: AdminInsightsPayload | null;
  onNavigate: (tab: string) => void;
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
      tone: 'bg-[#0055FF]/10 text-[#0055FF]',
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
      tone: 'bg-[#111318]/10 text-[#111318]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Command Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#111318] p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#0055FF]/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#93B5FF]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Blu Sri Lanka Operations · Live Production
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
              {totalPending === 0
                ? 'All moderation queues are clear.'
                : `${totalPending} ${totalPending === 1 ? 'item needs' : 'items need'} your attention today.`}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#B4BAC6]">
              Manage Blu Journal SEO articles, user accounts, identity &amp; NVQ verification,
              registered companies, hardware stores, Trade Toolkit visibility, and audience inbox
              from one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('blogs')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1A68FF]"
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
                    ? 'border-[#0055FF]/60 bg-[#0055FF]/15 hover:bg-[#0055FF]/25'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`h-4 w-4 ${active ? 'text-[#60A5FA]' : 'text-[#9CA3AF]'}`} />
                  <span
                    className={`font-mono text-lg font-extrabold tabular-nums ${
                      active ? 'text-white' : 'text-[#6B7280]'
                    }`}
                  >
                    {item.count}
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-semibold leading-snug text-[#D1D5DB]">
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
              className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#111318] hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#525866]">{card.label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <p className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#111318] tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[#6E6E73]">{card.sub}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#9CA3AF] transition group-hover:translate-x-0.5 group-hover:text-[#0055FF]" />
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
          accentClass="bg-[#0055FF]"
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
          accentClass="bg-[#111318]"
          emptyText="No trade category assignments yet."
        />
      </section>

      {/* Recent Signups + Live SEO & Platform Health */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#525866]">
                Latest Registrations
              </p>
              <h3 className="mt-1 font-display text-base font-extrabold text-[#111318]">
                Recent Accounts Joined Blu
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="text-xs font-semibold text-[#0055FF] hover:underline"
            >
              View All Users →
            </button>
          </div>
          <div className="mt-4 divide-y divide-[#F0F0F2] text-xs">
            {(insights?.recent_users || []).length === 0 ? (
              <p className="py-4 text-[#6E6E73]">No recent user registrations found.</p>
            ) : (
              (insights?.recent_users || []).map((u) => (
                <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-bold text-[#111318]">{u.name}</p>
                    <p className="text-[#525866]">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#525866]">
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
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 lg:col-span-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#525866]">
            SEO, GEO &amp; Live Endpoints
          </p>
          <h3 className="mt-1 font-display text-base font-extrabold text-[#111318]">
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
                className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F7F6F2]/60 px-3.5 py-2.5 transition hover:border-[#0055FF] hover:bg-white"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <div>
                    <p className="font-bold text-[#111318]">{item.label}</p>
                    <p className="text-[11px] text-[#525866]">{item.desc}</p>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-[#525866]" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
