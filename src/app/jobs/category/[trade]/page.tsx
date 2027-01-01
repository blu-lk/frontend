import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { JobsExplorer } from '@/components/careers/JobsExplorer';
import { JsonLd } from '@/components/seo/JsonLd';
import { indexWhen, openJobCount } from '@/lib/directory';
import { ALL_TRADE_SEO_PROFILES, findTradeSeoProfile } from '@/lib/seo-trades';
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
  const seo = findTradeSeoProfile(trade);
  const label = seo ? seo.workerSingular : toTitleCase(trade);
  const title = `${label} Jobs & Vacancies in Sri Lanka`;
  const description = seo
    ? `Apply for domestic ${seo.workerSingular.toLowerCase()} jobs, fixed-term contracts, and NVQ apprenticeships across Sri Lanka on Blu Careers. One-tap application with your Blu Profile.`
    : `Browse domestic ${label.toLowerCase()} employment, fixed-term contracts, and apprenticeships across Sri Lanka on Blu Careers.`;

  const openJobs = await openJobCount('trade', trade);

  return {
    title,
    ...indexWhen(openJobs === null ? null : openJobs > 0),
    description,
    keywords: [
      `${label.toLowerCase()} jobs Sri Lanka`,
      `${label.toLowerCase()} vacancies Colombo`,
      'blue collar jobs Sri Lanka',
      'skilled technician jobs Sri Lanka',
      'NVQ jobs Sri Lanka',
      'Blu Careers',
    ],
    alternates: { canonical: `/jobs/category/${trade}` },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/jobs/category/${trade}`,
      title: `${title} | Blu`,
      description,
    },
  };
}

export default async function JobsByCategoryPage({
  params,
}: {
  params: Promise<{ trade: string }>;
}) {
  const tx = await getT();
  const { trade } = await params;
  const seo = findTradeSeoProfile(trade);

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

  const matchedCat = taxonomies.categories.find((c) => c.slug === trade);
  const categoryTitle = seo ? `${seo.workerSingular} Jobs` : matchedCat?.name || `${toTitleCase(trade)} Jobs`;
  const visibleTitle = seo ? tx('{0} Jobs', [tx(seo.workerSingular)]) : tx(categoryTitle);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${categoryTitle} in Sri Lanka`,
        url: `${SITE_URL}/jobs/category/${trade}`,
        description: `Domestic ${categoryTitle.toLowerCase()}, fixed-term contracts, and NVQ apprenticeships across Sri Lanka on Blu Careers.`,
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
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `How do I apply for ${categoryTitle.toLowerCase()} in Sri Lanka on Blu?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Create a free Blu Profile with your work history, project photos, and NVQ credentials, then apply in one tap to verified domestic ${categoryTitle.toLowerCase()} across all 25 Sri Lankan districts.`,
            },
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
              {tx('{0} in Sri Lanka', [visibleTitle])}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-blu-inkSecondary">
              {tx(seo?.summary) || tx('Domestic skilled employment, fixed-term contracts, and NVQ apprenticeships in Sri Lanka.')}
            </p>
          </div>
          <Link
            href={`/professionals/${trade}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric"
          >
            {tx('Browse {0}', [seo?.workerPlural || tx('Professionals')])}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-8">
          <JobsExplorer
            initialJobs={jobs}
            total={total}
            taxonomies={taxonomies}
            initialFilters={{ trade }}
          />
        </div>

        <section className="mt-10 rounded-2xl border border-blu-border bg-white p-6">
          <h2 className="font-display text-lg font-extrabold text-blu-ink">
            {tx('How do I apply for {0} in Sri Lanka on Blu?', [categoryTitle.toLowerCase()])}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-blu-inkSecondary">
            {tx('Create a free Blu Profile with your work history, project photos, and NVQ credentials, then apply in one tap to verified domestic {0} across all 25 Sri Lankan districts.', [categoryTitle.toLowerCase()])}
          </p>
        </section>

        <section className="mt-10 border-t border-blu-border pt-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-inkSecondary">
            {tx('Other Blue-Collar & Technical Job Categories in Sri Lanka')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ALL_TRADE_SEO_PROFILES.filter((t) => t.slug !== trade).map((t) => (
              <Link
                key={t.slug}
                href={`/jobs/category/${t.slug}`}
                className="rounded-full border border-blu-border bg-white px-3.5 py-1.5 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-electric"
              >
                {tx('{0} Jobs', [tx(t.workerSingular)])}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
