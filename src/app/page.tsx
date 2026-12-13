import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  FileText,
  GraduationCap,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { getBlogPhoto } from '@/lib/media';
import type { PublicHomeV1Payload } from '@/types/pro';

export const dynamic = 'force-dynamic';

const PRIORITY_DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Galle', 'Kurunegala',
  'Matara', 'Jaffna', 'Negombo', 'Ratnapura', 'Anuradhapura', 'Batticaloa',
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
  const tradesToShow = priorityTrades.length > 0 ? priorityTrades : DEFAULT_PRIORITY_TRADES.map((t, idx) => ({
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
      {/* 1. EDITORIAL HERO (Warm White #F7F6F2, High-Dignity Documentary Photography) */}
      <section className="border-b border-[#E5E7EB] bg-[#F7F6F2] pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
        <div className="blu-container">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
                Blu Professional Network · Sri Lanka
              </p>
              <h1 className="mt-4 font-display text-[38px] font-bold leading-[1.04] tracking-[-0.04em] text-[#111318] sm:text-5xl lg:text-[58px]">
                Build your reputation.
                <br />
                Showcase your craft.
              </h1>
              <p className="mt-5 max-w-xl text-[16px] leading-[1.7] text-[#525866] sm:text-[17.5px]">
                The digital professional identity for Sri Lanka&apos;s electricians, HVAC engineers,
                solar technicians, mechanics, contractors, and NVQ vocational graduates. Publish
                real project portfolios, share your Blu Card on WhatsApp, and download a clean CV
                anytime.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/sign-up"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0055FF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0044CC]"
                >
                  Create Free Profile
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/professionals"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-6 py-3.5 text-sm font-semibold text-[#111318] transition hover:border-[#111318]"
                >
                  Discover Professionals
                </Link>
              </div>

              {/* Single-Row Professional Discovery Search */}
              <form
                action="/professionals"
                method="GET"
                className="mt-9 flex flex-col gap-2 rounded-2xl border border-[#D2D2D7] bg-white p-2 shadow-[0_12px_32px_-20px_rgba(17,19,24,0.18)] sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]" />
                  <input
                    type="text"
                    name="q"
                    placeholder="Search by trade, skill or NVQ"
                    aria-label="Search skilled professionals"
                    className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-3 text-sm text-[#111318] placeholder:text-[#626874] focus-visible:ring-2 focus-visible:ring-[#0055FF]"
                  />
                </div>
                <div className="h-6 w-px bg-[#E5E7EB] hidden sm:block" />
                <select
                  name="district"
                  aria-label="Filter by district"
                  className="rounded-xl bg-[#F7F6F2] px-3.5 py-2.5 text-sm font-medium text-[#111318] focus:outline-none sm:w-44 sm:bg-transparent"
                >
                  <option value="">All Sri Lanka</option>
                  {PRIORITY_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-[#111318] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0055FF]"
                >
                  Search
                </button>
              </form>

              <p className="mt-3.5 text-xs text-[#6E6E73]">
                Free core profile · English, සිංහල &amp; தமிழ் · Identity &amp; NVQ verification clearly distinguished from self-declared details.
              </p>
            </div>

            {/* Right Column: Authentic Documentary Photography Composition */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 overflow-hidden rounded-2xl border border-black/[0.06] bg-[#111318]">
                  <div className="aspect-[16/10] w-full">
                    <img
                      src="/images/studio/trade-electrical.jpg"
                      alt="Skilled Sri Lankan electrical technician inspecting a commercial panel"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="col-span-7 overflow-hidden rounded-2xl border border-black/[0.06] bg-[#111318]">
                  <div className="aspect-[16/10] w-full">
                    <img
                      src="/images/studio/trade-cooling.jpg"
                      alt="HVAC specialist servicing an inverter cooling system"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="col-span-5 flex flex-col justify-between rounded-2xl bg-[#111318] p-5 text-white">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#93B5FF]">
                    <ShieldCheck className="h-4 w-4 text-[#0055FF]" />
                    Built for Dignity
                  </div>
                  <div className="mt-4">
                    <p className="font-display text-lg font-semibold leading-snug">
                      Owned by the worker. Portable across every employer.
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF]">
                      Keep your verified credentials and project record wherever your career goes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRIORITY HIGH-CREDENTIAL TRADES */}
      <section className="border-b border-[#E5E7EB] bg-white py-16 lg:py-24">
        <div className="blu-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0055FF]">
                Skilled Trade Taxonomy
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-[#111318] sm:text-4xl">
                Priority technical trades across Sri Lanka.
              </h2>
              <p className="mt-2 max-w-2xl text-[15px] text-[#525866]">
                Highlighting high-credential technical professions while welcoming skilled workers,
                contractors, and vocational graduates across 15+ trade categories.
              </p>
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
            {tradesToShow.map((trade) => (
              <Link
                key={trade.slug}
                href={`/professionals/${trade.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/60 p-5 transition hover:border-[#111318] hover:bg-white"
              >
                <div>
                  <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0055FF] ring-1 ring-[#E5E7EB]">
                    Priority Trade
                  </span>
                  <h3 className="mt-4 font-display text-[17px] font-bold leading-snug tracking-[-0.02em] text-[#111318] group-hover:text-[#0055FF]">
                    {trade.name}
                  </h3>
                  {trade.description && (
                    <p className="mt-2 text-xs leading-relaxed text-[#525866]">
                      {trade.description}
                    </p>
                  )}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB]/80 pt-3 text-xs font-semibold text-[#111318]">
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
      </section>

      {/* 3. REAL PUBLISHED PROFESSIONALS & PORTFOLIOS (Strictly Live DB — Zero Fabricated Data) */}
      <section className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-16 lg:py-24">
        <div className="blu-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0055FF]">
                Verified Craft &amp; Proof of Work
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-[#111318] sm:text-4xl">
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
                        <div className="flex h-full w-full items-end bg-gradient-to-br from-[#1A1D24] to-[#111318] p-5">
                          <span className="font-display text-xs uppercase tracking-[0.2em] text-white/40">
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
                            <p className="text-xs text-[#525866] line-clamp-1">{pro.headline}</p>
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
                        {pro.years_experience > 0 && <span>· {pro.years_experience} yrs exp</span>}
                        {pro.highest_nvq_level && (
                          <span className="rounded-full bg-[#F7F6F2] px-2 py-0.5 font-semibold text-[#111318]">
                            NVQ {pro.highest_nvq_level}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F0F0F2] px-5 py-3 text-xs">
                    <span className="font-medium text-[#525866]">
                      {pro.projects_count} portfolio {pro.projects_count === 1 ? 'project' : 'projects'}
                    </span>
                    {pro.open_to_work && (
                      <span className="font-semibold text-emerald-700">Open to work</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 rounded-3xl border border-[#E5E7EB] bg-white p-8 lg:grid-cols-12 lg:p-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF]/10 px-3 py-1 text-xs font-semibold text-[#0055FF]">
                  Founding Cohort Open
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.03em] text-[#111318] sm:text-3xl">
                  Be among the first verified Sri Lankan technicians published on Blu.
                </h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#525866]">
                  Blu never publishes fabricated profiles or un-consented worker listings. Every
                  profile in our directory belongs to a real professional who chose to showcase
                  their skills, NVQ credentials, and completed project photographs.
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
                  alt="Precision trade craftsmanship in Sri Lanka"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {featuredProjects.length > 0 && (
            <div className="mt-12">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#525866]">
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
                      <h4 className="mt-1 font-display text-sm font-bold text-[#111318] group-hover:text-[#0055FF] line-clamp-1">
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

      {/* 4. INTEGRATED BLU CARD & PDF CV SECTION (Deep Graphite #111318) */}
      <section className="bg-[#111318] py-20 text-white lg:py-28">
        <div className="blu-container grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-[#1B1F28] p-7">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src="/images/blu-logo.png" alt="Blu" className="h-6 w-6 rounded-full" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#93B5FF]">
                    Blu Card Format
                  </span>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/75">
                  Specimen Preview
                </span>
              </div>
              <div className="mt-6">
                <p className="font-display text-2xl font-bold text-white">Your Full Name</p>
                <p className="mt-1 text-sm text-[#9CA3AF]">
                  Primary Trade · District · Years of Experience
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-full bg-[#0055FF]/20 px-2.5 py-1 font-semibold text-[#93B5FF]">
                  Identity Verified (Optional)
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 font-medium text-white/80">
                  NVQ Credential Status
                </span>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                <div>
                  <p className="text-[11px] text-[#9CA3AF]">Canonical Profile URL</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-white">
                    blu.lk/in/your-handle
                  </p>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-[#111318]">
                  <QrCode className="h-9 w-9" />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#93B5FF]">
              One Identity · Every Channel
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl">
              Your Blu Card, portfolio, and PDF CV synced automatically.
            </h2>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-[#A1A7B3]">
              Every published profile includes an instant digital business card for WhatsApp,
              downloadable vCard contact file, printable QR card, and a clean PDF CV supporting
              English, Sinhala, and Tamil.
            </p>

            <div className="mt-8 grid gap-5 border-t border-white/10 pt-8 sm:grid-cols-3">
              <div>
                <QrCode className="h-5 w-5 text-[#0055FF]" />
                <h3 className="mt-3 font-display text-sm font-bold text-white">
                  WhatsApp &amp; QR Sharing
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  Share one verified link with contractors, supervisors, or clients.
                </p>
              </div>
              <div>
                <FileText className="h-5 w-5 text-[#0055FF]" />
                <h3 className="mt-3 font-display text-sm font-bold text-white">
                  Instant PDF CV Export
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  Generated directly from your live skills, NVQ qualifications, and projects.
                </p>
              </div>
              <div>
                <CheckCircle2 className="h-5 w-5 text-[#0055FF]" />
                <h3 className="mt-3 font-display text-sm font-bold text-white">
                  Privacy You Control
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  Choose exactly when your phone, WhatsApp, or public search listing is visible.
                </p>
              </div>
            </div>

            <div className="mt-9">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-full bg-[#0055FF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6BFF]"
              >
                Build Your Blu Profile
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BLU CAREERS & VERIFIED EMPLOYERS (Live Domestic Opportunities + Company Pages) */}
      <section className="border-b border-[#E5E7EB] bg-white py-16 lg:py-24">
        <div className="blu-container space-y-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0055FF]">
                Blu Careers &amp; Verified Employers
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-[#111318] sm:text-4xl">
                Skilled employment opportunities across Sri Lanka.
              </h2>
              <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[#525866]">
                Explore full-time roles, trade contracts, and NVQ apprenticeships published by
                Sri Lankan engineering firms, solar EPCs, hospitality engineering teams, and
                automotive workshops. Apply in one tap with your Blu Profile.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/jobs" className="blu-btn-primary">
                  <Briefcase className="h-4 w-4" />
                  Browse Career Opportunities
                </Link>
                <Link href="/companies" className="blu-btn-dark">
                  <Building2 className="h-4 w-4" />
                  Explore Employers
                </Link>
                <Link href="/companies/register" className="blu-btn-outline">
                  Register a Company
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-5">
                <Briefcase className="h-5 w-5 text-[#0055FF]" />
                <h3 className="mt-3 font-display text-base font-bold text-[#111318]">
                  One-Tap Applications
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
                  Apply using your live Blu Profile, NVQ qualifications, and project portfolio
                  without re-uploading resumes.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-5">
                <GraduationCap className="h-5 w-5 text-[#0055FF]" />
                <h3 className="mt-3 font-display text-base font-bold text-[#111318]">
                  Verified Affiliations
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
                  Employers verify business registration and confirm worker affiliations while
                  workers retain permanent ownership of their careers.
                </p>
              </div>
            </div>
          </div>

          {featuredOpportunities.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#525866]">
                  Open Domestic Opportunities
                </h3>
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0055FF] hover:underline"
                >
                  View all vacancies
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {featuredOpportunities.slice(0, 6).map((job) => (
                  <Link
                    key={job.slug}
                    href={`/jobs/${job.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/50 p-5 transition hover:border-[#111318] hover:bg-white"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="capitalize text-[#0055FF]">
                          {job.employment_type.replace('_', ' ')}
                        </span>
                        <span className="text-[#6E6E73]">{job.district}</span>
                      </div>
                      <h4 className="mt-2 font-display text-base font-bold text-[#111318] group-hover:text-[#0055FF]">
                        {job.title}
                      </h4>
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
                      <span className="font-medium text-[#111318] tabular-nums">
                        {job.salary_visibility === 'public' && (job.salary_min || job.salary_max)
                          ? `${job.salary_currency || 'LKR'} ${job.salary_min?.toLocaleString() || ''}${job.salary_min && job.salary_max ? ' - ' : ''}${job.salary_max?.toLocaleString() || ''}`
                          : 'Remuneration negotiable'}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#6E6E73] group-hover:text-[#0055FF]" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {featuredCompanies.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#525866]">
                  Employers &amp; Engineering Organizations
                </h3>
                <Link
                  href="/companies"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0055FF] hover:underline"
                >
                  Browse all companies
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                    <p className="mt-3 text-[11px] font-semibold text-[#111318]">
                      {comp.active_jobs_count} open {comp.active_jobs_count === 1 ? 'role' : 'roles'}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. SECONDARY BLU TRADE TOOLKIT + JOURNAL */}
      <section className="bg-[#F7F6F2] py-16 lg:py-24">
        <div className="blu-container space-y-16">
          {/* Curated Secondary Trade Toolkit */}
          <div className="rounded-3xl border border-[#E5E7EB] bg-white p-7 sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#525866]">
                  Secondary Utility Suite
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-[#111318] sm:text-3xl">
                  Blu Trade Toolkit. Free practical tools for field work.
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-[#525866]">
                  Create signed job warranty certificates, LKR invoices and quotes, before/after
                  visuals, and material estimates directly in your phone browser.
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F6F2] px-4 py-2 text-xs font-semibold text-[#111318] transition hover:bg-[#111318] hover:text-white"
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
                  <h2 className="font-display text-3xl font-bold tracking-[-0.035em] text-[#111318]">
                    Blu Journal
                  </h2>
                  <p className="mt-1 font-serif text-lg italic text-[#525866]">
                    Guides on Sri Lankan trades, standards, and skilled career growth.
                  </p>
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
                  className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white lg:col-span-7"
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
                      <p className="mt-2 text-sm leading-relaxed text-[#525866] line-clamp-2">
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
                      className="group flex gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 transition hover:border-[#111318]"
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
                        <h3 className="mt-1 font-display text-sm font-bold text-[#111318] group-hover:text-[#0055FF] line-clamp-2">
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
