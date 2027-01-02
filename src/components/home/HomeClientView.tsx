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
  MapPin,
  Search,
  Wrench,
} from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';
import { journalPhoto, previewOf, readMinutes } from '@/lib/journal';
import { useLocale, useT } from '@/lib/i18n';
import { BluSelect } from '@/components/ui/BluSelect';
import { Badge } from '@/components/ui/Badge';
import { Button, LinkButton } from '@/components/ui/Button';
import { BluIdentityShowcase } from '@/components/home/BluIdentityShowcase';
import { OpportunitiesDemoPreviewSection } from '@/components/showcase/SectionDemoPreviews';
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

const CURATED_TOOLKIT = [
  { href: '/tools/warranty', label: 'Signed Warranty Certificate' },
  { href: '/tools/studio', label: 'Before & After Studio' },
  { href: '/tools/business', label: 'LKR Invoices & Quotes' },
  { href: '/tools/crew', label: 'Crew Wages & Profit' },
  { href: '/tools/hvac', label: 'AC BTU & Pipe Sizer' },
  { href: '/tools/plumbing', label: 'Plumbing & Pump Sizer' },
  { href: '/tools/wire-sizing', label: 'Wire Gauge & MCB Sizer' },
  { href: '/tools/solar', label: 'Solar PV & CEB Sizer' },
  { href: '/tools/estimate', label: '16 Trade Estimators' },
  { href: '/tools/handover', label: 'Site Handover Checklist' },
  { href: '/tools/electricity', label: 'CEB Power & AC Calculator' },
  { href: '/tools/sign', label: 'Visual PDF Signer' },
  { href: '/tools/qr', label: 'QR Code Studio' },
  { href: '/hardware', label: 'Hardware Near Me' },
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
  const sideBlogs = blogs.slice(1, 4);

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

  // Keep cards compact and proportional even when only 1 or 2 professionals are published
  const prosGridClass =
    visiblePros.length === 1
      ? 'grid-cols-1 max-w-[380px]'
      : visiblePros.length === 2
        ? 'grid-cols-1 sm:grid-cols-2 max-w-[780px]'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="bg-blu-surface text-blu-ink">
      {/* BAND 1: FULL-BLEED NESTJS-INSPIRED DEEP CHARCOAL ATMOSPHERIC HERO */}
      <section className="relative flex min-h-[590px] items-center overflow-x-clip border-b border-white/10 bg-blu-charcoal text-white lg:min-h-[690px]">
        <div className="blu-hero-glow pointer-events-none absolute inset-0" />

        {/* Authentic Sri Lankan skilled-workforce editorial photography blended into Deep Navy */}
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/workforce/hero-technician.jpg"
            alt=""
            aria-hidden="true"
            width={1600}
            height={1000}
            fetchPriority="high"
            className="h-full w-full object-cover object-[72%_25%] opacity-50 sm:opacity-70 lg:opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blu-charcoal via-blu-charcoal/88 via-48% to-blu-charcoal/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-blu-charcoal via-transparent to-blu-charcoal/40" />
        </div>

        <div className="blu-container relative z-10 py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <p className="blu-peak-rule blu-stagger-1 font-mono text-xs font-bold uppercase tracking-[0.2em] text-blu-sky">
              {dict.home.kicker}
            </p>

            <h1 className="blu-stagger-2 mt-6 font-display text-[42px] font-extrabold leading-[1.03] tracking-[-0.04em] text-white sm:text-6xl lg:text-[72px]">
              {dict.home.heroLine1}{' '}
              <br />
              {dict.home.heroLine2}
              <span className="text-blu-electric">.</span>
            </h1>

            <p className="blu-stagger-3 mt-6 max-w-2xl text-[17.5px] leading-[1.7] text-blu-darkSecondary sm:text-[20px]">
              {dict.home.heroSubtitle}
            </p>

            {/* Primary CTA Row */}
            <div className="blu-stagger-4 mt-9 flex flex-wrap items-center gap-3.5">
              <LinkButton href="/sign-up" variant="primary" size="lg">
                {dict.home.ctaPrimary}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/professionals" variant="outlineDark" size="lg">
                {dict.home.ctaSecondary}
              </LinkButton>
              <Link
                href="/jobs"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-base font-semibold text-blu-actionDark transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky"
              >
                {dict.home.ctaCareers}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Charcoal Command Discovery Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-10 flex flex-col gap-3 rounded-panel border border-white/15 bg-blu-charcoal/85 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-blu-darkMuted"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  name="q"
                  autoComplete="off"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`${dict.home.searchPlaceholder.replace(/\.\.\.$/, '')}…`}
                  aria-label={tx('Search skilled professionals')}
                  className="min-h-[50px] w-full rounded-control bg-transparent py-3 pl-12 pr-3 text-base text-white placeholder:text-blu-darkMuted focus:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky"
                />
              </div>

              <BluSelect
                value={selectedDistrict}
                onChange={setSelectedDistrict}
                options={districtOptions}
                ariaLabel={tx('Filter by district')}
                name="district"
                theme="dark"
                size="lg"
                className="w-full sm:w-52"
              />

              <Button type="submit" variant="primary" size="md" className="shrink-0 rounded-control px-7">
                {dict.home.searchButton}
              </Button>
            </form>

            <p className="mt-5 text-sm leading-relaxed text-blu-darkMuted">
              {dict.home.trustLine}
            </p>
          </div>
        </div>
      </section>

      {/* Blu Match banner */}
      <section aria-label={tx('Blu Match')} className="border-b border-blu-border bg-blu-electricTint">
        <div className="blu-container flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-lg font-extrabold tracking-[-0.02em] text-blu-ink">{tx('Need a job done? Try Blu Match')}</p>
            <p className="mt-0.5 text-sm text-blu-inkSecondary">
              {tx('Post it in 30 seconds. Up to 5 pros match and quote you on WhatsApp.')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <LinkButton href="/match?mode=post" size="sm">
              {tx('Post a Job')}
            </LinkButton>
            <LinkButton href="/match?mode=swipe" size="sm" variant="outline">
              {tx('Swipe Open Jobs')}
            </LinkButton>
          </div>
        </div>
      </section>

      {/* BAND 2: WORK-FIRST TALENT & PROOF-OF-WORK SHOWCASE (Pure White #FFFFFF, Zero Empty Grid Voids) */}
      <section className="border-b border-blu-border bg-blu-surface py-16 sm:py-24 lg:py-28">
        <div className="blu-container">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="blu-eyebrow">{dict.home.prosEyebrow}</p>
              <h2 className="type-h2 mt-3 text-blu-ink">{dict.home.prosTitle}</h2>
            </div>
            <Link
              href="/professionals"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg text-base font-semibold text-blu-ink transition-colors duration-150 hover:text-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
            >
              {dict.home.prosLink}
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>

          {/* Architectural Trade Filter Pills (wraps cleanly on mobile, hairline underline on lg+) */}
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-blu-border pb-2 lg:flex-nowrap lg:gap-6 lg:pb-0">
            <button
              type="button"
              aria-pressed={activeTradeFilter === ''}
              onClick={() => setActiveTradeFilter('')}
              className={`shrink-0 whitespace-nowrap border-b-2 pb-3.5 text-sm font-semibold transition-[border-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                activeTradeFilter === ''
                  ? 'border-blu-ink text-blu-ink'
                  : 'border-transparent text-blu-inkMuted hover:text-blu-ink'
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
                  className={`shrink-0 whitespace-nowrap border-b-2 pb-3.5 text-sm font-semibold transition-[border-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                    active
                      ? 'border-blu-ink text-blu-ink'
                      : 'border-transparent text-blu-inkMuted hover:text-blu-ink'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
            <Link
              href="/categories"
              className="ml-auto hidden shrink-0 items-center gap-1 rounded-sm pb-3.5 text-sm font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric lg:inline-flex"
            >
              {dict.home.tradesAllLink}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Adaptive Published Professionals Showcase */}
          {visiblePros.length > 0 ? (
            <div className={`mt-8 grid gap-6 ${prosGridClass}`}>
              {visiblePros.map((pro) => (
                <Link
                  key={pro.slug}
                  href={`/in/${pro.slug}`}
                  className="blu-hover-lift group flex flex-col justify-between overflow-hidden rounded-panel border border-blu-border bg-blu-surface transition-[border-color,box-shadow] duration-150 hover:border-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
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

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-blu-inkSecondary">
                        {pro.district && (
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <MapPin className="h-4 w-4 text-blu-inkMuted" aria-hidden="true" />
                            {tx(pro.district)}
                          </span>
                        )}
                        {pro.years_experience > 0 && (
                          <span className="tabular-nums">{tx('· {0} yrs exp', [pro.years_experience])}</span>
                        )}
                        {pro.highest_nvq_level && (
                          <Badge variant="neutral">{tx('NVQ {0}', [pro.highest_nvq_level])}</Badge>
                        )}
                        {pro.open_to_work && <Badge variant="openToWork">{dict.badges.openToWork}</Badge>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-blu-border/70 px-5 py-3.5 text-sm">
                    <span className="font-medium tabular-nums text-blu-inkMuted">
                      {pro.projects_count === 1 ? tx('1 project') : tx('{0} projects', [pro.projects_count])}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-blu-electric">
                      {tx('View Profile')}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-panel border border-blu-border bg-blu-warm p-7 sm:flex-row sm:items-center sm:p-9">
              <div className="max-w-xl">
                <p className="type-meta text-blu-electric">{tx('Directory Open')}</p>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-blu-ink">
                  {activeTradeFilter
                    ? tx('Be the first published specialist in this trade.')
                    : tx('Be among the first verified Sri Lankan technicians published on Blu.')}
                </h3>
                <p className="mt-2 text-base text-blu-inkSecondary">
                  {tx('Blu never publishes fabricated profiles. Browse all published trades or create your own verified Blu Profile for free.')}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {activeTradeFilter && (
                  <Button variant="outline" size="md" onClick={() => setActiveTradeFilter('')}>
                    {tx('Show All Trades')}
                  </Button>
                )}
                <LinkButton href="/sign-up" variant="primary" size="md">
                  {tx('Create Free Profile')}
                  <ArrowRight className="h-4 w-4" />
                </LinkButton>
              </div>
            </div>
          )}

          {/* Adaptive Proof-of-Work Spotlight (1 project = wide editorial feature; 2+ = balanced grid) */}
          {featuredProjects.length > 0 && (
            <div className="mt-14 border-t border-blu-border pt-12">
              <div className="flex items-center justify-between gap-4">
                <p className="type-meta text-blu-inkMuted">{tx('Featured Proof-of-Work')}</p>
                <Link
                  href="/professionals"
                  className="text-sm font-semibold text-blu-electric hover:underline"
                >
                  {tx('Browse portfolios →')}
                </Link>
              </div>

              {featuredProjects.length === 1 ? (
                <Link
                  href={`/projects/${featuredProjects[0].slug}`}
                  className="blu-hover-lift group mt-5 grid overflow-hidden rounded-panel border border-blu-border bg-blu-warm transition-[border-color] duration-150 hover:border-blu-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 lg:grid-cols-12"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-blu-charcoal lg:col-span-6 lg:aspect-auto">
                    {featuredProjects[0].cover_url && (
                      <img
                        src={resolveMediaUrl(featuredProjects[0].cover_url) || ''}
                        alt={featuredProjects[0].title}
                        width={800}
                        height={500}
                        loading="lazy"
                        className="blu-img-zoom h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {featuredProjects[0].has_before_after && (
                          <Badge variant="identity">{tx('Before & After')}</Badge>
                        )}
                        <Badge variant="neutral">
                          {featuredProjects[0].district || tx('Sri Lanka')}
                        </Badge>
                      </div>
                      <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink transition-colors duration-150 group-hover:text-blu-electric sm:text-3xl">
                        {featuredProjects[0].title}
                      </h3>
                      {featuredProjects[0].professional && (
                        <p className="mt-3 text-base text-blu-inkSecondary">
                          {tx('Documented by {0}', [featuredProjects[0].professional.name])}
                        </p>
                      )}
                    </div>
                    <div className="mt-8 inline-flex items-center gap-2 text-base font-semibold text-blu-electric">
                      {tx('Inspect Project Case Study')}
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              ) : (
                <div
                  className={`mt-5 grid gap-6 ${
                    featuredProjects.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {featuredProjects.slice(0, 3).map((project) => (
                    <Link
                      key={project.slug}
                      href={`/projects/${project.slug}`}
                      className="blu-hover-lift group overflow-hidden rounded-panel border border-blu-border bg-blu-surface transition-[border-color] duration-150 hover:border-blu-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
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
                      <div className="p-5 sm:p-6">
                        <p className="text-xs font-bold text-blu-electric">
                          {project.has_before_after ? tx('Before & After · ') : ''}
                          {tx(project.district) || tx('Sri Lanka')}
                        </p>
                        <h4 className="mt-1.5 line-clamp-1 font-display text-lg font-extrabold text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                          {project.title}
                        </h4>
                        {project.professional && (
                          <p className="mt-1.5 text-sm text-blu-inkSecondary">
                            {tx('by {0}', [project.professional.name])}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* BAND 3: INTERACTIVE CHARCOAL LIVE HANDLE & DIGITAL BLU CARD STUDIO */}
      <section className="relative overflow-hidden border-b border-white/10 bg-blu-charcoal py-16 text-white sm:py-24 lg:py-28">
        <div className="blu-container relative z-10">
          <BluIdentityShowcase />
        </div>
      </section>

      {/* BAND 4: SWISS TYPOGRAPHIC DOMESTIC CAREERS INDEX (Warm White #F7F6F2) */}
      <section className="border-b border-blu-border bg-blu-warm py-16 sm:py-24 lg:py-28">
        <div className="blu-container space-y-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="blu-eyebrow">{dict.home.careersEyebrow}</p>
              <h2 className="type-h2 mt-3 text-blu-ink">{dict.home.careersTitle}</h2>
              <p className="type-body mt-3 text-blu-inkSecondary">{dict.home.careersSubtitle}</p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-base font-semibold text-blu-electric hover:underline"
            >
              {dict.home.careersLink}
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>

          {/* Swiss Architectural Hairline List (Scales cleanly from 1 opening to 20 with zero empty voids) */}
          {featuredOpportunities.length > 0 ? (
            <div className="overflow-hidden rounded-panel border border-blu-border bg-blu-surface divide-y divide-blu-border">
              {featuredOpportunities.slice(0, 6).map((job) => (
                <Link
                  key={job.slug}
                  href={`/jobs/${job.slug}`}
                  className="group flex flex-col justify-between gap-5 p-6 transition-colors duration-150 hover:bg-blu-warm/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blu-electric sm:px-8 sm:py-7 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm text-blu-inkSecondary">
                      {job.company && (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-blu-ink">
                          <Building2 className="h-4 w-4 text-blu-electric" aria-hidden="true" />
                          {job.company.name}
                          {job.company.is_verified && (
                            <BadgeCheck
                              className="h-4 w-4 text-blu-electric"
                              aria-label={tx('Verified Employer')}
                            />
                          )}
                        </span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-blu-inkMuted" aria-hidden="true" />
                        {tx('{0}, Sri Lanka', [job.district])}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-extrabold tracking-[-0.025em] text-blu-ink transition-colors duration-150 group-hover:text-blu-electric sm:text-2xl">
                      {job.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant="charcoal">{formatEmploymentType(job.employment_type)}</Badge>
                      {job.trade_category && (
                        <Badge variant="neutral">{job.trade_category.name}</Badge>
                      )}
                      {job.min_nvq_level && (
                        <Badge variant="identity">{tx('Min NVQ {0}', [job.min_nvq_level])}</Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 lg:shrink-0 lg:flex-col lg:items-end">
                    <span className="rounded-full bg-blu-verifiedTint px-3.5 py-1.5 text-sm font-bold text-emerald-800 tabular-nums">
                      {job.salary_visibility === 'public' && (job.salary_min || job.salary_max)
                        ? `${job.salary_currency || 'LKR'} ${job.salary_min?.toLocaleString() || ''}${job.salary_min && job.salary_max ? ' - ' : ''}${job.salary_max?.toLocaleString() || ''}`
                        : tx('Remuneration negotiable')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blu-electric">
                      {tx('Review & Apply')}
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <OpportunitiesDemoPreviewSection />
          )}

          {/* Adaptive Verified Employers Row */}
          {featuredCompanies.length > 0 && (
            <div className="pt-2">
              <div className="flex items-center justify-between gap-4">
                <p className="type-meta text-blu-inkMuted">{tx('Verified & Registered Employers')}</p>
                <Link
                  href="/companies"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-blu-electric hover:underline"
                >
                  {tx('All companies')}
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
              <div
                className={`mt-4 grid gap-4 ${
                  featuredCompanies.length === 1
                    ? 'grid-cols-1'
                    : featuredCompanies.length === 2
                      ? 'sm:grid-cols-2'
                      : 'sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {featuredCompanies.slice(0, 3).map((comp) => (
                  <Link
                    key={comp.slug}
                    href={`/company/${comp.slug}`}
                    className="blu-hover-lift group flex flex-col justify-between gap-4 rounded-panel border border-blu-border bg-blu-surface p-6 transition-[border-color] duration-150 hover:border-blu-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-blu-charcoal font-display text-sm font-extrabold text-white">
                        {comp.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="truncate font-display text-lg font-extrabold text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                            {comp.name}
                          </h4>
                          {comp.is_verified && (
                            <BadgeCheck
                              className="h-4 w-4 shrink-0 text-blu-electric"
                              aria-label={tx('Verified Employer')}
                            />
                          )}
                        </div>
                        <p className="mt-0.5 text-sm text-blu-inkSecondary">
                          {comp.industry || tx('Skilled Trades')} · {tx(comp.district) || tx('Sri Lanka')}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-sm font-bold text-blu-ink tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="h-4 w-4 text-blu-electric" aria-hidden="true" />
                        {comp.active_jobs_count === 1 ? tx('1 open role') : tx('{0} open roles', [comp.active_jobs_count])}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-blu-inkMuted transition-colors duration-150 group-hover:text-blu-electric"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* BAND 5: CONCISE CHARCOAL EMPLOYER STRIP + SECONDARY TRADE TOOLKIT + BLU JOURNAL */}
      <section className="border-b border-white/10 bg-blu-charcoal py-14 text-white sm:py-16">
        <div className="blu-container flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-blu-sky">
              <Building2 className="h-4 w-4 text-blu-electric" />
              {dict.home.employersEyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">
              {dict.home.employersTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-blu-darkSecondary">
              {dict.home.employersSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5 lg:shrink-0">
            <LinkButton href="/companies/register" variant="primary" size="lg">
              {dict.home.employersPrimary}
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/employers" variant="outlineDark" size="lg">
              {dict.home.employersSecondary}
            </LinkButton>
          </div>
        </div>
      </section>

      <section className="bg-blu-surface py-16 sm:py-24 lg:py-28">
        <div className="blu-container space-y-20">
          {/* Understated Secondary Blu Trade Toolkit Strip */}
          <div className="rounded-panel border border-blu-border bg-blu-warm p-7 sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-2 type-meta text-blu-inkSecondary">
                  <Wrench className="h-4 w-4 text-blu-electric" />
                  {dict.home.toolkitEyebrow}
                </p>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
                  {dict.home.toolkitTitle}
                </h2>
                <p className="mt-2 max-w-2xl text-base text-blu-inkSecondary">
                  {dict.home.toolkitSubtitle}
                </p>
              </div>
              <Link
                href="/tools"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 text-base font-semibold text-blu-electric hover:underline"
              >
                {dict.home.toolkitLink}
                <ChevronRight className="h-5 w-5" />
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {CURATED_TOOLKIT.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-blu-borderStrong bg-blu-surface px-5 py-2.5 text-sm font-semibold text-blu-ink transition-[border-color,background-color,color,transform] duration-150 hover:border-blu-charcoal hover:bg-blu-charcoal hover:text-white active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                >
                  {tx(tool.label)}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          {/* Blu Journal Asymmetric Editorial Spotlight */}
          {leadBlog && (
            <div>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="blu-eyebrow">{dict.home.journalEyebrow}</p>
                  <h2 className="type-h2 mt-2.5 text-blu-ink">{dict.home.journalTitle}</h2>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-lg text-base font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
                >
                  {dict.home.journalLink}
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-8 grid gap-7 lg:grid-cols-12">
                <Link
                  href={`/blog/${leadBlog.id}`}
                  className="blu-hover-lift group overflow-hidden rounded-panel border border-blu-border bg-blu-surface transition-[border-color] duration-150 hover:border-blu-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 lg:col-span-7"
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
                  <div className="p-7">
                    <p className="text-sm font-bold tabular-nums text-blu-electric">
                      {tx('{0} min read', [readMinutes(leadBlog)])}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-extrabold text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                      {leadBlog.title}
                    </h3>
                    {previewOf(leadBlog) && (
                      <p className="mt-3 line-clamp-2 text-base leading-relaxed text-blu-inkSecondary">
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
                      className="blu-hover-lift group flex gap-4 rounded-panel border border-blu-border bg-blu-warm/70 p-5 transition-[border-color,background-color] duration-150 hover:border-blu-charcoal hover:bg-blu-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                    >
                      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-card bg-blu-charcoal">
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
                        <h3 className="mt-1.5 line-clamp-2 font-display text-base font-extrabold text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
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

      {/* BAND 8: AEO / EDITORIAL FAQ (Direct 40-55 Word Answers Synced 1:1 with FAQPage Schema) */}
      <section className="blu-home-faq border-t border-blu-border bg-blu-warm py-16 sm:py-20">
        <div className="blu-container">
          <div className="max-w-2xl">
            <p className="blu-eyebrow blu-peak-rule">{tx('Quick Answers')}</p>
            <h2 className="type-h2 mt-2 text-blu-ink">
              {tx('Common Questions About BLU Sri Lanka')}
            </h2>
          </div>

          <dl className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                q: tx('What is BLU Sri Lanka?'),
                a: tx('BLU (blu.lk), operated by Blu Innovations (Private) Limited in Colombo, is Sri Lanka\'s professional network, visual portfolio platform, commission-free job matcher (BLU Match), domestic career hub, approved hardware supplier directory, and free 19-tool trade suite built for electricians, HVAC technicians, solar installers, plumbers, mechanics, contractors, and NVQ graduates.'),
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
                a: tx('Every published BLU Profile includes a free digital BLU Card at blu.lk/in/username/card featuring your portrait, verified status, scannable QR code, WhatsApp share link, one-tap .vcf contact download, high-resolution PNG card export, and a 300-DPI printable PDF business card.'),
              },
              {
                q: tx('Are BLU\'s trade calculators and hardware directory free to use?'),
                a: tx('Yes. All 19 browser-native utilities in the BLU Trade Toolkit (including the Before & After Studio, BS 7671 Wire Gauge & MCB Sizer, AC BTU & Pipe Sizer, Plumbing Pump Sizer, Crew Wage Tracker, Solar PV Sizer, LKR Invoice Builder, and Signed Warranty Certificate) plus the 25-district Hardware Directory are free with no worker fees.'),
              },
              {
                q: tx('How can Sri Lankan employers hire across all 25 districts on BLU?'),
                a: tx('Engineering companies, solar EPCs, workshops, and contractors register a Company Page on BLU, complete business registration verification, publish domestic full-time, contract, or apprenticeship roles, verify employee affiliations, and filter NVQ-qualified technicians across all 25 districts from Colombo and Kandy to Galle, Jaffna, and Batticaloa.'),
              },
            ].map((item) => (
              <div
                key={item.q}
                className="blu-peak-card p-6"
              >
                <dt className="font-display text-base font-extrabold text-blu-ink">{item.q}</dt>
                <dd className="mt-2.5 text-sm leading-relaxed text-blu-inkSecondary">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
