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
  Cable,
  ChevronDown,
  ChevronRight,
  Code2,
  Compass,
  IdCard,
  Layers,
  MapPin,
  Percent,
  Receipt,
  Search,
  Store,
  Users,
} from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';
import { journalPhoto, previewOf, readMinutes } from '@/lib/journal';
import { useLocale, useT } from '@/lib/i18n';
import { BluSelect } from '@/components/ui/BluSelect';
import { Badge } from '@/components/ui/Badge';
import { Button, LinkButton } from '@/components/ui/Button';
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
  { slug: 'electrical-industrial-wiring', name: 'Electrical & Wiring' },
  { slug: 'hvac-refrigeration', name: 'HVAC & Refrigeration' },
  { slug: 'solar-renewable-energy', name: 'Solar PV' },
  { slug: 'plumbing-mep', name: 'Plumbing & MEP' },
  { slug: 'automotive-heavy-machinery', name: 'Automotive & Machinery' },
];

/** Top 6 daily field tools validated by tradespeople — clean, zero noise. */
const FEATURED_OPEN_TOOLS = [
  { href: '/tools/business', label: 'LKR Invoices & Quotes', tag: 'Quotes', icon: Receipt },
  { href: '/tools/studio', label: 'Before & After Studio', tag: 'Proof', icon: Layers },
  { href: '/tools/pricing', label: 'Job Quote & Markup', tag: 'Margin', icon: Percent },
  { href: '/tools/field-math', label: 'Field Math & Conduit', tag: 'Math', icon: Compass },
  { href: '/tools/wire-sizing', label: 'Wire Gauge & MCB', tag: 'BS 7671', icon: Cable },
  { href: '/tools/crew', label: 'Crew Wages & Profit', tag: 'Crew', icon: Users },
];

function formatEmploymentType(type: string): string {
  return type
    .split('_')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join('-');
}

