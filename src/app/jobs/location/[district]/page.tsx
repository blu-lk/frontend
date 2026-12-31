import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Store } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { JobsExplorer } from '@/components/careers/JobsExplorer';
import { JsonLd } from '@/components/seo/JsonLd';
import { indexWhen, openJobCount } from '@/lib/directory';
import {
  findDistrictBySlugOrName,
  SRI_LANKA_DISTRICTS_GEO,
} from '@/lib/hardware-data';
import { ALL_TRADE_SEO_PROFILES } from '@/lib/seo-trades';
import type { JobOpportunityItem, TaxonomiesBootstrap } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

function toTitleCase(slug: string): string {
  return decodeURIComponent(slug)
    .split('-')
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ district: string }>;
}): Promise<Metadata> {
  const { district } = await params;
  const meta = findDistrictBySlugOrName(district);
  const label = meta?.name || toTitleCase(district);
  const title = `Blue-Collar & Skilled Trade Jobs in ${label}, Sri Lanka`;
  const description = `Find technician, electrician, HVAC, solar, plumbing, mechanic, welding, and NVQ jobs in ${label} District, Sri Lanka on Blu Careers.`;

  const openJobs = await openJobCount('district', label);

  return {
    title,
    ...indexWhen(openJobs === null ? null : openJobs > 0),
    description,
    keywords: [
      `technician jobs in ${label}`,
      `blue collar jobs ${label} Sri Lanka`,
      `skilled worker vacancies ${label}`,
      `electrician jobs ${label}`,
      `NVQ jobs ${label}`,
      'Blu Careers Sri Lanka',
    ],
    alternates: { canonical: `/jobs/location/${meta?.slug || district}` },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/jobs/location/${meta?.slug || district}`,
      title: `${title} | Blu`,
      description,
    },
  };
}

export default async function JobsByDistrictPage({
  params,
}: {
  params: Promise<{ district: string }>;
}) {
  const tx = await getT();
  const { district } = await params;
  const meta = findDistrictBySlugOrName(district);
  const normalizedDistrict = meta?.name || toTitleCase(district);
  const districtSlug = meta?.slug || district.toLowerCase();

  let jobs: JobOpportunityItem[] = [];
  let total = 0;
  let taxonomies: TaxonomiesBootstrap = {
    locale: 'en',
    categories: [],
    skills: [],
    districts: [],
    nvq_levels: [],
  };

  try {
    const [jobsRes, taxRes] = await Promise.all([
      apiFetch<{ data?: JobOpportunityItem[]; meta?: { total: number } }>(
        `/api/v1/jobs?district=${encodeURIComponent(normalizedDistrict)}`,
        { token: null, cache: 'no-store' }
      ),
      apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', {
        token: null,
        revalidate: 300,
      }),
    ]);
    jobs = jobsRes.data || [];
    total = jobsRes.meta?.total ?? jobs.length;
    taxonomies = taxRes;
  } catch {
    jobs = [];
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `Skilled Trade & Blue-Collar Jobs in ${normalizedDistrict}, Sri Lanka`,
        url: `${SITE_URL}/jobs/location/${districtSlug}`,
        description: `Domestic skilled employment, contracts, and NVQ vocational placements in ${normalizedDistrict}, Sri Lanka.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Opportunities', item: `${SITE_URL}/jobs` },
          {
            '@type': 'ListItem',
            position: 3,
            name: normalizedDistrict,
            item: `${SITE_URL}/jobs/location/${districtSlug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="bg-blu-warm py-12 lg:py-16">
      <JsonLd data={jsonLd} />
      <div className="blu-container">
        <Link href="/jobs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-inkSecondary hover:text-blu-ink">
          <ArrowLeft className="h-3.5 w-3.5" />{' '}{tx('All Opportunities')}
        </Link>
        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-blu-ink sm:text-4xl">
              {tx('Skilled Trade Jobs in {0}', [normalizedDistrict])}
            </h1>
            <p className="mt-2 text-sm text-blu-inkSecondary">
              {tx('Open domestic vacancies, contracts, and apprenticeships across {0}{1}, Sri Lanka.', [normalizedDistrict, meta ? ` (${meta.hubHint})` : ''])}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/professionals?district=${encodeURIComponent(normalizedDistrict)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-ink"
            >
              {tx('{0} Skilled Workers', [normalizedDistrict])}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/hardware/${districtSlug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric"
            >
              <Store className="h-3.5 w-3.5" />
              {tx('{0} Hardware', [normalizedDistrict])}
            </Link>
          </div>
        </div>
        <div className="mt-8">
          <JobsExplorer
            initialJobs={jobs}
            total={total}
            taxonomies={taxonomies}
            initialFilters={{ district: normalizedDistrict }}
          />
        </div>

        <section className="mt-12 grid gap-6 border-t border-blu-border pt-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-inkSecondary">
              {tx('Find Skilled Workers in {0}', [normalizedDistrict])}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ALL_TRADE_SEO_PROFILES.slice(0, 8).map((t) => (
                <Link
                  key={t.slug}
                  href={`/professionals/${t.slug}/${districtSlug}`}
                  className="rounded-full border border-blu-border bg-white px-3 py-1 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-electric"
                >
                  {tx('{0} in {1}', [tx(t.workerSingular), normalizedDistrict])}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-inkSecondary">
              {tx('Skilled Jobs in Other Sri Lankan Districts')}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SRI_LANKA_DISTRICTS_GEO.filter((d) => d.slug !== districtSlug)
                .slice(0, 12)
                .map((d) => (
                  <Link
                    key={d.slug}
                    href={`/jobs/location/${d.slug}`}
                    className="rounded-full border border-blu-border bg-white px-3 py-1 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-electric"
                  >
                    {tx('{0} Jobs', [tx(d.name)])}
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
