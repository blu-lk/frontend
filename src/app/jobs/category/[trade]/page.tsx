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
  params: Promise<{ trade: string }>;
}): Promise<Metadata> {
  const { trade } = await params;
  const label = toTitleCase(trade);
  return {
    title: `${label} Jobs in Sri Lanka`,
    description: `Browse verified domestic ${label.toLowerCase()} employment, fixed-term contracts, and apprenticeships across Sri Lanka on Blu Careers.`,
    alternates: { canonical: `/jobs/category/${trade}` },
  };
}

export default async function JobsByCategoryPage({
  params,
}: {
  params: Promise<{ trade: string }>;
}) {
  const { trade } = await params;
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
        `/api/v1/jobs?trade=${encodeURIComponent(trade)}`,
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

  const matchedCat = taxonomies.categories.find((c) => c.slug === trade);
  const categoryTitle = matchedCat?.name || toTitleCase(trade);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${categoryTitle} Jobs in Sri Lanka`,
        url: `${SITE_URL}/jobs/category/${trade}`,
        description: `Domestic ${categoryTitle.toLowerCase()} employment, contracts, and NVQ apprenticeships across Sri Lanka.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Opportunities', item: `${SITE_URL}/jobs` },
          {
            '@type': 'ListItem',
            position: 3,
            name: categoryTitle,
            item: `${SITE_URL}/jobs/category/${trade}`,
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
          {matchedCat ? `${matchedCat.name} Opportunities` : `${trade.replace(/-/g, ' ')} Jobs`}
        </h1>
        <p className="mt-2 text-sm text-[#525866]">
          Domestic skilled employment and contract vacancies in Sri Lanka.
        </p>
        <div className="mt-8">
          <JobsExplorer
            initialJobs={jobs}
            total={total}
            taxonomies={taxonomies}
            initialFilters={{ trade }}
          />
        </div>
      </div>
    </div>
  );
}