export function HomeClientView({ data }: { data: PublicHomeV1Payload | null }) {
  const tx = useT();
  const router = useRouter();
  const { dict } = useLocale();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [activeTradeFilter, setActiveTradeFilter] = useState<string>('');

  const priorityTrades = (data?.trades ?? []).filter((t) => t.tier === 1);
  const tradePills =
    priorityTrades.length > 0
      ? priorityTrades.map((t) => ({ slug: t.slug, name: t.name }))
      : DEFAULT_PRIORITY_TRADES;

  const allFeaturedPros = data?.featured_professionals ?? [];
  const visiblePros = activeTradeFilter
    ? allFeaturedPros.filter((p) => p.primary_category?.slug === activeTradeFilter)
    : allFeaturedPros;
  const featuredProjects = data?.featured_projects ?? [];
  const featuredCompanies = data?.featured_companies ?? [];
  const featuredOpportunities = data?.featured_opportunities ?? [];
  const blogs = data?.blogs ?? [];
  const leadBlog = blogs[0] ?? null;
  const sideBlogs = blogs.slice(1, 3);

  const districtOptions = [
    { value: '', label: dict.home.allDistricts },
    ...PRIORITY_DISTRICTS.map((d) => ({ value: d, label: tx(d) })),
  ];

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (searchQuery.trim()) qs.set('q', searchQuery.trim());
    if (selectedDistrict) qs.set('district', selectedDistrict);
    router.push(`/professionals${qs.toString() ? `?${qs.toString()}` : ''}`);
  }

  const prosGridClass =
    visiblePros.length === 1
      ? 'grid-cols-1 max-w-[380px]'
      : visiblePros.length === 2
        ? 'grid-cols-1 sm:grid-cols-2 max-w-[780px]'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="bg-blu-warm text-blu-ink">
      {/* BAND 1: FOCUSED DEEP NAVY HERO (3-Second Product Understanding) */}
      <section className="relative flex min-h-[540px] items-center overflow-x-clip border-b border-white/10 bg-blu-charcoal text-white lg:min-h-[620px]">
        <div className="blu-hero-glow pointer-events-none absolute inset-0" />

        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/workforce/hero-technician.jpg"
            alt=""
            aria-hidden="true"
            width={1600}
            height={1000}
            fetchPriority="high"
            className="h-full w-full object-cover object-[72%_25%] opacity-45 sm:opacity-65 lg:opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blu-charcoal via-blu-charcoal/90 via-50% to-blu-charcoal/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-blu-charcoal via-transparent to-blu-charcoal/40" />
        </div>

        <div className="blu-container relative z-10 py-14 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <p className="blu-peak-rule blu-stagger-1 font-mono text-xs font-bold uppercase tracking-[0.2em] text-blu-sky">
              {tx('Sri Lanka · Skilled Workforce Network & Open-Source Trade Tools')}
            </p>

            <h1 className="blu-stagger-2 mt-5 font-display text-[38px] font-extrabold leading-[1.04] tracking-[-0.04em] text-white sm:text-5xl lg:text-[66px]">
              {tx('Real skills.')}{' '}
              <br />
              {tx('Built to be seen')}
              <span className="text-blu-sky">.</span>
            </h1>

            <p className="blu-stagger-3 mt-5 max-w-xl text-base leading-[1.7] text-blu-darkSecondary sm:text-[18.5px]">
              {tx('A free professional profile and portfolio for Sri Lanka’s skilled workers, paired with free open-source calculators and job-site tools.')}
            </p>

            {/* Focused 2-Action Primary CTA Row */}
            <div className="blu-stagger-4 mt-8 flex flex-wrap items-center gap-3">
              <LinkButton href="/sign-up" variant="primary" size="lg">
                {tx('Create Free Profile')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/tools" variant="outlineDark" size="lg">
                <Code2 className="h-4 w-4 text-blu-sky" aria-hidden="true" />
                {tx('Open-Source Trade Tools')}
              </LinkButton>
            </div>

            {/* Clean Command Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-9 flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-blu-charcoal/85 p-2.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-darkMuted"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  name="q"
                  autoComplete="off"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tx('Search electrician, AC technician, solar, plumber…')}
                  aria-label={tx('Search skilled professionals')}
                  className="min-h-[48px] w-full rounded-xl bg-transparent py-2.5 pl-11 pr-3 text-sm text-white placeholder:text-blu-darkMuted focus:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky sm:text-[15px]"
                />
              </div>

              <BluSelect
                value={selectedDistrict}
                onChange={setSelectedDistrict}
                options={districtOptions}
                ariaLabel={tx('Filter by district')}
                name="district"
                theme="dark"
                size="md"
                className="w-full sm:w-48"
              />

              <Button type="submit" variant="primary" size="md" className="shrink-0 rounded-xl px-6">
                {tx('Find Pros')}
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* BAND 2: TWO-PILLAR PLATFORM BENTO (Instant Clarity: Career Platform + Open-Source Tools) */}
      <section className="py-12 sm:py-16">
        <div className="blu-container">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Pillar 1: Skilled Professional Growth, Profile & BLU Match */}
            <div className="blu-bento-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blu-ice px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blu-electric">
                  <IdCard className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('01 · Professional Identity & Jobs')}
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-[28px]">
                  {tx('Your permanent career profile — free forever.')}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-blu-inkSecondary">
                  {tx('Showcase real completed projects, NVQ credentials, and a downloadable Digital BLU Card with QR. Match directly with clients on WhatsApp via BLU Match with zero commission.')}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                  <Link
                    href="/professionals"
                    className="rounded-2xl border border-blu-border bg-blu-warm/60 p-3.5 transition-colors hover:border-blu-electric hover:bg-white"
                  >
                    <p className="font-display font-bold text-blu-ink">{tx('Find Skilled Pros')}</p>
                    <p className="mt-0.5 text-blu-inkMuted">{tx('25 Sri Lankan districts')}</p>
                  </Link>
                  <Link
                    href="/match"
                    className="rounded-2xl border border-blu-border bg-blu-warm/60 p-3.5 transition-colors hover:border-blu-electric hover:bg-white"
                  >
                    <p className="font-display font-bold text-blu-ink">{tx('BLU Match')}</p>
                    <p className="mt-0.5 text-blu-inkMuted">{tx('Post or swipe jobs free')}</p>
                  </Link>
                  <Link
                    href="/jobs"
                    className="rounded-2xl border border-blu-border bg-blu-warm/60 p-3.5 transition-colors hover:border-blu-electric hover:bg-white"
                  >
                    <p className="font-display font-bold text-blu-ink">{tx('Domestic Careers')}</p>
                    <p className="mt-0.5 text-blu-inkMuted">{tx('Direct employer roles')}</p>
                  </Link>
                  <Link
                    href="/hardware"
                    className="rounded-2xl border border-blu-border bg-blu-warm/60 p-3.5 transition-colors hover:border-blu-electric hover:bg-white"
                  >
                    <p className="font-display font-bold text-blu-ink">{tx('Hardware Directory')}</p>
                    <p className="mt-0.5 text-blu-inkMuted">{tx('Approved local suppliers')}</p>
                  </Link>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-blu-border/70 pt-5">
                <LinkButton href="/sign-up" variant="charcoal" size="sm">
                  {tx('Create Free Profile')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </LinkButton>
                <Link
                  href="/match?mode=post"
                  className="inline-flex min-h-[40px] items-center gap-1 px-2 text-xs font-semibold text-blu-electric hover:underline"
                >
                  {tx('Need a job done? Post in 30s')}
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Pillar 2: Open-Source Trade Toolkit for the BLU Worker Community */}
            <div className="blu-bento-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blu-sky">
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {tx('02 · Open-Source Community Toolkit')}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    {tx('100% Free · Instant Local Downloads')}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-[28px]">
                  {tx('Open-source field tools built for Sri Lankan tradespeople.')}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-blu-inkSecondary">
                  {tx('No paywalls, no sign-in required. Size wires and AC loads, calculate true LKR job margins, track crew wages, and send A4 quotes or before-and-after proof straight on WhatsApp.')}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {FEATURED_OPEN_TOOLS.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="group flex flex-col justify-between rounded-2xl border border-blu-border bg-blu-warm/55 p-4 transition-[border-color,background-color,transform] duration-150 hover:border-blu-electric hover:bg-white active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blu-charcoal text-white transition-colors duration-150 group-hover:bg-blu-electric">
                          <tool.icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-blu-inkMuted">
                          {tx(tool.tag)}
                        </span>
                      </div>
                      <p className="mt-3 flex items-center justify-between gap-1 font-display text-[13.5px] font-bold text-blu-ink group-hover:text-blu-electric">
                        <span className="truncate">{tx(tool.label)}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-blu-border/70 pt-5">
                <LinkButton href="/tools" variant="primary" size="sm">
                  {tx('Explore All Free Tools')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </LinkButton>
                <Link
                  href="/tools#request-tool"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-blu-inkSecondary hover:text-blu-electric"
                >
                  <Code2 className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                  {tx('Need a custom tool? Request one for the community →')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3: PUBLISHED PROFESSIONALS & PROOF-OF-WORK */}
      <section className="border-y border-blu-border bg-white py-14 sm:py-20">
        <div className="blu-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="blu-eyebrow">{dict.home.prosEyebrow}</p>
              <h2 className="type-h2 mt-2 text-blu-ink">{dict.home.prosTitle}</h2>
            </div>
            <Link
              href="/professionals"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1 text-sm font-semibold text-blu-electric hover:underline"
            >
              {dict.home.prosLink}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Clean Trade Filter Tabs */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={activeTradeFilter === ''}
              onClick={() => setActiveTradeFilter('')}
              className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
                activeTradeFilter === ''
                  ? 'bg-blu-charcoal text-white'
                  : 'bg-blu-warm text-blu-inkSecondary hover:bg-blu-ice hover:text-blu-ink'
              }`}
            >
              {tx('All Trades')}
            </button>
            {tradePills.map((t) => {
              const active = activeTradeFilter === t.slug;
              return (
                <button
                  key={t.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveTradeFilter(active ? '' : t.slug)}
                  className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
                    active
                      ? 'bg-blu-charcoal text-white'
                      : 'bg-blu-warm text-blu-inkSecondary hover:bg-blu-ice hover:text-blu-ink'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          {visiblePros.length > 0 ? (
            <div className={`mt-7 grid gap-6 ${prosGridClass}`}>
              {visiblePros.map((pro) => (
                <Link
                  key={pro.slug}
                  href={`/in/${pro.slug}`}
                  className="blu-bento-card blu-bento-card-interactive group flex flex-col justify-between overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                >
                  <div>
                    <div className="h-28 w-full overflow-hidden bg-blu-charcoal sm:h-32">
                      {pro.featured_project_cover || pro.cover_url ? (
                        <img
                          src={resolveMediaUrl(pro.featured_project_cover || pro.cover_url) || ''}
                          alt={tx('{0} work showcase', [pro.name])}
                          width={640}
                          height={256}
                          loading="lazy"
                          className="blu-img-zoom h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-end bg-gradient-to-br from-blu-charcoal to-blu-charcoal2 p-4">
                          <span className="type-meta text-blu-actionDark">
                            {pro.primary_category?.name || tx('Blu Professional')}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {pro.avatar_url ? (
                            <img
                              src={resolveMediaUrl(pro.avatar_url) || ''}
                              alt={pro.name}
                              width={48}
                              height={48}
                              loading="lazy"
                              className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-blu-border"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blu-charcoal font-display text-sm font-bold text-white">
                              {pro.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="type-title truncate text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                              {pro.name}
                            </h3>
                            <p className="mt-0.5 line-clamp-1 text-sm text-blu-inkSecondary">
                              {pro.headline}
                            </p>
                          </div>
                        </div>
                        {pro.verification.identity_verified && (
                          <BadgeCheck
                            className="h-5 w-5 shrink-0 text-blu-electric"
                            aria-label={tx('Identity Verified')}
                          />
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-blu-inkSecondary">
                        {pro.district && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blu-warm px-2.5 py-1">
                            <MapPin className="h-3.5 w-3.5 text-blu-inkMuted" aria-hidden="true" />
                            {tx(pro.district)}
                          </span>
                        )}
                        {pro.years_experience > 0 && (
                          <span className="rounded-full bg-blu-warm px-2.5 py-1 tabular-nums">
                            {tx('{0} yrs exp', [pro.years_experience])}
                          </span>
                        )}
                        {pro.highest_nvq_level && (
                          <Badge variant="neutral">{tx('NVQ {0}', [pro.highest_nvq_level])}</Badge>
                        )}
                        {pro.open_to_work && <Badge variant="openToWork">{dict.badges.openToWork}</Badge>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-blu-border/70 px-5 py-3.5 text-xs font-semibold">
                    <span className="tabular-nums text-blu-inkMuted">
                      {pro.projects_count === 1 ? tx('1 project') : tx('{0} projects', [pro.projects_count])}
                    </span>
                    <span className="inline-flex items-center gap-1 text-blu-electric">
                      {tx('View Profile')}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="blu-bento-card mt-7 flex flex-col items-start justify-between gap-5 bg-blu-warm/60 p-7 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <h3 className="font-display text-xl font-extrabold text-blu-ink">
                  {activeTradeFilter
                    ? tx('Be the first published specialist in this trade.')
                    : tx('Publish your verified skilled-trade profile free on BLU.')}
                </h3>
                <p className="mt-1.5 text-sm text-blu-inkSecondary">
                  {tx('BLU never lists fake worker profiles. Create yours in under 2 minutes.')}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {activeTradeFilter && (
                  <Button variant="outline" size="sm" onClick={() => setActiveTradeFilter('')}>
                    {tx('Show All Trades')}
                  </Button>
                )}
                <LinkButton href="/sign-up" variant="primary" size="sm">
                  {tx('Create Free Profile')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </LinkButton>
              </div>
            </div>
          )}

          {featuredProjects.length > 0 && (
            <div className="mt-12 border-t border-blu-border pt-10">
              <div className="flex items-center justify-between gap-4">
                <p className="type-meta text-blu-inkMuted">{tx('Featured Proof-of-Work')}</p>
                <Link href="/professionals" className="text-xs font-semibold text-blu-electric hover:underline">
                  {tx('Browse portfolios →')}
                </Link>
              </div>
              <div
                className={`mt-5 grid gap-5 ${
                  featuredProjects.length === 1
                    ? 'grid-cols-1'
                    : featuredProjects.length === 2
                      ? 'sm:grid-cols-2'
                      : 'sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {featuredProjects.slice(0, 3).map((project) => (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    className="blu-bento-card blu-bento-card-interactive group overflow-hidden"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-blu-charcoal">
                      {project.cover_url && (
                        <img
                          src={resolveMediaUrl(project.cover_url) || ''}
                          alt={project.title}
                          width={640}
                          height={400}
                          loading="lazy"
                          className="blu-img-zoom h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-bold text-blu-electric">
                        {project.has_before_after ? tx('Before & After · ') : ''}
                        {tx(project.district) || tx('Sri Lanka')}
                      </p>
                      <h4 className="mt-1 line-clamp-1 font-display text-base font-extrabold text-blu-ink group-hover:text-blu-electric">
                        {project.title}
                      </h4>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* BAND 4: INTERACTIVE LIVE HANDLE & DIGITAL BLU CARD STUDIO */}
      <section className="relative overflow-hidden border-b border-white/10 bg-blu-charcoal py-14 text-white sm:py-20">
        <div className="blu-container relative z-10">
          <BluIdentityShowcase />
        </div>
      </section>

      {/* BAND 5: CAREERS, EMPLOYERS & HARDWARE NETWORK */}
      <section className="py-14 sm:py-20">
        <div className="blu-container space-y-12">
          {/* Live Opportunities (only expanded if openings exist; otherwise clean compact CTA strip) */}
          {featuredOpportunities.length > 0 ? (
            <div>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="blu-eyebrow">{dict.home.careersEyebrow}</p>
                  <h2 className="type-h2 mt-2 text-blu-ink">{dict.home.careersTitle}</h2>
                </div>
                <Link href="/jobs" className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-blu-electric hover:underline">
                  {dict.home.careersLink}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="blu-bento-card mt-6 divide-y divide-blu-border overflow-hidden">
                {featuredOpportunities.slice(0, 4).map((job) => (
                  <Link
                    key={job.slug}
                    href={`/jobs/${job.slug}`}
                    className="group flex flex-col justify-between gap-4 p-5 transition-colors duration-150 hover:bg-blu-warm/50 sm:px-7 lg:flex-row lg:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-blu-inkSecondary">
                        {job.company && (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-blu-ink">
                            <Building2 className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                            {job.company.name}
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{tx('{0}, Sri Lanka', [job.district])}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-extrabold text-blu-ink group-hover:text-blu-electric">
                        {job.title}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge variant="charcoal">{formatEmploymentType(job.employment_type)}</Badge>
                        {job.min_nvq_level && (
                          <Badge variant="identity">{tx('Min NVQ {0}', [job.min_nvq_level])}</Badge>
                        )}
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blu-electric">
                      {tx('Review & Apply')}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {/* Clean 2-Card Bento Strip: Employers + Hardware Directory */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="blu-bento-card flex flex-col justify-between border-white/15 bg-blu-charcoal p-7 text-white sm:p-8">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blu-sky">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('For Sri Lankan Employers')}
                </p>
                <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
                  {tx('Hire NVQ technicians directly across Sri Lanka.')}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-blu-darkSecondary">
                  {tx('Register a verified company page, post full-time or apprenticeship roles, and confirm worker affiliations with zero agency commissions.')}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton href="/companies/register" variant="primary" size="sm">
                  {tx('Register Company Free')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </LinkButton>
                <LinkButton href="/jobs" variant="outlineDark" size="sm">
                  {tx('Browse Careers')}
                </LinkButton>
              </div>
            </div>

            <div className="blu-bento-card flex flex-col justify-between p-7 sm:p-8">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blu-electric">
                  <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('25-District Supplier Network')}
                </p>
                <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
                  {tx('Find electrical, plumbing & solar hardware near your site.')}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-blu-inkSecondary">
                  {tx('Search hundreds of approved hardware shops and switchgear counters across Colombo, Gampaha, Kandy, Galle, and every district — or list your store free.')}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton href="/hardware" variant="charcoal" size="sm">
                  {tx('Browse Hardware Directory')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </LinkButton>
                <LinkButton href="/hardware#list-hardware-store" variant="outline" size="sm">
                  {tx('List Your Store')}
                </LinkButton>
              </div>
            </div>
          </div>

          {featuredCompanies.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCompanies.slice(0, 3).map((comp) => (
                <Link
                  key={comp.slug}
                  href={`/company/${comp.slug}`}
                  className="blu-bento-card blu-bento-card-interactive group flex items-center justify-between gap-4 p-5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blu-charcoal font-display text-xs font-extrabold text-white">
                      {comp.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="truncate font-display text-base font-extrabold text-blu-ink group-hover:text-blu-electric">
                          {comp.name}
                        </h4>
                        {comp.is_verified && (
                          <BadgeCheck className="h-4 w-4 shrink-0 text-blu-electric" aria-label={tx('Verified Employer')} />
                        )}
                      </div>
                      <p className="truncate text-xs text-blu-inkSecondary">
                        {tx(comp.district) || tx('Sri Lanka')}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold tabular-nums text-blu-electric">
                    <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                    {comp.active_jobs_count}
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Concise BLU Journal Spotlight */}
          {leadBlog && (
            <div>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="blu-eyebrow">{dict.home.journalEyebrow}</p>
                  <h2 className="type-h2 mt-2 text-blu-ink">{dict.home.journalTitle}</h2>
                </div>
                <Link href="/blog" className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-blu-electric hover:underline">
                  {dict.home.journalLink}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-12">
                <Link
                  href={`/blog/${leadBlog.id}`}
                  className="blu-bento-card blu-bento-card-interactive group overflow-hidden lg:col-span-7"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-blu-charcoal">
                    <img
                      src={journalPhoto(leadBlog).src}
                      alt={leadBlog.title}
                      width={960}
                      height={540}
                      loading="lazy"
                      className="blu-img-zoom h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-bold tabular-nums text-blu-electric">
                      {tx('{0} min read', [readMinutes(leadBlog)])}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-extrabold text-blu-ink group-hover:text-blu-electric">
                      {leadBlog.title}
                    </h3>
                    {previewOf(leadBlog) && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-blu-inkSecondary">
                        {previewOf(leadBlog)}
                      </p>
                    )}
                  </div>
                </Link>

                <div className="flex flex-col gap-5 lg:col-span-5">
                  {sideBlogs.map((b) => (
                    <Link
                      key={b.id}
                      href={`/blog/${b.id}`}
                      className="blu-bento-card blu-bento-card-interactive group flex flex-1 items-center gap-4 p-5"
                    >
                      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-blu-charcoal">
                        <img
                          src={journalPhoto(b).small}
                          alt={b.title}
                          width={112}
                          height={96}
                          loading="lazy"
                          className="blu-img-zoom h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold tabular-nums text-blu-inkMuted">
                          {tx('{0} min read', [readMinutes(b)])}
                        </p>
                        <h3 className="mt-1 line-clamp-2 font-display text-base font-extrabold text-blu-ink group-hover:text-blu-electric">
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

      {/* BAND 6: COMPACT COLLAPSIBLE AEO FAQ (Zero Visual Clutter, 100% Indexable HTML) */}
      <section className="blu-home-faq border-t border-blu-border bg-white py-14 sm:py-16">
        <div className="blu-container max-w-4xl">
          <p className="blu-eyebrow">{tx('Quick Answers')}</p>
          <h2 className="type-h2 mt-2 text-blu-ink">{tx('Common Questions About BLU')}</h2>

          <div className="mt-6 divide-y divide-blu-border rounded-2xl border border-blu-border bg-blu-warm/35">
            {[
              {
                q: tx('What is BLU Sri Lanka?'),
                a: tx('BLU (blu.lk), operated by Blu Innovations (Private) Limited in Colombo, is Sri Lanka’s professional network, visual portfolio platform, commission-free job matcher (BLU Match), domestic career hub, approved hardware supplier directory, and free open-source trade tool suite built for electricians, HVAC technicians, solar installers, plumbers, mechanics, contractors, and NVQ graduates.'),
              },
              {
                q: tx('How does BLU Match connect homeowners and businesses with tradespeople?'),
                a: tx('On BLU Match (blu.lk/match), homeowners and businesses post a repair or installation job in 30 seconds with a photo, district, and budget. Up to 5 skilled professionals match and quote directly on WhatsApp with zero commission and optional signed warranty PDFs.'),
              },
              {
                q: tx('How does BLU verify technician identity and NVQ qualifications?'),
                a: tx('BLU clearly separates verified credentials from self-declared profile details. Identity Verified confirms private review of a government NIC and live selfie, while Qualification Verified confirms administrative review of NVQ (Levels 1-7), TVEC, NAITA, VTA, CGTTI, or trade certificates.'),
              },
              {
                q: tx('What is a digital BLU Card and how do tradespeople share it?'),
                a: tx('Every published BLU Profile includes a free digital BLU Card at blu.lk/in/username/card featuring your portrait, verified status, scannable QR code, WhatsApp share link, one-tap .vcf contact download, high-resolution PNG card export, and a printable PDF business card.'),
              },
              {
                q: tx('Are BLU’s open-source trade calculators and hardware directory free to use?'),
                a: tx('Yes. Every browser-native calculator, Before & After photo studio, LKR quotation generator, job markup calculator, field-math sizer, crew wage tracker, and signed warranty PDF tool plus the 25-district Hardware Directory are free with instant local downloads and zero worker fees.'),
              },
              {
                q: tx('How can Sri Lankan employers hire across all 25 districts on BLU?'),
                a: tx('Engineering companies, solar EPCs, workshops, and contractors register a Company Page on BLU, complete business registration verification, publish domestic full-time, contract, or apprenticeship roles, verify employee affiliations, and filter NVQ-qualified technicians across all 25 districts.'),
              },
            ].map((item, idx) => (
              <details key={item.q} open={idx === 0} className="group px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm font-bold text-blu-ink sm:text-base [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-blu-inkMuted transition-transform duration-150 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-blu-inkSecondary">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
