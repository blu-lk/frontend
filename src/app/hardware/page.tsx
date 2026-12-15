import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HardwareFinderClient } from '@/components/hardware/HardwareFinderClient';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Hardware Stores & Trade Suppliers Near Me in Sri Lanka | Blu Hardware',
  description:
    'Find electrical switchgear shops, plumbing & PPR depots, HVAC spare parts, solar PV suppliers, power tools, and hardware stores near you across all 25 districts of Sri Lanka.',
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
      'Locate nearby electrical, plumbing, HVAC, solar, and building hardware depots across Sri Lanka and share job-site material lists on WhatsApp.',
  },
};

const hardwareJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: 'Blu Hardware & Trade Supply Finder Sri Lanka',
      url: `${SITE_URL}/hardware`,
      description:
        'Interactive GPS and 25-district hardware store, electrical switchgear, plumbing, HVAC, and solar supply finder across Sri Lanka.',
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
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Where is the main electrical hardware and switchgear wholesale hub in Sri Lanka?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'First Cross Street in Pettah (Colombo 11) is Sri Lanka\'s largest wholesale corridor for industrial switchgear, MCB/RCCB breakers, copper cables, and commercial lighting, while Armour Street (Colombo 12) specializes in heavy hardware, plumbing, and tools.',
          },
        },
        {
          '@type': 'Question',
          name: 'How can hardware stores in Sri Lanka get listed on Blu?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Sri Lankan hardware stores, electrical wholesalers, and solar or HVAC distributors can apply to become verified Blu Hardware Partners through the Blu Contact & Partner onboarding form.',
          },
        },
      ],
    },
  ],
};

export default function HardwareNearMePage() {
  return (
    <div className="bg-blu-warm pb-20 text-blu-ink">
      <JsonLd data={hardwareJsonLd} />

      {/* Clean Charcoal Architectural Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-blu-charcoal py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#60A5FA]">
                Blu Hardware &amp; Trade Supply · Sri Lanka
              </p>
              <h1 className="type-display mt-3 text-white">
                Hardware &amp; Trade Suppliers Near You.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-blu-darkSecondary sm:text-lg">
                Locate electrical switchgear shops, plumbing &amp; PPR depots, HVAC parts, solar
                distributors, and general hardware near your job site across all 25 districts of Sri
                Lanka.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact?topic=hardware-partner"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition hover:bg-blu-electricHover"
              >
                List Your Hardware Store
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10">
        <HardwareFinderClient />
      </div>
    </div>
  );
}
