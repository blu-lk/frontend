'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Building2,
  ChevronRight,
  GraduationCap,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';
import { getBlogPhoto } from '@/lib/media';
import { useLocale } from '@/lib/i18n';
import { BluSelect } from '@/components/ui/BluSelect';
import { BluIdentityShowcase } from '@/components/home/BluIdentityShowcase';
import type { PublicHomeV1Payload } from '@/types/pro';

const PRIORITY_DISTRICTS = [
  'Colombo',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Galle',
  'Kurunegala',
  'Matara',
  'Jaffna',
  'Negombo',
  'Ratnapura',
  'Anuradhapura',
  'Batticaloa',
];

const DEFAULT_PRIORITY_TRADES = [
  {
    slug: 'electrical-industrial-wiring',
    name: 'Electrical & Industrial Wiring',
    description: 'Three-phase distribution boards, commercial wiring, earthing, and fault diagnostics.',
  },
  {
    slug: 'hvac-refrigeration',
    name: 'HVAC & Refrigeration',
    description: 'Inverter split systems, VRF/VRV commercial installations, chillers, and cold rooms.',
  },
  {
    slug: 'solar-renewable-energy',
    name: 'Solar PV & Renewable Energy',
    description: 'Grid-tied and hybrid rooftop solar arrays, lithium storage, and net metering.',
  },
  {
    slug: 'plumbing-mep',
    name: 'Plumbing & MEP Systems',
    description: 'Pressure boosting, PPR/CPVC piping, hot-water systems, and commercial MEP.',
  },
  {
    slug: 'automotive-heavy-machinery',
    name: 'Automotive & Heavy Machinery',
    description: 'Hybrid and EV diagnostics, ECU scanning, diesel overhaul, and hydraulics.',
  },
];

const CURATED_TOOLKIT = [
  { href: '/tools/warranty', label: 'Signed Warranty Certificate' },
  { href: '/tools/business', label: 'LKR Invoices & Quotes' },
  { href: '/tools/estimate', label: '16 Trade Estimators' },
  { href: '/tools/studio', label: 'Before & After Studio' },
  { href: '/tools/sign', label: 'Visual PDF Signer' },
  { href: '/tools/electricity', label: 'CEB Power & AC Calculator' },
  { href: '/tools/qr', label: 'QR Code Studio' },
];

function formatEmploymentType(type: string): string {
  return type
    .split('_')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join('-');
}

