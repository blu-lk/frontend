import { cache } from 'react';
import Link from 'next/link';
import { WorkerDisclaimer } from '@/components/legal/WorkerDisclaimer';
import { getT } from '@/lib/i18n-server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { apiFetch, orMissing } from '@/lib/api';
import { readCurrentSession } from '@/lib/bff-session';
import { CompanyFollowButton } from '@/components/network/CompanyFollowButton';
import { JsonLd } from '@/components/seo/JsonLd';
import type { CompanySummary, JobOpportunityItem } from '@/types/pro';

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

interface CompanyDetailResponse {
  company: CompanySummary;
  is_following: boolean;
  open_opportunities: JobOpportunityItem[];
  verified_affiliations: {
    experience_id: number;
    job_title: string;
    is_current: boolean;
    verified_at?: string | null;
    profile: {
      slug: string;
      name: string;
      headline: string;
      district?: string | null;
      avatar_url?: string | null;
      primary_trade?: string | null;
    };
  }[];
}

const fetchCompany = cache(async (slug: string): Promise<CompanyDetailResponse | null> => {
  const session = await readCurrentSession();
  const res = await orMissing(
    apiFetch<CompanyDetailResponse>(`/api/v1/companies/${encodeURIComponent(slug)}`, {
      token: session?.token ?? null,
      cache: 'no-store',
    })
  );
  return res?.company ? res : null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchCompany(slug);
  if (!data) {
    return { title: 'Company Not Found', robots: { index: false, follow: false } };
  }
  const c = data.company;
  return {
    title: `${c.name} · Company Profile`,
    description:
      c.tagline ||
      c.description?.slice(0, 155) ||
      `${c.name} (${c.industry || 'Employer'}) in ${c.district || 'Sri Lanka'} on Blu.`,
    alternates: { canonical: `/company/${c.slug}` },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/company/${c.slug}`,
      title: `${c.name} | BLU`,
      description: c.tagline || `${c.industry || 'Skilled Trade Employer'} · ${c.district || 'Sri Lanka'}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${c.name} | BLU`,
      description: c.tagline || `${c.industry || 'Skilled Trade Employer'} · ${c.district || 'Sri Lanka'}`,
    },
  };
}

export default async function PublicCompanyProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const tx = await getT();
  const { slug } = await params;
  const data = await fetchCompany(slug);

  if (!data) {
    notFound();
  }

  const { company, is_following, open_opportunities, verified_affiliations } = data;

  const companyUrl = `${SITE_URL}/company/${company.slug}`;
  const orgSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        url: companyUrl,
        name: `${company.name} | BLU Sri Lanka`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: {
          '@type': 'Organization',
          name: company.name,
          url: companyUrl,
          description: company.description || company.tagline,
          logo: company.logo_url || undefined,
          sameAs: company.website ? [company.website] : undefined,
          areaServed: { '@type': 'Country', name: 'Sri Lanka' },
          address: company.district
            ? {
                '@type': 'PostalAddress',
                addressRegion: company.district,
                addressCountry: 'LK',
              }
            : undefined,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Companies', item: `${SITE_URL}/companies` },
          { '@type': 'ListItem', position: 3, name: company.name, item: companyUrl },
        ],
      },
    ],
  };

  return (
    <div className="bg-blu-warm pb-20">
      <JsonLd data={orgSchema} />

      {/* Cover Banner */}
      <div className="relative h-48 w-full overflow-hidden bg-blu-charcoal sm:h-64">
        {company.cover_url ? (
          <img src={company.cover_url} alt={company.name} className="h-full w-full object-cover opacity-85" />
        ) : (
          <div className="h-full w-full bg-[linear-gradient(135deg,#19345F_0%,#224175_100%)]" />
        )}
      </div>

      <div className="blu-container -mt-14 relative z-10">
        {/* Identity Header Card */}
        <section className="rounded-3xl border border-blu-border bg-white p-6 shadow-sm sm:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {company.logo_url ? (
                <img
                  src={company.logo_url}
                  alt={company.name}
                  className="h-24 w-24 shrink-0 rounded-2xl border border-blu-border bg-white object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-blu-charcoal2 font-display text-3xl font-bold text-white">
                  {company.name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-blu-ink sm:text-4xl">
                    {company.name}
                  </h1>
                  {company.is_verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blu-electric/10 px-3 py-1 text-xs font-bold text-blu-electric">
                      <BadgeCheck className="h-4 w-4" />
                      {tx('Verified Employer')}
                    </span>
                  ) : (
                    <span className="rounded-full bg-blu-iceSubtle px-3 py-1 text-xs font-semibold text-blu-inkMuted">
                      {tx('Unverified Company')}
                    </span>
                  )}
                </div>

                {company.tagline && (
                  <p className="mt-1.5 text-base text-blu-inkSecondary">{company.tagline}</p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3.5 text-sm text-blu-inkSecondary">
                  {company.industry && (
                    <span className="inline-flex items-center gap-1 font-medium text-blu-ink">
                      <Building2 className="h-3.5 w-3.5 text-blu-electric" />
                      {company.industry}
                    </span>
                  )}
                  {company.district && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {tx('{0}, Sri Lanka', [tx(company.district)])}
                    </span>
                  )}
                  {company.company_size && (
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {tx('{0} employees', [company.company_size])}
                    </span>
                  )}
                  {company.founded_year && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {tx('Est. {0}', [company.founded_year])}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <CompanyFollowButton
                companyId={company.id}
                initialFollowing={is_following}
                initialFollowersCount={company.followers_count}
              />
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-ink"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {tx('Website')}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Main 12-Col Layout */}
        <div className="mt-7 grid gap-7 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-8">
            {/* About */}
            {company.description && (
              <section className="rounded-3xl border border-blu-border bg-white p-6 sm:p-9">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-blu-inkMuted">
                  {tx('About {0}', [company.name])}
                </h2>
                <p className="mt-4 whitespace-pre-line text-base leading-[1.8] text-blu-charcoal3">
                  {company.description}
                </p>
              </section>
            )}

            {/* Active Employment Opportunities */}
            <section className="rounded-3xl border border-blu-border bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-blu-inkMuted">
                  {tx('Open Opportunities ({0})', [open_opportunities.length])}
                </h2>
                <Link href="/jobs" className="text-xs font-semibold text-blu-electric hover:underline">
                  {tx('All Opportunities →')}
                </Link>
              </div>

              {open_opportunities.length === 0 ? (
                <p className="mt-4 text-sm text-blu-inkSecondary">
                  {tx('No active vacancies published right now. Follow this company to receive alerts when new domestic roles open.')}
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {open_opportunities.map((job) => (
                    <Link
                      key={job.id}
                      href={`/jobs/${job.slug}`}
                      className="group flex flex-col justify-between gap-3 rounded-2xl border border-blu-border bg-blu-warm/50 p-4 transition hover:border-blu-ink sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="font-display text-base font-bold text-blu-ink group-hover:text-blu-electric">
                          {job.title}
                        </h3>
                        <p className="mt-1 text-xs text-blu-inkSecondary">
                          <span className="capitalize">{tx(job.employment_type.replace('_', ' '))}</span>{' '}{tx('· {0}, Sri Lanka{1}', [tx(job.district), job.min_nvq_level ? tx(' · Min NVQ {0}', [job.min_nvq_level]) : ''])}
                        </p>
                      </div>
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white group-hover:bg-blu-electric">
                        <Briefcase className="h-3.5 w-3.5" />
                        {tx('View & Apply')}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Company Projects Showcase */}
            {company.projects_showcase && company.projects_showcase.length > 0 && (
              <section className="rounded-3xl border border-blu-border bg-white p-6 sm:p-8">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-blu-inkMuted">
                  {tx('Company Projects & Installations')}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {company.projects_showcase.map((proj, idx) => (
                    <div key={idx} className="rounded-2xl border border-blu-border bg-blu-warm/60 p-4">
                      <h3 className="font-display text-sm font-bold text-blu-ink">{proj.title}</h3>
                      <p className="mt-1 text-xs text-blu-inkMuted">
                        {[tx(proj.district), proj.year].filter(Boolean).join(' · ')}
                      </p>
                      {proj.summary && (
                        <p className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">{proj.summary}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Verified Employee Affiliations */}
            <section className="rounded-3xl border border-blu-border bg-white p-6 sm:p-8">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-blu-inkMuted">
                {tx('Verified Team & Affiliations ({0})', [verified_affiliations.length])}
              </h2>
              {verified_affiliations.length === 0 ? (
                <p className="mt-3 text-sm text-blu-inkSecondary">
                  {tx('No publicly visible verified employee affiliations yet. Professionals retain independent ownership of their personal Blu profiles.')}
                </p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {verified_affiliations.map((aff) => (
                    <Link
                      key={aff.experience_id}
                      href={`/in/${aff.profile.slug}`}
                      className="group flex items-center gap-3 rounded-2xl border border-blu-border p-3.5 transition hover:border-blu-ink"
                    >
                      {aff.profile.avatar_url ? (
                        <img
                          src={aff.profile.avatar_url}
                          alt={aff.profile.name}
                          className="h-11 w-11 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blu-charcoal text-xs font-bold text-white">
                          {aff.profile.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-blu-ink group-hover:text-blu-electric">
                          {aff.profile.name}
                        </p>
                        <p className="truncate text-xs text-blu-inkSecondary">{aff.job_title}</p>
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <ShieldCheck className="h-3 w-3" />
                          {tx('Verified Affiliation {0}', [aff.is_current ? tx('· Current') : ''])}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-blu-border bg-white p-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-blu-inkMuted">
                {tx('Verification & Contact')}
              </h2>
              <div className="rounded-2xl bg-blu-warm p-4 text-xs leading-relaxed text-blu-inkSecondary">
                {company.is_verified ? (
                  <>
                    <p className="font-bold text-blu-electric">{tx('Blu Verified Employer')}</p>
                    <p className="mt-1">
                      {tx('Business registration and organizational credentials were reviewed by Blu administrators.')}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-blu-ink">{tx('Self-Declared Company Page')}</p>
                    <p className="mt-1">
                      {tx('This organization has not yet completed Blu business registration review.')}
                    </p>
                  </>
                )}
              </div>

              <div className="space-y-2.5 text-xs text-blu-ink">
                {company.contact?.email && (
                  <a
                    href={`mailto:${company.contact.email}`}
                    className="flex items-center gap-2 font-medium hover:text-blu-electric"
                  >
                    <Mail className="h-4 w-4 text-blu-electric" />
                    {company.contact.email}
                  </a>
                )}
                {company.contact?.phone && (
                  <a
                    href={`tel:${company.contact.phone}`}
                    className="flex items-center gap-2 font-medium hover:text-blu-electric"
                  >
                    <Phone className="h-4 w-4 text-blu-electric" />
                    {company.contact.phone}
                  </a>
                )}
              </div>

              {company.coverage_districts && company.coverage_districts.length > 0 && (
                <div className="border-t border-blu-border pt-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blu-inkMuted">
                    {tx('Geographic Coverage')}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {company.coverage_districts.map((d) => (
                      <span
                        key={d}
                        className="rounded-full bg-blu-warm px-2.5 py-1 text-[11px] font-medium text-blu-ink"
                      >
                        {tx(d)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
        <WorkerDisclaimer className="mt-8" />
      </div>
    </div>
  );
}
