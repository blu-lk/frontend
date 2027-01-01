import { Suspense } from 'react';
import type { Metadata } from 'next';
import { apiFetch } from '@/lib/api';
import { getT } from '@/lib/i18n-server';
import { MatchWorkspace } from '@/components/match/MatchWorkspace';
import { MatchStepsAndSupportSection } from '@/components/showcase/SectionDemoPreviews';
import { JsonLd } from '@/components/seo/JsonLd';
import type { TaxonomiesBootstrap } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');
const TITLE = 'Blu Match | Swipe-to-Match Tradespeople in Sri Lanka';
const DESCRIPTION =
  'Post a repair or installation job in 30 seconds. Up to 5 Blu professionals match with it and quote you on WhatsApp. Free, with no commission.';

const MATCH_FAQS = [
  {
    q: 'How does BLU Match work for homeowners and businesses in Sri Lanka?',
    a: 'Post your repair, installation, or renovation job in 30 seconds with a photo, trade category, district, and budget. Up to 5 skilled professionals on BLU match with your request and send direct quotes on WhatsApp with no blind bidding wars.',
  },
  {
    q: 'Does BLU Match charge commission on jobs or quotes?',
    a: 'No. BLU Match is free for homeowners, businesses, and skilled technicians with zero commission. You agree on scope and pricing directly with your chosen tradesperson on WhatsApp.',
  },
  {
    q: 'Can I get a signed warranty certificate after a BLU Match job is finished?',
    a: 'Yes. Matched professionals can open the BLU Job Completion & Warranty Certificate tool directly from their match with your job details pre-filled, collect dual touch signatures, and send a clean A4 warranty PDF on WhatsApp.',
  },
];

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/match' },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/match`,
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

const matchJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      name: 'BLU Match',
      serviceType: 'Skilled trade job matching',
      url: `${SITE_URL}/match`,
      description: DESCRIPTION,
      areaServed: { '@type': 'Country', name: 'Sri Lanka' },
      provider: { '@id': `${SITE_URL}/#organization`, '@type': 'Organization', name: 'BLU', url: SITE_URL },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'LKR' },
    },
    {
      '@type': 'HowTo',
      name: 'How to match with a skilled tradesperson in Sri Lanka on BLU Match',
      description: DESCRIPTION,
      totalTime: 'PT1M',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Post your job in 30 seconds',
          text: 'Select the trade category, Sri Lankan district, approximate budget, and optional job photo.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Up to 5 BLU professionals match',
          text: 'Nearby tradespeople review your job card and accept if they are available and qualified.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Compare credentials, quote on WhatsApp & issue warranty',
          text: 'Inspect each matched worker’s BLU profile, NVQ credentials, and portfolio, agree directly on WhatsApp, and receive a signed warranty certificate PDF upon completion.',
        },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: MATCH_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'BLU Match', item: `${SITE_URL}/match` },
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
    <div className="bg-blu-warm pb-20 text-blu-ink">
      <JsonLd data={matchJsonLd} />

      {/* Compact Deep Navy Architectural Header (constant height across tabs so iOS Safari never shifts/overlaps) */}
      <section className="border-b border-white/[0.08] bg-blu-charcoal py-8 text-white sm:py-12">
        <div className="blu-container">
          <header className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-blu-sky">
              {tx('Commission-Free Trade Matching · Sri Lanka')}
            </p>
            <h1 className="mt-2 font-display text-[30px] font-extrabold leading-tight tracking-[-0.035em] text-white sm:text-[44px]">
              {tx('Blu Match')}
            </h1>
            <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-blu-darkSecondary sm:text-base">
              {tx('Post a job and up to 5 Blu pros match with it, then quote on WhatsApp. Free for everyone, no commission.')}
            </p>
          </header>
        </div>
      </section>

      <div className="blu-container pt-6 sm:pt-8 space-y-10">
        {/* TOP: 3-Step Guide & How BLU Supports Clients and Tradespeople */}
        <MatchStepsAndSupportSection />

        {/* INTERACTIVE WORKSPACE */}
        <section id="match-workspace" className="scroll-mt-24 border-t border-blu-border pt-8">
          <div className="mb-5 text-center">
            <p className="blu-eyebrow">{tx('Interactive BLU Match Workspace')}</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
              {tx('Post a Job in 30 Seconds or Swipe Open Requests')}
            </h2>
          </div>
          <Suspense fallback={<div className="min-h-[420px]" />}>
            <MatchWorkspace taxonomies={taxonomies} />
          </Suspense>
        </section>

        {/* Server-rendered AEO FAQ Section */}
        <section className="blu-match-faq rounded-panel border border-blu-border bg-white p-6 shadow-sm sm:p-8">
          <p className="blu-eyebrow">{tx('BLU Match Quick Answers')}</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
            {tx('Frequently Asked Questions About BLU Match')}
          </h2>
          <dl className="mt-5 grid gap-5 md:grid-cols-3">
            {MATCH_FAQS.map((item) => (
              <div key={item.q} className="rounded-card border border-blu-border/80 bg-blu-warm/50 p-5">
                <dt className="font-display text-sm font-bold text-blu-ink">{tx(item.q)}</dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-blu-inkSecondary">{tx(item.a)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