export function HomeClientView({ data }: { data: PublicHomeV1Payload | null }) {
  const router = useRouter();
  const { dict } = useLocale();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  const priorityTrades = (data?.trades ?? []).filter((t) => t.tier === 1);
  const tradesToShow =
    priorityTrades.length > 0
      ? priorityTrades
      : DEFAULT_PRIORITY_TRADES.map((t, idx) => ({
          id: idx + 1,
          slug: t.slug,
          name: t.name,
          description: t.description,
          tier: 1,
          published_profiles_count: 0,
        }));

  const featuredPros = data?.featured_professionals ?? [];
  const featuredProjects = data?.featured_projects ?? [];
  const featuredCompanies = data?.featured_companies ?? [];
  const featuredOpportunities = data?.featured_opportunities ?? [];
  const blogs = data?.blogs ?? [];
  const leadBlog = blogs[0] ?? null;
  const sideBlogs = blogs.slice(1, 4);

  const corePillars = [
    {
      icon: ShieldCheck,
      eyebrow: dict.home.pillar1Eyebrow,
      title: dict.home.pillar1Title,
      description: dict.home.pillar1Desc,
    },
    {
      icon: Layers,
      eyebrow: dict.home.pillar2Eyebrow,
      title: dict.home.pillar2Title,
      description: dict.home.pillar2Desc,
    },
    {
      icon: Briefcase,
      eyebrow: dict.home.pillar3Eyebrow,
      title: dict.home.pillar3Title,
      description: dict.home.pillar3Desc,
    },
  ];

  const districtOptions = [
    { value: '', label: dict.home.allDistricts },
    ...PRIORITY_DISTRICTS.map((d) => ({ value: d, label: d })),
  ];

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (searchQuery.trim()) qs.set('q', searchQuery.trim());
    if (selectedDistrict) qs.set('district', selectedDistrict);
    router.push(`/professionals${qs.toString() ? `?${qs.toString()}` : ''}`);
  }

  return (
    <div className="bg-white text-[#111318]">
      {/* 1. CLEAN CHARCOAL ARCHITECTURAL SPLIT HERO (ZERO GRID LINES) */}
      <section className="relative overflow-x-clip border-b border-white/[0.08] bg-[#181C23] text-white">
        <div className="blu-hero-glow pointer-events-none absolute inset-0" />

        <div className="blu-container relative z-10 py-14 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left 7 Columns: Editorial Headline, Primary Actions & Command Discovery Bar */}
            <div className="min-w-0 lg:col-span-7">
              <p className="inline-flex items-center gap-2.5 text-[13px] font-bold uppercase tracking-[0.2em] text-[#60A5FA]">
                <span className="h-2 w-2 rounded-full bg-[#0055FF]" />
                {dict.home.kicker}
              </p>

              <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[1.03] tracking-[-0.04em] text-white sm:text-6xl lg:text-[68px]">
                {dict.home.heroLine1}
                <br />
                {dict.home.heroLine2}
                <span className="text-[#0055FF]">.</span>
              </h1>

              <p className="mt-6 max-w-xl text-[17.5px] leading-[1.7] text-[#C8CDD8] sm:text-[19.5px]">
                {dict.home.heroSubtitle}
              </p>

              {/* Dual-Pill Primary CTA Row */}
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/sign-up"
                  className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[#0055FF] px-8 py-4 text-base font-semibold text-white transition hover:bg-[#1A6BFF]"
                >
                  {dict.home.ctaPrimary}
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/professionals"
                  className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-white/20 bg-[#252830] px-8 py-4 text-base font-semibold text-white transition hover:border-white/50 hover:bg-[#2F3440]"
                >
                  {dict.home.ctaSecondary}
                </Link>
                <Link
                  href="/jobs"
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 text-base font-semibold text-[#93B5FF] transition hover:text-white"
                >
                  {dict.home.ctaCareers}
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Charcoal Command Discovery Bar with Custom Non-Breaking BluSelect Dropdown */}
              <form
                onSubmit={handleSearchSubmit}
                className="mt-9 flex flex-col gap-3 rounded-2xl border border-white/[0.14] bg-[#252830] p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    type="text"
                    name="q"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={dict.home.searchPlaceholder}
                    aria-label="Search skilled professionals"
                    className="min-h-[50px] w-full rounded-xl bg-transparent py-3 pl-12 pr-3 text-base text-white placeholder:text-[#9CA3AF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0055FF]"
                  />
                </div>

                <BluSelect
                  value={selectedDistrict}
                  onChange={setSelectedDistrict}
                  options={districtOptions}
                  ariaLabel="Filter by district"
                  name="district"
                  theme="dark"
                  size="lg"
                  className="w-full sm:w-52"
                />

                <button
                  type="submit"
                  className="inline-flex min-h-[50px] shrink-0 items-center justify-center rounded-xl bg-[#0055FF] px-7 py-3 text-base font-semibold text-white transition hover:bg-[#1A6BFF]"
                >
                  {dict.home.searchButton}
                </button>
              </form>

              <p className="mt-5 text-sm leading-relaxed text-[#9CA3AF]">
                {dict.home.trustLine}
              </p>
            </div>

            {/* Right 5 Columns: Crisp Framed Documentary Sri Lankan Craftsman Portrait */}
            <div className="min-w-0 lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#252830] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.75)]">
                <div className="relative aspect-[16/10] w-full overflow-hidden lg:aspect-[4/4.4]">
                  <img
                    src="/images/studio/trade-craft.jpg"
                    alt="Skilled Sri Lankan technical professional at work"
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#181C23]/95 via-[#181C23]/45 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[#93B5FF]">
                        blu.lk/in/your-handle
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        Verified Profile · Portfolio · Digital Blu Card
                      </p>
                    </div>
                    <Link
                      href="/sign-up"
                      aria-label="Claim your Blu handle"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0055FF] text-white transition hover:bg-[#1A6BFF]"
                    >
                      <ArrowUpRight className="h-5 w-5" />
                    </Link>
                  </div>
                </div>

                {/* Grounded Quick-Access Priority Trade Strip */}
                <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.08] bg-[#1D212A] px-5 py-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C94A3]">
                    Trades
                  </span>
                  {[
                    { slug: 'electrical-industrial-wiring', label: 'Electrical' },
                    { slug: 'hvac-refrigeration', label: 'HVAC' },
                    { slug: 'solar-renewable-energy', label: 'Solar PV' },
                    { slug: 'plumbing-mep', label: 'Plumbing & MEP' },
                  ].map((item) => (
                    <Link
                      key={item.slug}
                      href={`/professionals/${item.slug}`}
                      className="rounded-full border border-white/[0.1] bg-[#252830] px-3 py-1 text-xs font-semibold text-[#E5E7EB] transition hover:border-[#0055FF] hover:text-white"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3 ARCHITECTURAL PILLARS + PRIORITY TRADES (Pure White #FFFFFF) */}
      <section className="border-b border-[#E5E7EB] bg-white py-20 lg:py-28">
        <div className="blu-container">
          <div className="grid gap-10 border-b border-[#E5E7EB] pb-16 md:grid-cols-3 lg:gap-14">
            {corePillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.eyebrow} className="group">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F7F6F2] text-[#0055FF] transition group-hover:border-[#0055FF] group-hover:bg-[#0055FF] group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#525866]">
                      {pillar.eyebrow}
                    </span>
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-[#111318]">
                    {pillar.title}
                  </h2>
                  <p className="mt-3 text-base leading-[1.7] text-[#4B5563]">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 5 Priority Launch Trades — Bigger Cards & Typography */}
          <div className="pt-16">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0055FF]">
                  {dict.home.tradesEyebrow}
                </p>
                <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318] sm:text-5xl">
                  {dict.home.tradesTitle}
                </h2>
              </div>
              <Link
                href="/categories"
                className="inline-flex shrink-0 items-center gap-1.5 text-base font-semibold text-[#0055FF] hover:underline"
              >
                {dict.home.tradesAllLink}
                <ChevronRight className="h-5 w-5" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {tradesToShow.map((trade, idx) => (
                <Link
                  key={trade.slug}
                  href={`/professionals/${trade.slug}`}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/70 p-6 transition hover:border-[#1D212A] hover:bg-white"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-transparent transition group-hover:bg-[#0055FF]" />
                  <div>
                    <span className="font-mono text-sm font-bold text-[#0055FF]">0{idx + 1}</span>
                    <h3 className="mt-3 font-display text-lg font-extrabold leading-snug tracking-[-0.02em] text-[#111318] group-hover:text-[#0055FF]">
                      {trade.name}
                    </h3>
                    {trade.description && (
                      <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563]">
                        {trade.description}
                      </p>
                    )}
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-sm font-semibold text-[#111318]">
                    <span>
                      {(trade.published_profiles_count ?? 0) > 0
                        ? `${trade.published_profiles_count} listed`
                        : 'Browse trade'}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#525866] transition group-hover:translate-x-0.5 group-hover:text-[#0055FF]" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE CHARCOAL HANDLE & BLU CARD SHOWCASE */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#181C23] py-20 text-white lg:py-28">
        <div className="blu-container relative z-10">
          <BluIdentityShowcase />
        </div>
      </section>

      {/* 4. REAL PUBLISHED PROFESSIONALS & PORTFOLIOS (Warm White #F7F6F2 — Strictly Live DB) */}
      <section className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-20 lg:py-28">
        <div className="blu-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0055FF]">
                {dict.home.prosEyebrow}
              </p>
              <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318] sm:text-5xl">
                {dict.home.prosTitle}
              </h2>
            </div>
            <Link
              href="/professionals"
              className="inline-flex shrink-0 items-center gap-1.5 text-base font-semibold text-[#111318] hover:text-[#0055FF]"
            >
              {dict.home.prosLink}
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>

          {featuredPros.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPros.map((pro) => (
                <Link
                  key={pro.slug}
                  href={`/in/${pro.slug}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition hover:border-[#1D212A]"
                >
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#1D212A]">
                      {pro.featured_project_cover || pro.cover_url ? (
                        <img
                          src={resolveMediaUrl(pro.featured_project_cover || pro.cover_url) || ''}
                          alt={`${pro.name} work showcase`}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-end bg-gradient-to-br from-[#1D212A] to-[#252830] p-6">
                          <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#93B5FF]">
                            {pro.primary_category?.name || 'Blu Professional'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-6 sm:p-7">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3.5">
                          {pro.avatar_url ? (
                            <img
                              src={resolveMediaUrl(pro.avatar_url) || ''}
                              alt={pro.name}
                              className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-[#E5E7EB]"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1D212A] font-display text-base font-bold text-white">
                              {pro.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="truncate font-display text-xl font-extrabold text-[#111318] group-hover:text-[#0055FF]">
                              {pro.name}
                            </h3>
                            <p className="mt-0.5 line-clamp-1 text-sm text-[#4B5563]">
                              {pro.headline}
                            </p>
                          </div>
                        </div>
                        {pro.verification.identity_verified && (
                          <BadgeCheck
                            className="h-6 w-6 shrink-0 text-[#0055FF]"
                            aria-label="Identity Verified"
                          />
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm text-[#4B5563]">
                        {pro.district && (
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <MapPin className="h-4 w-4 text-[#525866]" />
                            {pro.district}
                          </span>
                        )}
                        {pro.years_experience > 0 && (
                          <span className="tabular-nums">· {pro.years_experience} yrs exp</span>
                        )}
                        {pro.highest_nvq_level && (
                          <span className="rounded-full bg-[#F7F6F2] px-3 py-1 text-xs font-bold text-[#111318]">
                            NVQ {pro.highest_nvq_level}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F0F0F2] px-6 py-4 text-sm">
                    <span className="font-medium text-[#525866]">
                      {pro.projects_count} portfolio{' '}
                      {pro.projects_count === 1 ? 'project' : 'projects'}
                    </span>
                    {pro.open_to_work && (
                      <span className="font-bold text-emerald-700">{dict.badges.openToWork}</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-8 rounded-2xl border border-[#E5E7EB] bg-white p-8 lg:grid-cols-12 lg:p-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF]/10 px-3.5 py-1.5 text-sm font-semibold text-[#0055FF]">
                  Founding Cohort Open
                </span>
                <h3 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#111318] sm:text-4xl">
                  Be among the first verified Sri Lankan technicians published on Blu.
                </h3>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4B5563]">
                  Blu never publishes fabricated profiles or un-consented listings. Every profile in
                  our directory belongs to a real professional who chose to showcase their craft and
                  NVQ credentials.
                </p>
                <div className="mt-7 flex flex-wrap gap-3.5">
                  <Link href="/sign-up" className="blu-btn-primary">
                    Claim Your blu.lk/in/ Handle
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/onboarding" className="blu-btn-outline">
                    Start Guided Onboarding
                  </Link>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl bg-[#1D212A] lg:col-span-5">
                <img
                  src="/images/studio/trade-craft.jpg"
                  alt="Technician inspecting a commercial trade assembly"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {featuredProjects.length > 0 && (
            <div className="mt-14">
              <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-[#525866]">
                Recent Proof-of-Work Projects
              </h3>
              <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuredProjects.map((project) => (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition hover:border-[#1D212A]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#1D212A]">
                      {project.cover_url && (
                        <img
                          src={resolveMediaUrl(project.cover_url) || ''}
                          alt={project.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-bold text-[#0055FF]">
                        {project.has_before_after ? 'Before & After · ' : ''}
                        {project.district || 'Sri Lanka'}
                      </p>
                      <h4 className="mt-1.5 line-clamp-1 font-display text-base font-extrabold text-[#111318] group-hover:text-[#0055FF]">
                        {project.title}
                      </h4>
                      {project.professional && (
                        <p className="mt-1.5 text-sm text-[#525866]">
                          by {project.professional.name}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. DOMESTIC CAREER OPPORTUNITIES & VERIFIED EMPLOYERS (Pure White #FFFFFF) */}
      <section className="border-b border-[#E5E7EB] bg-white py-20 lg:py-28">
        <div className="blu-container space-y-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0055FF]">
                {dict.home.careersEyebrow}
              </p>
              <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318] sm:text-5xl">
                {dict.home.careersTitle}
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#4B5563] sm:text-lg">
                {dict.home.careersSubtitle}
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex shrink-0 items-center gap-1.5 text-base font-semibold text-[#0055FF] hover:underline"
            >
              {dict.home.careersLink}
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>

          {featuredOpportunities.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredOpportunities.slice(0, 6).map((job) => (
                <Link
                  key={job.slug}
                  href={`/jobs/${job.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/65 p-6 sm:p-7 transition hover:border-[#1D212A] hover:bg-white"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                      <span className="rounded-full bg-[#1D212A] px-3 py-1 text-white">
                        {formatEmploymentType(job.employment_type)}
                      </span>
                      <span className="text-sm font-semibold text-[#4B5563]">{job.district}</span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-extrabold leading-snug text-[#111318] group-hover:text-[#0055FF]">
                      {job.title}
                    </h3>
                    {job.company && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563]">
                        {job.company.name}
                        {job.company.is_verified && (
                          <BadgeCheck className="h-4 w-4 text-[#0055FF]" />
                        )}
                      </p>
                    )}
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-sm">
                    <span className="font-bold text-[#111318] tabular-nums">
                      {job.salary_visibility === 'public' && (job.salary_min || job.salary_max)
                        ? `${job.salary_currency || 'LKR'} ${job.salary_min?.toLocaleString() || ''}${job.salary_min && job.salary_max ? ' - ' : ''}${job.salary_max?.toLocaleString() || ''}`
                        : 'Remuneration negotiable'}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#525866] group-hover:text-[#0055FF]" />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {featuredCompanies.length > 0 && (
            <div className="border-t border-[#E5E7EB] pt-14">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-[#525866]">
                  Employers &amp; Engineering Organizations on Blu
                </h3>
                <Link
                  href="/companies"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0055FF] hover:underline"
                >
                  View all companies
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featuredCompanies.slice(0, 4).map((comp) => (
                  <Link
                    key={comp.slug}
                    href={`/company/${comp.slug}`}
                    className="group rounded-2xl border border-[#E5E7EB] bg-white p-6 transition hover:border-[#1D212A]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1D212A] font-display text-sm font-extrabold text-white">
                        {comp.name.slice(0, 2).toUpperCase()}
                      </span>
                      {comp.is_verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0055FF]/10 px-3 py-1 text-xs font-bold text-[#0055FF]">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      )}
                    </div>
                    <h4 className="mt-4 font-display text-lg font-extrabold text-[#111318] group-hover:text-[#0055FF]">
                      {comp.name}
                    </h4>
                    <p className="mt-1.5 text-sm text-[#4B5563]">
                      {comp.industry || 'Skilled Trades'} · {comp.district || 'Sri Lanka'}
                    </p>
                    <p className="mt-4 text-sm font-bold text-[#111318] tabular-nums">
                      {comp.active_jobs_count} open{' '}
                      {comp.active_jobs_count === 1 ? 'role' : 'roles'}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. DEEP CHARCOAL "BLU FOR EMPLOYERS & INSTITUTES" ENTERPRISE BAND */}
      <section className="relative overflow-hidden bg-[#1D212A] py-20 text-white lg:py-28">
        <div className="blu-container relative z-10 grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#60A5FA]">
              <Building2 className="h-4 w-4 text-[#0055FF]" />
              {dict.home.employersEyebrow}
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl">
              {dict.home.employersTitle}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-[1.75] text-[#C8CDD8] sm:text-lg">
              {dict.home.employersSubtitle}
            </p>
            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link
                href="/companies/register"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#0055FF] px-7 py-3.5 text-base font-semibold text-white transition hover:bg-[#1A6BFF]"
              >
                {dict.home.employersPrimary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/employers"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-white/25 bg-[#252830] px-7 py-3.5 text-base font-semibold text-white transition hover:border-white"
              >
                {dict.home.employersSecondary}
              </Link>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-2xl border border-white/[0.12] bg-[#252830] p-6">
              <BadgeCheck className="h-6 w-6 text-[#0055FF]" />
              <h3 className="mt-4 font-display text-lg font-extrabold text-white">
                Verified Employer Identity
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B4BAC6]">
                Submit business registration details for human review to earn the Verified Employer
                badge across company pages and openings.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.12] bg-[#252830] p-6">
              <GraduationCap className="h-6 w-6 text-[#0055FF]" />
              <h3 className="mt-4 font-display text-lg font-extrabold text-white">
                NVQ &amp; Skill Filtering
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B4BAC6]">
                Filter opted-in technicians by Sri Lankan district, NVQ level, verified trade
                credentials, and contract availability.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.12] bg-[#252830] p-6">
              <Briefcase className="h-6 w-6 text-[#0055FF]" />
              <h3 className="mt-4 font-display text-lg font-extrabold text-white">
                Immutable Application Snapshots
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B4BAC6]">
                Review structured candidate snapshots with private team notes and clear recruitment
                stage tracking.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.12] bg-[#252830] p-6">
              <ShieldCheck className="h-6 w-6 text-[#0055FF]" />
              <h3 className="mt-4 font-display text-lg font-extrabold text-white">
                Worker-Owned Affiliations
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B4BAC6]">
                Confirm genuine employee affiliations on Blu while professionals keep permanent
                ownership of their career record.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SECONDARY BLU TRADE TOOLKIT + BLU JOURNAL (Pure White #FFFFFF) */}
      <section className="bg-white py-20 lg:py-28">
        <div className="blu-container space-y-20">
          <div className="rounded-3xl border border-[#E5E7EB] bg-[#F7F6F2] p-8 sm:p-11">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#525866]">
                  <Wrench className="h-4 w-4 text-[#0055FF]" />
                  {dict.home.toolkitEyebrow}
                </p>
                <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#111318] sm:text-4xl">
                  {dict.home.toolkitTitle}
                </h2>
                <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-[#4B5563]">
                  {dict.home.toolkitSubtitle}
                </p>
              </div>
              <Link
                href="/tools"
                className="inline-flex shrink-0 items-center gap-1 text-base font-semibold text-[#0055FF] hover:underline"
              >
                {dict.home.toolkitLink}
                <ChevronRight className="h-5 w-5" />
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap gap-2.5">
              {CURATED_TOOLKIT.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-sm font-semibold text-[#111318] transition hover:border-[#1D212A] hover:bg-[#1D212A] hover:text-white"
                >
                  {tool.label}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Blu Journal Preview */}
          {leadBlog && (
            <div>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0055FF]">
                    {dict.home.journalEyebrow}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318] sm:text-5xl">
                    {dict.home.journalTitle}
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1 text-base font-semibold text-[#0055FF] hover:underline"
                >
                  {dict.home.journalLink}
                  <ChevronRight className="h-5 w-5" />
                </Link>
              </div>

              <div className="mt-9 grid gap-7 lg:grid-cols-12">
                <Link
                  href={`/blog/${leadBlog.id}`}
                  className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition hover:border-[#1D212A] lg:col-span-7"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#1D212A]">
                    <img
                      src={getBlogPhoto(leadBlog.id, leadBlog.attchments)}
                      alt={leadBlog.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-7">
                    <p className="text-sm font-bold text-[#0055FF]">
                      {leadBlog.reading_minutes || 4} min read
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-extrabold text-[#111318] group-hover:text-[#0055FF]">
                      {leadBlog.title}
                    </h3>
                    {leadBlog.excerpt && (
                      <p className="mt-3 line-clamp-2 text-base leading-relaxed text-[#4B5563]">
                        {leadBlog.excerpt}
                      </p>
                    )}
                  </div>
                </Link>

                <div className="flex flex-col gap-5 lg:col-span-5">
                  {sideBlogs.map((b) => (
                    <Link
                      key={b.id}
                      href={`/blog/${b.id}`}
                      className="group flex gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/60 p-5 transition hover:border-[#1D212A] hover:bg-white"
                    >
                      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-[#1D212A]">
                        <img
                          src={getBlogPhoto(b.id, b.attchments)}
                          alt={b.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#525866]">
                          {b.reading_minutes || 3} min read
                        </p>
                        <h3 className="mt-1.5 line-clamp-2 font-display text-base font-extrabold text-[#111318] group-hover:text-[#0055FF]">
                          {b.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
