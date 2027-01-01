import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import Link from 'next/link';
import { ArrowRight, ChevronRight, MapPin, Store, Wrench } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { ProfessionalsExplorer } from '@/components/pro/ProfessionalsExplorer';
import { JsonLd } from '@/components/seo/JsonLd';
import { filledProfessionalPages, indexWhen } from '@/lib/directory';
import {
  findDistrictBySlugOrName,
  SRI_LANKA_DISTRICTS_GEO,
} from '@/lib/hardware-data';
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
  params: Promise<{ trade: string; district: string }>;
}): Promise<Metadata> {
  const { trade, district } = await params;
  const seo = findTradeSeoProfile(trade);
  const districtMeta = findDistrictBySlugOrName(district);
  const districtLabel = districtMeta?.name || toTitleCase(district);
  const workerTitle = seo ? seo.workerPlural : toTitleCase(trade);

  const title = `${workerTitle} in ${districtLabel}, Sri Lanka`;
  const description = seo
    ? `Find ${seo.workerPlural.toLowerCase()} in ${districtLabel} (${districtMeta?.hubHint || 'Sri Lanka'}). View real project portfolios, NVQ qualifications, and digital Blu Cards on Blu.`
    : `Explore ${workerTitle.toLowerCase()} professionals, proof-of-work portfolios, and NVQ credentials in ${districtLabel}, Sri Lanka on Blu.`;

  const districtSlug = districtMeta?.slug || district.toLowerCase();
  const filled = await filledProfessionalPages();

  return {
    title,
    ...indexWhen(filled && filled.has(`${trade}/${districtSlug}`)),
    description,
    keywords: [
      ...(seo?.searchAliases.map((a) => `${a} in ${districtLabel}`) || []),
      ...(seo?.searchAliases.map((a) => `${a} ${districtLabel} Sri Lanka`) || []),
      `skilled workers ${districtLabel}`,
      `blue collar workers ${districtLabel} Sri Lanka`,
      `Blu ${districtLabel}`,
    ],
    alternates: { canonical: `/professionals/${trade}/${districtSlug}` },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/professionals/${trade}/${districtSlug}`,
      title: `${title} | Blu`,
      description,
    },
  };
}

export default async function TradeDistrictDirectoryPage({
  params,
}: {
  params: Promise<{ trade: string; district: string }>;
}) {
  const tx = await getT();
  const { trade, district } = await params;
  const seo = findTradeSeoProfile(trade);
  const districtMeta = findDistrictBySlugOrName(district);
  const districtName = districtMeta?.name || toTitleCase(district);
  const districtSlug = districtMeta?.slug || district.toLowerCase();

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
  const title = seo?.workerPlural || matched?.name || toTitleCase(trade);
  const visibleTitle = tx(title);
  const inlineTitle = visibleTitle === title ? title.toLowerCase() : visibleTitle;
  const faqs = seo ? buildTradeDistrictFaqs(seo, tx, districtName) : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${title} in ${districtName}, Sri Lanka`,
        url: `${SITE_URL}/professionals/${trade}/${districtSlug}`,
        description: `${title}, completed project portfolios, and NVQ credentials in ${districtName}, Sri Lanka.`,
        about: districtMeta
          ? {
              '@type': 'Place',
              name: `${districtName} District, Sri Lanka`,
              geo: {
                '@type': 'GeoCoordinates',
                latitude: districtMeta.lat,
                longitude: districtMeta.lng,
              },
            }
          : undefined,
        speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.blu-local-faq'] },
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
            item: `${SITE_URL}/professionals/${trade}/${districtSlug}`,
          },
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
          <Link href={`/professionals/${trade}`} className="hover:text-blu-ink">
            {visibleTitle}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-blu-ink">{tx(districtName)}</span>
        </nav>

        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-[-0.035em] text-blu-ink sm:text-4xl">
              {tx('{0} in {1}', [visibleTitle, tx(districtName)])}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-blu-inkSecondary sm:text-base">
              {tx('Published {0} and verified proof-of-work portfolios serving {1}{2}, Sri Lanka.', [inlineTitle, tx(districtName), districtMeta ? ` (${districtMeta.hubHint})` : ''])}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/jobs/location/${districtSlug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-ink"
            >
              {tx('{0} Trade Jobs', [tx(districtName)])}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/hardware/${districtSlug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric"
            >
              <Store className="h-3.5 w-3.5" />
              {tx('{0} Hardware Stores', [tx(districtName)])}
            </Link>
          </div>
        </div>

        <ProfessionalsExplorer
          initialProfessionals={initialPros}
          initialMeta={initialMeta}
          taxonomies={taxonomies}
          lockedCategorySlug={trade}
          lockedDistrict={districtName}
        />

        {/* Local District FAQ + Trade Guidance (prevents thin local pages) */}
        {seo && (
          <section className="blu-local-faq mt-14 grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-blu-border bg-white p-6 lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-electric">
                {tx('{0} Local Guide', [tx(districtName)])}
              </p>
              <h2 className="mt-1.5 font-display text-lg font-bold text-blu-ink">
                {tx('Hiring {0} in {1}', [tx(seo.workerPlural), tx(districtName)])}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">{tx(seo.summary)}</p>
              <ul className="mt-3 space-y-1.5 text-xs text-blu-charcoal3">
                {seo.typicalWork.map((w) => (
                  <li key={w} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blu-electric" />
                    {tx(w)}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-blu-border pt-4">
                <Link
                  href={seo.recommendedTool.href}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-electric hover:underline"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  {tx(seo.recommendedTool.label)}
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-blu-border bg-white p-6 lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-inkSecondary">
                {tx('{0} Quick Answers', [tx(districtName)])}
              </p>
              <dl className="mt-3 space-y-3.5">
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

        {/* Sibling Districts + Other Trades in this District (Dense Internal SEO Graph) */}
        <section className="mt-8 grid gap-6 rounded-2xl border border-blu-border bg-white p-6 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-inkSecondary">
              {tx('Other Skilled Trades in {0}', [tx(districtName)])}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ALL_TRADE_SEO_PROFILES.filter((t) => t.slug !== trade)
                .slice(0, 10)
                .map((t) => (
                  <Link
                    key={t.slug}
                    href={`/professionals/${t.slug}/${districtSlug}`}
                    className="rounded-full border border-blu-border bg-blu-warm px-3 py-1 text-xs font-semibold text-blu-charcoal3 hover:border-blu-electric hover:text-blu-electric"
                  >
                    {tx('{0} in {1}', [tx(t.workerSingular), tx(districtName)])}
                  </Link>
                ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-inkSecondary">
              {tx('{0} in Nearby Districts', [seo?.workerPlural || visibleTitle])}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SRI_LANKA_DISTRICTS_GEO.filter((d) => d.slug !== districtSlug)
                .slice(0, 12)
                .map((d) => (
                  <Link
                    key={d.slug}
                    href={`/professionals/${trade}/${d.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-border bg-blu-warm px-3 py-1 text-xs font-semibold text-blu-charcoal3 hover:border-blu-electric hover:text-blu-electric"
                  >
                    <MapPin className="h-3 w-3 text-blu-electric" />
                    {tx(d.name)}
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
