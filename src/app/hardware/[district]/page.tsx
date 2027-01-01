import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { HardwareFinderClient } from '@/components/hardware/HardwareFinderClient';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  findDistrictBySlugOrName,
  SRI_LANKA_DISTRICTS_GEO,
} from '@/lib/hardware-data';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export function generateStaticParams() {
  return SRI_LANKA_DISTRICTS_GEO.map((d) => ({ district: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ district: string }>;
}): Promise<Metadata> {
  const { district } = await params;
  const meta = findDistrictBySlugOrName(district);
  if (!meta) return { title: 'Hardware Stores Near Me' };

  const title = `Hardware Stores in ${meta.name} | Electrical, Plumbing & Solar Suppliers`;
  const description = `Browse approved hardware stores, electrical switchgear shops, plumbing & PPR depots, HVAC spare parts, and solar PV suppliers across ${meta.name} District (${meta.hubHint}), Sri Lanka.`;

  return {
    title,
    description,
    keywords: [
      `hardware stores near me ${meta.name}`,
      `${meta.name} hardware shops Sri Lanka`,
      `electrical hardware ${meta.name}`,
      `plumbing PVC PPR pipes ${meta.name}`,
      `solar PV suppliers ${meta.name}`,
      `HVAC spare parts ${meta.name}`,
      `Blu Hardware ${meta.name}`,
    ],
    alternates: { canonical: `/hardware/${meta.slug}` },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/hardware/${meta.slug}`,
      title: `${title} | BLU Sri Lanka`,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | BLU Sri Lanka`,
      description,
    },
  };
}

export default async function DistrictHardwarePage({
  params,
}: {
  params: Promise<{ district: string }>;
}) {
  const tx = await getT();
  const { district } = await params;
  const meta = findDistrictBySlugOrName(district);
  if (!meta) notFound();

  const districtFaqs = [
    {
      q: `Where are the main hardware and trade supply areas in ${meta.name} District?`,
      a: `Key hardware and trade supply corridors in ${meta.name} District (${meta.province} Province) include ${meta.hubHint}. Filter BLU's approved supplier directory by town and trade category to call or WhatsApp local electrical, plumbing, HVAC, solar, and building supply counters directly.`,
    },
    {
      q: `Can I find skilled technicians in ${meta.name} alongside hardware stores?`,
      a: `Yes. BLU lists consenting electricians, HVAC technicians, solar PV installers, plumbers, and NVQ graduates working across ${meta.name} District alongside domestic trade job opportunities.`,
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `Hardware Stores & Trade Suppliers in ${meta.name}, Sri Lanka`,
        url: `${SITE_URL}/hardware/${meta.slug}`,
        description: `Approved hardware store, electrical switchgear, plumbing, HVAC, and solar supply directory for ${meta.name} District (${meta.province} Province), Sri Lanka.`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '.blu-district-hw-faq'],
        },
        about: {
          '@type': 'Place',
          name: `${meta.name} District, Sri Lanka`,
          geo: {
            '@type': 'GeoCoordinates',
            latitude: meta.lat,
            longitude: meta.lng,
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Hardware Near Me', item: `${SITE_URL}/hardware` },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${meta.name} Hardware`,
            item: `${SITE_URL}/hardware/${meta.slug}`,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: districtFaqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };

  return (
    <div className="bg-blu-warm pb-20 text-blu-ink">
      <JsonLd data={jsonLd} />

      <section className="relative overflow-hidden border-b border-white/10 bg-blu-charcoal py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <Link
            href="/hardware"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-sky hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {tx('All 25 Sri Lankan Districts')}
          </Link>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-blu-sky">
                {tx('{0} Province · Live Hardware Directory', [meta.province])}
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
                {tx('Hardware Stores & Trade Suppliers in {0}', [meta.name])}
              </h1>
              <p className="mt-3.5 text-base leading-relaxed text-blu-darkSecondary sm:text-lg">
                {tx('Search live electrical switchgear shops, plumbing & PPR depots, HVAC parts, solar PV suppliers, and general hardware stores across {0} ({1}).', [meta.name, meta.hubHint])}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/professionals/electrical-industrial-wiring/${meta.slug}`}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
              >
                {tx('{0} Technicians', [meta.name])}
              </Link>
              <Link
                href={`/jobs/location/${meta.slug}`}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-blu-electric px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blu-electricHover"
              >
                {tx('{0} Trade Jobs', [meta.name])}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10 space-y-12">
        <HardwareFinderClient initialDistrict={meta.name} />

        <section className="blu-district-hw-faq rounded-panel border border-blu-border bg-white p-6 sm:p-8">
          <p className="blu-eyebrow">{tx('{0} Sourcing Answers', [tx(meta.name)])}</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
            {tx('Hardware & Trade Supply Questions in {0}', [tx(meta.name)])}
          </h2>
          <dl className="mt-5 grid gap-5 md:grid-cols-2">
            {districtFaqs.map((item) => (
              <div key={item.q} className="rounded-card border border-blu-border/80 bg-blu-warm/50 p-5">
                <dt className="font-display text-sm font-bold text-blu-ink">{item.q}</dt>
                <dd className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
