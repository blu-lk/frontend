import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { JobsExplorer } from '@/components/careers/JobsExplorer';
import { JsonLd } from '@/components/seo/JsonLd';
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
  const label = toTitleCase(district);
  return {
    title: `Skilled Trade Jobs in ${label}, Sri Lanka`,
    description: `Open domestic technical employment, apprenticeships, and contract vacancies in ${label}, Sri Lanka on Blu Careers.`,
    alternates: { canonical: `/jobs/location/${district}` },
  };
}

export default async function JobsByDistrictPage({
  params,
}: {
  params: Promise<{ district: string }>;
}) {
  const { district } = await params;
  const normalizedDistrict = decodeURIComponent(district)
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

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
      apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap?lang=en', {
        token: null,
        cache: 'no-store',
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
        name: `Skilled Trade Jobs in ${normalizedDistrict}, Sri Lanka`,
        url: `${SITE_URL}/jobs/location/${district}`,
        description: `Domestic skilled employment and vocational placements in ${normalizedDistrict}, Sri Lanka.`,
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
            item: `${SITE_URL}/jobs/location/${district}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="bg-[#F7F6F2] py-12 lg:py-16">
      <JsonLd data={jsonLd} />
      <div className="blu-container">
        <Link href="/jobs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525866] hover:text-[#111318]">
          <ArrowLeft className="h-3.5 w-3.5" /> All Opportunities
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-[#111318] sm:text-4xl">
          Skilled Trade Jobs in {normalizedDistrict}
        </h1>
        <p className="mt-2 text-sm text-[#525866]">
          Open domestic vacancies across {normalizedDistrict}, Sri Lanka.
        </p>
        <div className="mt-8">
          <JobsExplorer
            initialJobs={jobs}
            total={total}
            taxonomies={taxonomies}
            initialFilters={{ district: normalizedDistrict }}
          />
        </div>
      </div>
    </div>
  );
}
