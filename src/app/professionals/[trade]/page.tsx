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
  params: Promise<{ trade: string }>;
}): Promise<Metadata> {
  const { trade } = await params;
  const readable = trade
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    title: `${readable} Professionals in Sri Lanka`,
    description: `Browse verified ${readable.toLowerCase()} specialists, project portfolios, and NVQ credentials across Sri Lanka on Blu.`,
    alternates: { canonical: `/professionals/${trade}` },
  };
}

export default async function TradeDirectoryLandingPage({
  params,
}: {
  params: Promise<{ trade: string }>;
}) {
  const { trade } = await params;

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
      }>(`/api/v1/professionals?category=${encodeURIComponent(trade)}`, { token: null, cache: 'no-store' }),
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
        name: `${title} Professionals in Sri Lanka`,
        url: `${SITE_URL}/professionals/${trade}`,
        description: `Verified ${title.toLowerCase()} professionals, portfolios, and NVQ credentials across Sri Lanka on Blu.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Professionals', item: `${SITE_URL}/professionals` },
          { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}/professionals/${trade}` },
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
          <span className="text-[#111318]">{title}</span>
        </nav>

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-[-0.035em] text-[#111318] sm:text-4xl">
            {title} in Sri Lanka
          </h1>
          {matched?.description && (
            <p className="mt-2 max-w-2xl text-sm text-[#525866]">{matched.description}</p>
          )}
        </div>

        <ProfessionalsExplorer
          initialProfessionals={initialPros}
          initialMeta={initialMeta}
          taxonomies={taxonomies}
          lockedCategorySlug={trade}
        />
      </div>
    </div>
  );
}
