import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import Link from 'next/link';
import { ArrowRight, ChevronRight, MapPin, Wrench } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { ProfessionalsExplorer } from '@/components/pro/ProfessionalsExplorer';
import { JsonLd } from '@/components/seo/JsonLd';
import { filledProfessionalPages, indexWhen } from '@/lib/directory';
import { SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';
import {
  ALL_TRADE_SEO_PROFILES,
  buildTradeDistrictFaqs,
  findTradeSeoProfile,
} from '@/lib/seo-trades';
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
  const seo = findTradeSeoProfile(trade);
  const workerTitle = seo ? seo.workerPlural : `${toTitleCase(trade)} Professionals`;
  const title = `${workerTitle} in Sri Lanka`;
  const description = seo
    ? `Find ${seo.workerPlural.toLowerCase()} across all 25 districts of Sri Lanka on Blu. Inspect completed work portfolios, ${seo.credentials}, and contact skilled pros directly.`
    : `Browse ${toTitleCase(trade).toLowerCase()} specialists, project portfolios, and NVQ credentials across Sri Lanka on Blu.`;

  const filled = await filledProfessionalPages();

  return {
    title,
    ...indexWhen(filled && filled.has(trade)),
    description,
    keywords: [
      ...(seo?.searchAliases.map((a) => `${a} Sri Lanka`) || []),
      ...(seo?.searchAliases.map((a) => `${a} Colombo`) || []),
      `blue collar ${toTitleCase(trade).toLowerCase()} Sri Lanka`,
      `NVQ ${toTitleCase(trade).toLowerCase()} Sri Lanka`,
      'skilled workers Sri Lanka',
      'Blu Sri Lanka',
    ],
    alternates: { canonical: `/professionals/${trade}` },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/professionals/${trade}`,
      title: `${title} | Blu`,
      description,
    },
  };
}

export default async function TradeDirectoryLandingPage({
  params,
}: {
  params: Promise<{ trade: string }>;
}) {
  const tx = await getT();
  const { trade } = await params;
  const seo = findTradeSeoProfile(trade);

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
      apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', { token: null, revalidate: 300 }),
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
  const title = seo?.workerPlural || matched?.name || toTitleCase(trade);
  const visibleTitle = tx(title);
  const inlineTitle = visibleTitle === title ? title.toLowerCase() : visibleTitle;
  const faqs = seo ? buildTradeDistrictFaqs(seo, tx) : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${title} in Sri Lanka`,
        url: `${SITE_URL}/professionals/${trade}`,
        description:
          seo?.summary ||
          `${title}, work portfolios, and NVQ credentials across Sri Lanka on Blu.`,
        areaServed: { '@type': 'Country', name: 'Sri Lanka' },
        speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.blu-trade-faq'] },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Professionals', item: `${SITE_URL}/professionals` },
          { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}/professionals/${trade}` },
        ],
      },
      ...(faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="bg-blu-warm py-10 lg:py-14">
      <JsonLd data={jsonLd} />
      <div className="blu-container">
        <nav className="mb-4 flex items-center gap-1.5 text-xs font-medium text-blu-inkSecondary" aria-label={tx('Breadcrumb')}>
          <Link href="/" className="hover:text-blu-ink">
            {tx('Home')}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/professionals" className="hover:text-blu-ink">
            {tx('Professionals')}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-blu-ink">{visibleTitle}</span>
        </nav>

        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-[-0.035em] text-blu-ink sm:text-4xl">
              {tx('{0} in Sri Lanka', [visibleTitle])}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-blu-inkSecondary sm:text-base">
              {tx(seo?.summary || matched?.description) || tx('Discover verified {0} across Sri Lanka.', [inlineTitle])}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/jobs/category/${trade}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-4 py-2 text-xs font-semibold text-blu-ink transition hover:border-blu-ink"
            >
              {tx('{0} Jobs', [seo?.workerSingular || visibleTitle])}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {seo && (
              <Link
                href={seo.recommendedTool.href}
                className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white transition hover:bg-blu-electric"
              >
                <Wrench className="h-3.5 w-3.5" />
                {tx(seo.recommendedTool.label)}
              </Link>
            )}
          </div>
        </div>

        <ProfessionalsExplorer
          initialProfessionals={initialPros}
          initialMeta={initialMeta}
          taxonomies={taxonomies}
          lockedCategorySlug={trade}
        />

        {/* Local District SEO Cross-Links for this Trade */}
        <section className="mt-14 rounded-2xl border border-blu-border bg-white p-6 sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-electric">
            {tx('Browse by District')}
          </p>
          <h2 className="mt-1.5 font-display text-xl font-bold text-blu-ink">
            {tx('Find {0} Across All 25 Districts of Sri Lanka', [visibleTitle])}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {SRI_LANKA_DISTRICTS_GEO.map((d) => (
              <Link
                key={d.slug}
                href={`/professionals/${trade}/${d.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-blu-border bg-blu-warm px-3.5 py-1.5 text-xs font-semibold text-blu-charcoal3 transition hover:border-blu-electric hover:text-blu-electric"
              >
                <MapPin className="h-3 w-3 text-blu-electric" />
                {tx('{0} in {1}', [seo?.workerSingular || visibleTitle, tx(d.name)])}
              </Link>
            ))}
          </div>
        </section>

        {/* Rich Trade Scope & AEO FAQ Section */}
        {seo && (
          <section className="blu-trade-faq mt-8 grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-blu-border bg-white p-6 lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-inkSecondary">
                {tx('Trade Scope & Credentials')}
              </p>
              <h2 className="mt-1.5 font-display text-lg font-bold text-blu-ink">
                {tx('Common {0} Services in Sri Lanka', [seo.name])}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-blu-inkSecondary">
                {seo.typicalWork.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blu-electric" />
                    {tx(item)}
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-blu-border pt-4 text-xs leading-relaxed text-blu-inkSecondary">
                <strong className="text-blu-ink">{tx('Key Sri Lankan Credentials:')}</strong>{' '}
                {tx(seo.credentials)}.
              </p>
            </div>

            <div className="rounded-2xl border border-blu-border bg-white p-6 lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-inkSecondary">
                {tx('Frequently Asked Questions')}
              </p>
              <dl className="mt-3 space-y-4">
                {faqs.map((faq) => (
                  <div key={faq.q} className="rounded-xl border border-blu-border bg-blu-warm/60 p-4">
                    <dt className="font-display text-sm font-bold text-blu-ink">{faq.q}</dt>
                    <dd className="mt-1.5 text-xs leading-relaxed text-blu-inkSecondary">{faq.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {/* Related Skilled Trades Mesh */}
        <section className="mt-8 border-t border-blu-border pt-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-inkSecondary">
            {tx('Other Skilled Trades on Blu Sri Lanka')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ALL_TRADE_SEO_PROFILES.filter((t) => t.slug !== trade).map((t) => (
              <Link
                key={t.slug}
                href={`/professionals/${t.slug}`}
                className="rounded-full border border-blu-border bg-white px-3.5 py-1.5 text-xs font-semibold text-blu-inkSecondary transition hover:border-blu-ink hover:text-blu-ink"
              >
                {tx(t.workerPlural)}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
