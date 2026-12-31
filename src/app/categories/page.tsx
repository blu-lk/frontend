import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { JsonLd } from '@/components/seo/JsonLd';
import type { TaxonomiesBootstrap } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const categoriesJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Skilled Trade Categories in Sri Lanka | BLU',
      url: `${SITE_URL}/categories`,
      description:
        'Explore BLU professional trade categories across Sri Lanka: Electrical, HVAC, Solar PV, Plumbing & MEP, Automotive, Welding, Carpentry, Masonry, and NVQ graduates.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Trade Categories', item: `${SITE_URL}/categories` },
      ],
    },
  ],
};

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skilled Trade Categories',
  description:
    'Explore Blu professional trade categories across Sri Lanka: Electrical, HVAC, Solar PV, Plumbing & MEP, Automotive, Welding, Carpentry, Masonry, and vocational graduates.',
  alternates: { canonical: '/categories' },
};

export default async function TradeCategoriesPage() {
  const tx = await getT();
  let categories: TaxonomiesBootstrap['categories'] = [];
  try {
    const res = await apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', {
      token: null,
      cache: 'no-store',
    });
    categories = res.categories || [];
  } catch {
    categories = [];
  }

  const tier1 = categories.filter((c) => c.tier === 1);
  const openTrades = categories.filter((c) => c.tier > 1);

  return (
    <div className="bg-white py-12 lg:py-16">
      <JsonLd data={categoriesJsonLd} />
      <div className="blu-container">
        <div className="max-w-3xl border-b border-blu-border pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blu-electric">
            {tx('Blu Skilled Trade Taxonomy')}
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.035em] text-blu-ink sm:text-5xl">
            {tx('Professional Categories')}
          </h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-blu-inkSecondary">
            {tx('Blu prioritizes five high-credential technical sectors across Sri Lanka while keeping registration open to skilled craftspeople, machine operators, contractors, and NVQ vocational graduates across all trades.')}
          </p>
        </div>

        {/* Tier 1 Priority Technical Trades */}
        <section className="mt-10">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-blu-electric">
              {tx('Priority Technical Sectors')}
            </h2>
            <span className="text-xs text-blu-inkMuted">{tx('Electrical · HVAC · Solar · Plumbing/MEP · Automotive')}</span>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tier1.map((cat) => (
              <Link
                key={cat.slug}
                href={`/professionals/${cat.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-blu-border bg-blu-warm/70 p-6 transition hover:border-blu-ink hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-blu-electric/10 px-2.5 py-0.5 text-[11px] font-semibold text-blu-electric">
                      {tx('Priority Sector')}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-blu-inkMuted transition group-hover:text-blu-electric" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-blu-ink group-hover:text-blu-electric">
                    {cat.name}
                  </h3>
                  {(cat.name_si || cat.name_ta) && (
                    <p className="mt-1 text-xs text-blu-inkMuted">
                      {[cat.name_si, cat.name_ta].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {cat.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-blu-inkSecondary">
                      {tx(cat.description)}
                    </p>
                  )}
                </div>
                <div className="mt-5 border-t border-blu-border pt-3 text-xs font-semibold text-blu-ink">
                  {(cat.published_profiles_count ?? 0) > 0
                    ? tx('{0} published profiles', [cat.published_profiles_count])
                    : tx('View directory')}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* All Open Trades */}
        {openTrades.length > 0 && (
          <section className="mt-14">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-blu-ink">
                {tx('Additional Skilled Trades & Emerging Talent')}
              </h2>
              <span className="text-xs text-blu-inkMuted">{tx('Open to all verified craftspeople & graduates')}</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {openTrades.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/professionals/${cat.slug}`}
                  className="group rounded-2xl border border-blu-border bg-white p-5 transition hover:border-blu-ink"
                >
                  <h3 className="font-display text-[15.5px] font-bold text-blu-ink group-hover:text-blu-electric">
                    {cat.name}
                  </h3>
                  {(cat.name_si || cat.name_ta) && (
                    <p className="mt-1 text-[11px] text-blu-inkMuted line-clamp-1">
                      {[cat.name_si, cat.name_ta].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {cat.description && (
                    <p className="mt-2 text-xs leading-relaxed text-blu-inkSecondary line-clamp-2">
                      {tx(cat.description)}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-14 flex flex-col justify-between gap-4 rounded-3xl bg-blu-charcoal p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold">{tx('Work in a specialized trade?')}</h2>
            <p className="mt-1 text-sm text-blu-darkMuted">
              {tx('Create your free Blu Profile and add your exact specializations, skills, and NVQ credentials.')}
            </p>
          </div>
          <Link
            href="/sign-up"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition hover:bg-blu-electricHover"
          >
            {tx('Join Blu Free')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
