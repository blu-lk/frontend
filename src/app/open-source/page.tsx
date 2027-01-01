import type { Metadata } from 'next';
import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import { ArrowRight, Code2, Wrench } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  OpenSourceClient,
  type PublicRoadmapItem,
} from '@/components/open-source/OpenSourceClient';

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const OPEN_SOURCE_FAQS = [
  {
    q: 'What is BLU Open Source for the BLU Worker community?',
    a: 'BLU Open Source is our ongoing initiative to build practical, free, browser-native calculators, PDF generators, and field utilities usable by every electrician, plumber, AC technician, mason, carpenter, welder, and contractor in Sri Lanka with zero worker fees.',
  },
  {
    q: 'How can a tradesperson request a new open-source tool on BLU?',
    a: 'Use the Open Source Tool Request form on blu.lk/open-source to tell us your trade, the site problem you want solved, and your desired calculation or WhatsApp/PDF output. Every submission goes directly to the BLU admin review queue.',
  },
  {
    q: 'Do I need a paid subscription to use BLU Open Source tools?',
    a: 'No. Every tool in the BLU Open Source and Trade Toolkit collection runs locally in your phone or desktop browser for free without mandatory subscriptions or hidden fees.',
  },
];

export const metadata: Metadata = {
  title: 'BLU Open Source | Free Community Trade Tools & Requests',
  description:
    'BLU builds open-source, browser-native tools usable by the BLU Worker community in Sri Lanka. Explore 19 live trade tools or request a custom open-source tool for your trade.',
  keywords: [
    'open source trade tools Sri Lanka',
    'free tools for blue collar workers',
    'BLU Open Source',
    'BluWorker community tools',
    'request trade calculator Sri Lanka',
    'open source construction calculators',
  ],
  alternates: { canonical: '/open-source' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/open-source`,
    title: 'BLU Open Source | Tools Built for the BLU Worker Community',
    description:
      'Explore free browser-native tools built for Sri Lankan tradespeople and send a request for any open-source tool your trade needs next.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BLU Open Source | Community Tools for Skilled Workers',
    description:
      'Free field calculators, PDF tools, and open-source tool requests built for Sri Lanka’s BluWorker community.',
  },
};

const openSourceJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: 'BLU Open Source | Community Tools for Skilled Workers',
      url: `${SITE_URL}/open-source`,
      description:
        'Open-source, browser-native utilities built for the BLU Worker community in Sri Lanka with direct community tool requests.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '.blu-opensource-faq'],
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Open Source', item: `${SITE_URL}/open-source` },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: OPEN_SOURCE_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export default async function OpenSourcePage() {
  const tx = await getT();
  let roadmap: PublicRoadmapItem[] = [];
  try {
    const res = await apiFetch<{ data?: PublicRoadmapItem[] }>(
      '/api/v1/open-source/tool-requests/public-roadmap',
      { token: null, cache: 'no-store' }
    );
    roadmap = res.data || [];
  } catch {
    roadmap = [];
  }

  return (
    <div className="bg-blu-warm pb-20 text-blu-ink">
      <JsonLd data={openSourceJsonLd} />

      {/* Deep Navy Architectural Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-blu-charcoal py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-blu-sky">
                <Code2 className="h-4 w-4 text-blu-sky" aria-hidden="true" />
                {tx('BLU Open Source · Built for the BLU Worker Community')}
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-5xl">
                {tx('Open Source Tools for Skilled Tradespeople.')}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-blu-darkSecondary sm:text-lg">
                {tx('We are building practical open-source utilities usable for free by the entire BLU Worker community. Use our live field calculators today, or send us a message below with any tool you need built next.')}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="#request-tool"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blu-electricHover"
              >
                {tx('Request a Tool')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/tools"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/10"
              >
                <Wrench className="h-4 w-4 text-blu-sky" aria-hidden="true" />
                {tx('19 Live Trade Tools')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-10 lg:pt-14 space-y-16">
        <OpenSourceClient roadmap={roadmap} />

        {/* Visible AEO FAQ Section matching FAQPage JSON-LD 1:1 */}
        <section className="blu-opensource-faq rounded-panel border border-blu-border bg-white p-6 sm:p-8">
          <p className="blu-eyebrow">{tx('Open Source Answers')}</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
            {tx('Frequently Asked Questions About BLU Open Source')}
          </h2>
          <dl className="mt-5 grid gap-5 md:grid-cols-3">
            {OPEN_SOURCE_FAQS.map((item) => (
              <div key={item.q} className="rounded-card border border-blu-border/80 bg-blu-warm/50 p-5">
                <dt className="font-display text-sm font-bold text-blu-ink">{tx(item.q)}</dt>
                <dd className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">{tx(item.a)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
