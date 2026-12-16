import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { ProfessionalsExplorer } from '@/components/pro/ProfessionalsExplorer';
import { JsonLd } from '@/components/seo/JsonLd';
import type { ProfessionalSummary, TaxonomiesBootstrap } from '@/types/pro';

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
  params: Promise<{ trade: string; district: string }>;
}): Promise<Metadata> {
  const { trade, district } = await params;
  const tradeLabel = toTitleCase(trade);
  const districtLabel = toTitleCase(district);
  return {
    title: `${tradeLabel} in ${districtLabel}, Sri Lanka`,
    description: `Explore verified ${tradeLabel.toLowerCase()} professionals, proof-of-work portfolios, and NVQ credentials in ${districtLabel}, Sri Lanka on Blu.`,
    alternates: { canonical: `/professionals/${trade}/${district}` },
  };
}

export default async function TradeDistrictDirectoryPage({
  params,
}: {
  params: Promise<{ trade: string; district: string }>;
}) {
  const { trade, district } = await params;
  const districtName = decodeURIComponent(district)
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  let taxonomies: TaxonomiesBootstrap = {
    locale: 'en',
    categories: [],
    skills: [],
    districts: [],
    nvq_levels: [],
  };
  let initialPros: ProfessionalSummary[] = [];
  let initialMeta = { current_page: 1, last_page: 1, per_page: 12, total: 0 };

  try {
    const [taxRes, proRes] = await Promise.all([
      apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', { token: null, cache: 'no-store' }),
      apiFetch<{
        data?: ProfessionalSummary[];
        meta?: { current_page: number; last_page: number; per_page: number; total: number };
      }>(`/api/v1/professionals?category=${encodeURIComponent(trade)}&district=${encodeURIComponent(districtName)}`, {
        token: null,
        cache: 'no-store',
      }),
    ]);
    taxonomies = taxRes;
    initialPros = proRes.data || [];
    if (proRes.meta) initialMeta = proRes.meta;
  } catch {
    // graceful fallback
  }

  const matched = taxonomies.categories.find((c) => c.slug === trade);
  const title = matched?.name || toTitleCase(trade);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${title} in ${districtName}, Sri Lanka`,
        url: `${SITE_URL}/professionals/${trade}/${district}`,
        description: `Verified ${title.toLowerCase()} technicians and project portfolios in ${districtName}, Sri Lanka.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Professionals', item: `${SITE_URL}/professionals` },
          { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}/professionals/${trade}` },
          {
            '@type': 'ListItem',
            position: 4,
            name: districtName,
            item: `${SITE_URL}/professionals/${trade}/${district}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="bg-[#F7F6F2] py-10 lg:py-14">
      <JsonLd data={jsonLd} />
      <div className="blu-container">
        <nav className="mb-4 flex items-center gap-1.5 text-xs font-medium text-[#525866]" aria-label="Breadcrumb">
          <Link href="/professionals" className="hover:text-[#111318]">
            Professionals
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/professionals/${trade}`} className="hover:text-[#111318]">
            {title}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-[#111318]">{districtName}</span>
        </nav>

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-[-0.035em] text-[#111318] sm:text-4xl">
            {title} in {districtName}
          </h1>
          <p className="mt-2 text-sm text-[#525866]">
            Published professionals and proof-of-work portfolios based in {districtName}, Sri Lanka.
          </p>
        </div>

        <ProfessionalsExplorer
          initialProfessionals={initialPros}
          initialMeta={initialMeta}
          taxonomies={taxonomies}
          lockedCategorySlug={trade}
          lockedDistrict={districtName}
        />
      </div>
    </div>
  );
}
