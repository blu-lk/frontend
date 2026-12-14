import Link from 'next/link';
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
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { getBlogPhoto } from '@/lib/media';
import { BluIdentityShowcase } from '@/components/home/BluIdentityShowcase';
import type { PublicHomeV1Payload } from '@/types/pro';

export const dynamic = 'force-dynamic';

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

const CORE_PILLARS = [
  {
    icon: ShieldCheck,
    eyebrow: '01 · Permanent Identity',
    title: 'Portable & Verified',
    description:
      'Own your permanent blu.lk/in/ handle, NVQ qualifications, and verified work history across every employer you work with.',
  },
  {
    icon: Layers,
    eyebrow: '02 · Proof of Work',
    title: 'Visual Craft Portfolios',
    description:
      'Publish real before-and-after project photography, materials used, and verified company affiliations instead of plain paper CVs.',
  },
  {
    icon: Briefcase,
    eyebrow: '03 · Direct Careers',
    title: 'Domestic Opportunities',
    description:
      'Apply in one tap to verified Sri Lankan engineering firms, solar EPCs, and workshops with strict control over your private data.',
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

async function loadPublicHome(): Promise<PublicHomeV1Payload | null> {
  try {
    return await apiFetch<PublicHomeV1Payload>('/api/v1/public/home', {
      token: null,
      cache: 'no-store',
    });
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const data = await loadPublicHome();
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

  return (
    <div className="bg-white text-[#111318]">
      {/* 1. NESTJS-INSPIRED FULL-BLEED DARK ARCHITECTURAL HERO (#111318 + Electric Blue #0055FF) */}
      <section className="relative overflow-hidden bg-[#111318] text-white">
        {/* Subtle Architectural Grid & Controlled Cobalt Depth */}
        <div className="blu-architectural-grid pointer-events-none absolute inset-0" />
        <div className="blu-hero-glow pointer-events-none absolute inset-0" />

        {/* Atmospheric Right-Side Documentary Backdrop seamlessly blended into #111318 */}
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] lg:block">
          <img
            src="/images/editorial/circuit_repair_2.png"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111318] via-[#111318]/75 to-[#111318]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111318] via-transparent to-[#111318]/55" />
        </div>

        <div className="blu-container relative z-10 py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em] text-[#60A5FA]">
              <span className="h-2 w-2 rounded-full bg-[#0055FF]" />
              Blu · Sri Lanka Skilled Workforce Network
            </p>

            <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[1.01] tracking-[-0.045em] text-white sm:text-6xl lg:text-[72px]">
              Hello, skilled
              <br />
              professionals<span className="text-[#0055FF]">.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-[17px] leading-[1.68] text-[#B4BAC6] sm:text-[19px]">
              A modern professional platform for Sri Lanka&apos;s electricians, HVAC engineers, solar
              technicians, plumbers, mechanics, and NVQ graduates to showcase real work, share a
              verified Blu Card, and discover domestic careers.
            </p>

            {/* Iconic Dual-Pill Action Row */}
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0055FF] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1A6BFF]"
              >
                Create Free Profile
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/professionals"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.03] px-7 py-3.5 text-sm font-semibold text-white transition hover:border-white hover:bg-white/[0.08]"
              >
                Explore Talent
              </Link>
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#93B5FF] transition hover:text-white"
              >
                Browse Domestic Careers
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Crisp Dark Command Discovery Bar */}
            <form
              action="/professionals"
              method="GET"
              className="mt-10 flex flex-col gap-2 rounded-2xl border border-white/[0.14] bg-[#181C24]/95 p-2 backdrop-blur-xl sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C94A3]" />
                <input
                  type="text"
                  name="q"
                  placeholder="Search trade, skill, or NVQ..."
                  aria-label="Search skilled professionals"
                  className="w-full rounded-xl bg-transparent py-3 pl-11 pr-3 text-sm text-white placeholder:text-[#8C94A3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0055FF]"
                />
              </div>
              <div className="hidden h-6 w-px bg-white/15 sm:block" />
              <select
                name="district"
                aria-label="Filter by district"
                className="rounded-xl bg-[#111318] px-4 py-3 text-sm font-medium text-white focus:outline-none sm:w-44 sm:bg-transparent"
              >
                <option value="" className="bg-[#111318] text-white">
                  All Sri Lanka
                </option>
                {PRIORITY_DISTRICTS.map((d) => (
                  <option key={d} value={d} className="bg-[#111318] text-white">
                    {d}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-[#0055FF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6BFF]"
              >
                Search
              </button>
            </form>

            <p className="mt-4 text-xs text-[#8C94A3]">
              Free core profile · English, සිංහල &amp; தமிழ் · Identity &amp; NVQ verification
              clearly separated from self-declared details.
            </p>
          </div>
        </div>
      </section>

      {/* 2. NESTJS SIGNATURE 3 ARCHITECTURAL PILLARS + PRIORITY TRADES (Pure White #FFFFFF) */}
      <section className="border-b border-[#E5E7EB] bg-white py-20 lg:py-24">
        <div className="blu-container">
          {/* 3 Architectural Pillars */}
          <div className="grid gap-10 border-b border-[#E5E7EB] pb-16 md:grid-cols-3 lg:gap-12">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="group">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F7F6F2] text-[#0055FF] transition group-hover:border-[#0055FF] group-hover:bg-[#0055FF] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#6E6E73]">
                      {pillar.eyebrow}
                    </span>
                  </div>
                  <h2 className="mt-5 font-display text-xl font-extrabold tracking-[-0.03em] text-[#111318]">
                    {pillar.title}
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[#525866]">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 5 Priority Launch Trades */}
          <div className="pt-16">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0055FF]">
                  Skilled Trade Taxonomy
                </p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318] sm:text-4xl">
                  Priority technical trades across Sri Lanka.
                </h2>
              </div>
              <Link
                href="/categories"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0055FF] hover:underline"
              >
                Explore all 15+ trade categories
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {tradesToShow.map((trade, idx) => (
                <Link
                  key={trade.slug}
                  href={`/professionals/${trade.slug}`}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/60 p-5 transition hover:border-[#111318] hover:bg-white"
                >
                  <div className="absolute inset-x-0 top-0 h-[3px] bg-transparent transition group-hover:bg-[#0055FF]" />
                  <div>
                    <span className="font-mono text-xs font-bold text-[#0055FF]">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-3 font-display text-[16.5px] font-bold leading-snug tracking-[-0.02em] text-[#111318] group-hover:text-[#0055FF]">
                      {trade.name}
                    </h3>
                    {trade.description && (
                      <p className="mt-2 text-xs leading-relaxed text-[#525866]">
                        {trade.description}
                      </p>
                    )}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB]/90 pt-3 text-xs font-semibold text-[#111318]">
                    <span>
                      {(trade.published_profiles_count ?? 0) > 0
                        ? `${trade.published_profiles_count} listed`
                        : 'Browse directory'}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#6E6E73] transition group-hover:translate-x-0.5 group-hover:text-[#0055FF]" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. NESTJS SIGNATURE DARK INTERACTIVE SHOWCASE (#111318) */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#111318] py-20 text-white lg:py-28">
        <div className="blu-architectural-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="blu-container relative z-10">
          <BluIdentityShowcase />
        </div>
      </section>

      {/* 4. REAL PUBLISHED PROFESSIONALS & PORTFOLIOS (Warm White #F7F6F2 — Strictly Live DB) */}
      <section className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-20 lg:py-24">
        <div className="blu-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0055FF]">
                Verified Craft &amp; Proof of Work
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318] sm:text-4xl">
                Real work speaks louder than a paper CV.
              </h2>
            </div>
            <Link
              href="/professionals"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#111318] hover:text-[#0055FF]"
            >
              Open professional directory
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredPros.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPros.map((pro) => (
                <Link
                  key={pro.slug}
                  href={`/in/${pro.slug}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition hover:border-[#111318]"
                >
                  <div>
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#111318]">
                      {pro.featured_project_cover || pro.cover_url ? (
                        <img
                          src={resolveMediaUrl(pro.featured_project_cover || pro.cover_url) || ''}
                          alt={`${pro.name} work showcase`}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="blu-architectural-grid flex h-full w-full items-end bg-[#111318] p-5">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#93B5FF]">
                            {pro.primary_category?.name || 'Blu Professional'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {pro.avatar_url ? (
                            <img
                              src={resolveMediaUrl(pro.avatar_url) || ''}
                              alt={pro.name}
                              className="h-11 w-11 rounded-full object-cover ring-1 ring-[#E5E7EB]"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111318] font-display text-sm font-bold text-white">
                              {pro.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <h3 className="font-display text-base font-bold text-[#111318] group-hover:text-[#0055FF]">
                              {pro.name}
                            </h3>
                            <p className="line-clamp-1 text-xs text-[#525866]">{pro.headline}</p>
                          </div>
                        </div>
                        {pro.verification.identity_verified && (
                          <BadgeCheck
                            className="h-5 w-5 shrink-0 text-[#0055FF]"
                            aria-label="Identity Verified"
                          />
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#525866]">
                        {pro.district && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#6E6E73]" />
                            {pro.district}
                          </span>
                        )}
                        {pro.years_experience > 0 && (
                          <span className="tabular-nums">· {pro.years_experience} yrs exp</span>
                        )}
                        {pro.highest_nvq_level && (
                          <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 font-semibold text-[#111318]">
                            NVQ {pro.highest_nvq_level}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F0F0F2] px-5 py-3 text-xs">
                    <span className="font-medium text-[#525866]">
                      {pro.projects_count} portfolio{' '}
                      {pro.projects_count === 1 ? 'project' : 'projects'}
                    </span>
                    {pro.open_to_work && (
                      <span className="font-semibold text-emerald-700">Open to work</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 rounded-2xl border border-[#E5E7EB] bg-white p-8 lg:grid-cols-12 lg:p-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF]/10 px-3 py-1 text-xs font-semibold text-[#0055FF]">
                  Founding Cohort Open
                </span>
                <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-[#111318] sm:text-3xl">
                  Be among the first verified Sri Lankan technicians published on Blu.
                </h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#525866]">
                  Blu never publishes fabricated profiles or un-consented listings. Every profile in
                  our directory belongs to a real professional who chose to showcase their craft and
                  NVQ credentials.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/sign-up" className="blu-btn-primary">
                    Claim Your blu.lk/in/ Handle
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/onboarding" className="blu-btn-outline">
                    Start Guided Onboarding
                  </Link>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl bg-[#111318] lg:col-span-5">
                <img
                  src="/images/studio/trade-craft.jpg"
                  alt="Technician inspecting a commercial trade assembly"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {featuredProjects.length > 0 && (
            <div className="mt-12">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#525866]">
                Recent Proof-of-Work Projects
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {featuredProjects.map((project) => (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition hover:border-[#111318]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#111318]">
                      {project.cover_url && (
                        <img
                          src={resolveMediaUrl(project.cover_url) || ''}
                          alt={project.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-semibold text-[#0055FF]">
                        {project.has_before_after ? 'Before & After · ' : ''}
                        {project.district || 'Sri Lanka'}
                      </p>
                      <h4 className="mt-1 line-clamp-1 font-display text-sm font-bold text-[#111318] group-hover:text-[#0055FF]">
                        {project.title}
                      </h4>
                      {project.professional && (
                        <p className="mt-1 text-xs text-[#6E6E73]">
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
      <section className="border-b border-[#E5E7EB] bg-white py-20 lg:py-24">
        <div className="blu-container space-y-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0055FF]">
                Blu Careers · Domestic Sri Lanka
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318] sm:text-4xl">
                Skilled employment opportunities across Sri Lanka.
              </h2>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#525866]">
                Full-time technical roles, fixed-term contracts, and NVQ apprenticeships published
                by Sri Lankan engineering firms and contractors.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0055FF] hover:underline"
            >
              Browse all opportunities
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredOpportunities.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featuredOpportunities.slice(0, 6).map((job) => (
                <Link
                  key={job.slug}
                  href={`/jobs/${job.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/55 p-5 transition hover:border-[#111318] hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="rounded-full bg-[#111318] px-2.5 py-0.5 text-white">
                        {formatEmploymentType(job.employment_type)}
                      </span>
                      <span className="text-[#525866]">{job.district}</span>
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold text-[#111318] group-hover:text-[#0055FF]">
                      {job.title}
                    </h3>
                    {job.company && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#525866]">
                        {job.company.name}
                        {job.company.is_verified && (
                          <BadgeCheck className="h-3.5 w-3.5 text-[#0055FF]" />
                        )}
                      </p>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-xs">
                    <span className="font-semibold text-[#111318] tabular-nums">
                      {job.salary_visibility === 'public' && (job.salary_min || job.salary_max)
                        ? `${job.salary_currency || 'LKR'} ${job.salary_min?.toLocaleString() || ''}${job.salary_min && job.salary_max ? ' - ' : ''}${job.salary_max?.toLocaleString() || ''}`
                        : 'Remuneration negotiable'}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#6E6E73] group-hover:text-[#0055FF]" />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {featuredCompanies.length > 0 && (
            <div className="border-t border-[#E5E7EB] pt-12">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#525866]">
                  Employers &amp; Engineering Organizations on Blu
                </h3>
                <Link
                  href="/companies"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0055FF] hover:underline"
                >
                  View all companies
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {featuredCompanies.slice(0, 4).map((comp) => (
                  <Link
                    key={comp.slug}
                    href={`/company/${comp.slug}`}
                    className="group rounded-2xl border border-[#E5E7EB] bg-white p-5 transition hover:border-[#111318]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111318] font-display text-xs font-bold text-white">
                        {comp.name.slice(0, 2).toUpperCase()}
                      </span>
                      {comp.is_verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0055FF]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#0055FF]">
                          <BadgeCheck className="h-3 w-3" />
                          Verified
                        </span>
                      )}
                    </div>
                    <h4 className="mt-3 font-display text-sm font-bold text-[#111318] group-hover:text-[#0055FF]">
                      {comp.name}
                    </h4>
                    <p className="mt-1 text-xs text-[#525866]">
                      {comp.industry || 'Skilled Trades'} · {comp.district || 'Sri Lanka'}
                    </p>
                    <p className="mt-3 text-[11px] font-semibold text-[#111318] tabular-nums">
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

      {/* 6. NESTJS-STYLE DARK "BLU FOR EMPLOYERS & INSTITUTES" ENTERPRISE BAND (#111318) */}
      <section className="relative overflow-hidden bg-[#111318] py-20 text-white lg:py-24">
        <div className="blu-architectural-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="blu-container relative z-10 grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#60A5FA]">
              <Building2 className="h-4 w-4 text-[#0055FF]" />
              Blu for Employers &amp; Training Institutes
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.035em] text-white sm:text-4xl lg:text-[42px]">
              Hire verified technical talent without resume guesswork.
            </h2>
            <p className="mt-4 max-w-xl text-[15.5px] leading-[1.7] text-[#A1A7B3]">
              Publish domestic vacancies, verify your organization with Blu administration, inspect
              real project portfolios, confirm team affiliations, and manage candidate shortlists
              inside one focused recruitment portal.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/companies/register"
                className="inline-flex items-center gap-2 rounded-full bg-[#0055FF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6BFF]"
              >
                Register Your Company
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/employers"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
              >
                Employer Program Details
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-2xl border border-white/[0.1] bg-[#181C24] p-5">
              <BadgeCheck className="h-5 w-5 text-[#0055FF]" />
              <h3 className="mt-3 font-display text-base font-bold text-white">
                Verified Employer Identity
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                Submit business registration details for human review to earn the Verified Employer
                badge across company pages and openings.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.1] bg-[#181C24] p-5">
              <GraduationCap className="h-5 w-5 text-[#0055FF]" />
              <h3 className="mt-3 font-display text-base font-bold text-white">
                NVQ &amp; Skill Filtering
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                Filter opted-in technicians by Sri Lankan district, NVQ level, verified trade
                credentials, and contract availability.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.1] bg-[#181C24] p-5">
              <Briefcase className="h-5 w-5 text-[#0055FF]" />
              <h3 className="mt-3 font-display text-base font-bold text-white">
                Immutable Application Snapshots
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                Review structured candidate snapshots with private team notes and clear recruitment
                stage tracking.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.1] bg-[#181C24] p-5">
              <ShieldCheck className="h-5 w-5 text-[#0055FF]" />
              <h3 className="mt-3 font-display text-base font-bold text-white">
                Worker-Owned Affiliations
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                Confirm genuine employee affiliations on Blu while professionals keep permanent
                ownership of their career record.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SECONDARY BLU TRADE TOOLKIT + BLU JOURNAL (Pure White #FFFFFF) */}
      <section className="bg-white py-20 lg:py-24">
        <div className="blu-container space-y-16">
          {/* Curated Secondary Trade Toolkit */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-7 sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#525866]">
                  <Wrench className="h-3.5 w-3.5 text-[#0055FF]" />
                  Secondary Utility Suite
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-[#111318] sm:text-3xl">
                  Blu Trade Toolkit. Free browser-native field utilities.
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-[#525866]">
                  Generate signed job warranty certificates, LKR invoices and quotes, before/after
                  visuals, and CEB electricity estimates right in your phone browser.
                </p>
              </div>
              <Link
                href="/tools"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#0055FF] hover:underline"
              >
                Open Trade Toolkit
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {CURATED_TOOLKIT.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111318] transition hover:border-[#111318] hover:bg-[#111318] hover:text-white"
                >
                  {tool.label}
                  <ArrowUpRight className="h-3.5 w-3.5" />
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
                    Editorial &amp; Field Standards
                  </p>
                  <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318]">
                    Blu Journal
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0055FF] hover:underline"
                >
                  Read all articles
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-12">
                <Link
                  href={`/blog/${leadBlog.id}`}
                  className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition hover:border-[#111318] lg:col-span-7"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#111318]">
                    <img
                      src={getBlogPhoto(leadBlog.id, leadBlog.attchments)}
                      alt={leadBlog.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-semibold text-[#0055FF]">
                      {leadBlog.reading_minutes || 4} min read
                    </p>
                    <h3 className="mt-2 font-display text-xl font-bold text-[#111318] group-hover:text-[#0055FF]">
                      {leadBlog.title}
                    </h3>
                    {leadBlog.excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#525866]">
                        {leadBlog.excerpt}
                      </p>
                    )}
                  </div>
                </Link>

                <div className="flex flex-col gap-4 lg:col-span-5">
                  {sideBlogs.map((b) => (
                    <Link
                      key={b.id}
                      href={`/blog/${b.id}`}
                      className="group flex gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/50 p-4 transition hover:border-[#111318] hover:bg-white"
                    >
                      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#111318]">
                        <img
                          src={getBlogPhoto(b.id, b.attchments)}
                          alt={b.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#6E6E73]">
                          {b.reading_minutes || 3} min read
                        </p>
                        <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold text-[#111318] group-hover:text-[#0055FF]">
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
