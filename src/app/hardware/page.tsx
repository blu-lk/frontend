import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ArrowRight } from 'lucide-react';
import { HardwareFinderClient } from '@/components/hardware/HardwareFinderClient';
import { LocalizedHeroCopy } from '@/components/i18n/LocalizedHeader';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Hardware Stores & Trade Suppliers Near Me in Sri Lanka',
  description:
    'Search live electrical switchgear shops, plumbing & PPR depots, HVAC parts, solar PV suppliers, and hardware stores near you across all 25 districts of Sri Lanka.',
  keywords: [
    'hardware stores near me Sri Lanka',
    'electrical hardware Colombo Pettah',
    'plumbing PPR fittings Sri Lanka',
    'HVAC spare parts Sri Lanka',
    'solar PV suppliers Sri Lanka',
    'Blu Hardware Sri Lanka',
  ],
  alternates: { canonical: '/hardware' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/hardware`,
    title: 'Hardware Stores & Trade Suppliers Near Me | Blu Sri Lanka',
    description:
      'Locate electrical, plumbing, HVAC, solar, and building hardware stores across all 25 districts of Sri Lanka and contact stores directly by phone or WhatsApp.',
  },
};

const HARDWARE_FAQS = [
  {
    q: 'Where is the main electrical hardware and switchgear wholesale hub in Sri Lanka?',
    a: 'First Cross Street in Pettah (Colombo 11) is Sri Lanka\'s largest wholesale corridor for industrial switchgear, MCB and RCCB breakers, BS 7671 copper cables, distribution boards, and commercial lighting, while Armour Street (Colombo 12) specializes in heavy hardware, plumbing pumps, and power tools.',
  },
  {
    q: 'How do I filter hardware stores by district and town on Blu?',
    a: 'Select any of Sri Lanka\'s 25 districts, pick a specific town or sub-area (such as Pettah, Maharagama, Nugegoda, Kadawatha, or Peradeniya), and filter by Electrical, Plumbing, HVAC, Solar PV, Power Tools, Paint, Carpentry, or Welding. All listings come directly from Blu\'s approved supplier directory.',
  },
  {
    q: 'Can I contact a hardware store directly on WhatsApp from Blu?',
    a: 'Yes. Every approved hardware store with a listed WhatsApp number includes a direct WhatsApp button so you can message the store counter immediately to check item stock and pricing, or call them straight from the directory.',
  },
  {
    q: 'How can hardware stores in Sri Lanka get listed on Blu?',
    a: 'Sri Lankan hardware stores, electrical wholesalers, and solar or HVAC distributors can submit their store details through the Blu Hardware Partner form to connect directly with verified technicians and contractors in their district.',
  },
];

const hardwareJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: 'Blu Hardware & Trade Supply Finder Sri Lanka',
      url: `${SITE_URL}/hardware`,
      description:
        '25-district hardware store, electrical switchgear, plumbing, HVAC, and solar supply directory across Sri Lanka.',
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '.blu-aeo-faq'],
      },
    },
    {
      '@type': 'WebApplication',
      name: 'Blu Hardware Near Me Finder',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      url: `${SITE_URL}/hardware`,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'LKR' },
      areaServed: { '@type': 'Country', name: 'Sri Lanka' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Hardware Near Me', item: `${SITE_URL}/hardware` },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: HARDWARE_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export default async function HardwareNearMePage() {
  const tx = await getT();
  return (
    <div className="bg-blu-warm pb-20 text-blu-ink">
      <JsonLd data={hardwareJsonLd} />

      {/* Clean Charcoal Architectural Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-blu-charcoal py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <LocalizedHeroCopy variant="hardware" />
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="#list-hardware-store"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition hover:bg-blu-electricHover"
              >
                {tx('List Your Hardware Store')}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10 space-y-12">
        <HardwareFinderClient />

        {/* AEO Direct-Answer FAQ Section */}
        <section className="blu-aeo-faq rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
          <p className="blu-eyebrow">{tx('Quick Sourcing Answers')}</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
            {tx('Frequently Asked Questions About Hardware Supplies in Sri Lanka')}
          </h2>
          <dl className="mt-6 grid gap-6 md:grid-cols-2">
            {HARDWARE_FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-card border border-blu-border/80 bg-blu-warm/50 p-5"
              >
                <dt className="font-display text-base font-bold text-blu-ink">{tx(item.q)}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-blu-inkSecondary">{tx(item.a)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
