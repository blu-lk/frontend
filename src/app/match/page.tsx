import { Suspense } from 'react';
import type { Metadata } from 'next';
import { apiFetch } from '@/lib/api';
import { getT } from '@/lib/i18n-server';
import { MatchWorkspace } from '@/components/match/MatchWorkspace';
import { JsonLd } from '@/components/seo/JsonLd';
import type { TaxonomiesBootstrap } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');
const TITLE = 'Blu Match | Swipe-to-Match Verified Tradespeople in Sri Lanka';
const DESCRIPTION =
  'Post a repair or installation job in 30 seconds. Up to 5 Blu professionals match with it and quote you on WhatsApp. Free, with no commission.';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/match' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/match' },
};

const matchJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      name: 'Blu Match',
      serviceType: 'Skilled trade job matching',
      url: `${SITE_URL}/match`,
      description: DESCRIPTION,
      areaServed: { '@type': 'Country', name: 'Sri Lanka' },
      provider: { '@type': 'Organization', name: 'Blu', url: SITE_URL },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'LKR' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Blu Match', item: `${SITE_URL}/match` },
      ],
    },
  ],
};

export default async function MatchPage() {
  const tx = await getT();
  let taxonomies: TaxonomiesBootstrap = { locale: 'en', categories: [], skills: [], districts: [], nvq_levels: [] };
  try {
    taxonomies = await apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', { token: null, cache: 'no-store' });
  } catch {
    // The workspace asks again from the browser.
  }

  return (
    <div className="bg-blu-warm pb-16">
      <JsonLd data={matchJsonLd} />
      <div className="blu-container group pt-5 lg:pt-12">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-[30px] font-extrabold leading-tight tracking-[-0.035em] text-blu-ink sm:text-[44px]">{tx('Blu Match')}</h1>
          {/* On phones the job card needs this space. */}
          <p className="mx-auto mt-2 max-w-xl max-sm:group-has-[[data-mode=swipe]]:hidden text-[15px] leading-relaxed text-blu-inkSecondary sm:text-[17px]">
            {tx('Post a job and up to 5 Blu pros match with it, then quote on WhatsApp. Free for everyone, no commission.')}
          </p>
        </header>
        <div className="mt-4 sm:mt-6">
          <Suspense fallback={<div className="min-h-[560px]" />}>
            <MatchWorkspace taxonomies={taxonomies} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
