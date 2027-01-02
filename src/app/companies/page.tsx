import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowRight, BadgeCheck, Briefcase, Building2, MapPin, Users } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { CompaniesFilterBar } from '@/components/careers/CompaniesFilterBar';
import { LocalizedHeroCopy } from '@/components/i18n/LocalizedHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { CompaniesBenefitsAndDemoSection } from '@/components/showcase/SectionDemoPreviews';
import type { CompanySummary } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const companiesDirectoryJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Verified Companies & Skilled-Trade Employers in Sri Lanka',
      url: `${SITE_URL}/companies`,
      description:
        'Directory of MEP contractors, solar EPC companies, engineering workshops, construction firms, and vocational employers hiring skilled technicians across Sri Lanka.',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Companies', item: `${SITE_URL}/companies` },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How can an engineering company or contractor register on Blu Sri Lanka?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Any Sri Lankan employer, MEP contractor, solar EPC, or technical workshop can create an account and submit a Company Profile at blu.lk/companies/register. After business registration review, verified companies can publish domestic vacancies and confirm employee affiliations.',
          },
        },
      ],
    },
  ],
};

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Companies & Employers in Sri Lanka',
  description:
    'Explore verified MEP contractors, solar EPCs, engineering companies, workshops, and vocational employers hiring skilled technicians across Sri Lanka.',
  alternates: { canonical: '/companies' },
};

export default async function CompaniesDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; district?: string; verified_only?: string }>;
}) {
  const tx = await getT();
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (sp.q) qs.set('q', sp.q);
  if (sp.district) qs.set('district', sp.district);
  if (sp.verified_only === '1') qs.set('verified_only', '1');

  let companies: CompanySummary[] = [];
  let total = 0;
  try {
    const res = await apiFetch<{ data?: CompanySummary[]; meta?: { total: number } }>(
      `/api/v1/companies${qs.toString() ? `?${qs.toString()}` : ''}`,
      { token: null, cache: 'no-store' }
    );
    companies = res.data || [];
    total = res.meta?.total ?? companies.length;
  } catch {
    companies = [];
  }

  return (
    <div className="bg-blu-warm pb-20">
      <JsonLd data={companiesDirectoryJsonLd} />
      {/* Charcoal Architectural Header */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-blu-charcoal py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <LocalizedHeroCopy variant="companies" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/companies/register"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky focus-visible:ring-offset-2 focus-visible:ring-offset-blu-charcoal"
              >
                {tx('Register Your Company')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/employer/dashboard"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-white/25 bg-blu-charcoal3 px-6 py-3 text-sm font-semibold text-white transition-[border-color,background-color,transform] duration-150 hover:border-white/50 hover:bg-blu-charcoal2 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky focus-visible:ring-offset-2 focus-visible:ring-offset-blu-charcoal"
              >
                {tx('Employer Dashboard')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10 space-y-12">
        <CompaniesBenefitsAndDemoSection hasLiveCompanies={companies.length > 0} />

        <section id="registered-companies" className="scroll-mt-24 border-t border-blu-border pt-10">
          <div className="mb-6">
            <p className="blu-eyebrow">{tx('Live Employer Directory')}</p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
              {tx('Registered Companies in Sri Lanka')}
            </h2>
          </div>

          <CompaniesFilterBar
            initialQuery={sp.q || ''}
            initialDistrict={sp.district || ''}
            initialVerifiedOnly={sp.verified_only === '1'}
          />

          <div className="mt-7 text-sm font-medium text-blu-inkSecondary">
            <strong className="tabular-nums text-blu-ink">{total}</strong>{' '}
            {total === 1 ? tx('registered company') : tx('registered companies')}
          </div>

          {companies.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-blu-border bg-white p-8 text-center shadow-sm sm:p-12">
              <Building2 className="mx-auto h-12 w-12 text-blu-darkMuted" aria-hidden="true" />
              <h3 className="mt-4 font-display text-2xl font-bold text-blu-ink">
                {tx('Be among the founding employers on Blu')}
              </h3>
              <p className="mx-auto mt-3 max-w-lg text-base text-blu-inkSecondary">
                {tx('No companies match your current filter yet. Register your organization to publish domestic skilled vacancies, verify employee affiliations, and discover NVQ talent.')}
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  href="/companies/register"
                  className="inline-flex min-h-[48px] items-center rounded-full bg-blu-electric px-7 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                >
                  {tx('Register Company Free')}
                </Link>
                <Link
                  href="/jobs"
                  className="inline-flex min-h-[48px] items-center rounded-full border border-blu-borderStrong bg-white px-7 py-3 text-sm font-semibold text-blu-ink transition-[border-color,transform] duration-150 hover:border-blu-ink active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                >
                  {tx('Browse Open Opportunities')}
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {companies.map((company) => (
                <Link
                  key={company.id}
                  href={`/company/${company.slug}`}
                  className="blu-hover-lift group flex flex-col justify-between rounded-2xl border border-blu-border bg-white p-6 transition-[border-color,box-shadow] duration-150 hover:border-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 sm:p-7"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        {company.logo_url ? (
                          <img
                            src={company.logo_url}
                            alt={company.name}
                            width={56}
                            height={56}
                            loading="lazy"
                            className="h-14 w-14 shrink-0 rounded-xl border border-blu-border object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blu-charcoal2 font-display text-base font-bold text-white">
                            {company.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate font-display text-lg font-bold text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                              {company.name}
                            </h3>
                            {company.is_verified && (
                              <BadgeCheck
                                className="h-[18px] w-[18px] shrink-0 text-blu-electric"
                                aria-label={tx('Verified Employer')}
                              />
                            )}
                          </div>
                          <p className="truncate text-sm text-blu-inkSecondary">
                            {company.industry || tx('Skilled Industry Employer')}
                          </p>
                        </div>
                      </div>
                    </div>

                    {company.tagline && (
                      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-blu-inkSecondary">
                        {company.tagline}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-blu-inkSecondary">
                      {company.district && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blu-warm px-3 py-1.5">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {tx(company.district)}
                        </span>
                      )}
                      {company.company_size && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blu-warm px-3 py-1.5 tabular-nums">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {tx('{0} staff', [company.company_size])}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-3 py-1.5 font-semibold ${
                          company.is_verified
                            ? 'bg-blu-electric/10 text-blu-electric'
                            : 'bg-blu-iceSubtle text-blu-inkMuted'
                        }`}
                      >
                        {company.is_verified ? tx('Verified Employer') : tx('Self-Declared')}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-blu-iceSubtle pt-4 text-sm">
                    <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-blu-ink">
                      <Briefcase className="h-4 w-4 text-blu-electric" aria-hidden="true" />
                      {company.active_jobs_count === 1 ? tx('1 open role') : tx('{0} open roles', [company.active_jobs_count])}
                    </span>
                    <span className="font-semibold text-blu-electric">{tx('View Company →')}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-blu-border bg-white p-6 sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-electric">
            {tx('Employer Registration FAQ')}
          </p>
          <h2 className="mt-1.5 font-display text-xl font-extrabold text-blu-ink">
            {tx('How can an engineering company or contractor register on Blu Sri Lanka?')}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-blu-inkSecondary">
            {tx('Any Sri Lankan employer, MEP contractor, solar EPC, or technical workshop can create an account and submit a Company Profile at blu.lk/companies/register. After business registration review, verified companies can publish domestic vacancies and confirm employee affiliations.')}
          </p>
        </section>
      </div>
    </div>
  );
}
