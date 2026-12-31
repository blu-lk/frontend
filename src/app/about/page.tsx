import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { LocalizedHeroCopy } from '@/components/i18n/LocalizedHeader';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'About BLU',
  description:
    'Learn about Blu Innovations (Private) Limited in Colombo, Sri Lanka: building digital professional identity, proof-of-work portfolios, BLU Cards, and free trade tools for skilled workers.',
  alternates: { canonical: '/about' },
};

const aboutJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AboutPage',
      name: 'About BLU Sri Lanka',
      url: `${SITE_URL}/about`,
      about: { '@id': `${SITE_URL}/#organization` },
      description:
        'Blu Innovations (Private) Limited builds digital professional identity, proof-of-work portfolios, BLU Cards, and trade tools for Sri Lanka skilled professionals.',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/about` },
      ],
    },
  ],
};

const VERIFICATION_STANDARDS = [
  {
    tier: 'Identity Verified',
    title: 'Government ID & Live Presence Check',
    detail:
      'Optional Tier 1 review of Sri Lankan NIC documentation alongside a live selfie stored strictly on private encrypted paths, never exposed publicly.',
  },
  {
    tier: 'Trade Verified',
    title: 'Trade Registration & Field Documentation',
    detail:
      'Optional review of business registration, contractor credentials, or trade body memberships to help hiring teams distinguish established specialists.',
  },
  {
    tier: 'Qualification Verified',
    title: 'NVQ & Institutional Certificates',
    detail:
      'Review of NVQ Levels 1 to 7 (TVEC, VTA, NAITA, CGTTI, DTET, SLGTI) and technical licenses. Clearly separated from self-declared claims.',
  },
];

export default async function AboutPage() {
  const tx = await getT();
  return (
    <div className="bg-white text-blu-ink">
      <JsonLd data={aboutJsonLd} />
      <section className="border-b border-blu-border bg-blu-warm py-16 lg:py-24">
        <div className="blu-container">
          <div className="grid items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <LocalizedHeroCopy variant="about" theme="light" />
            </div>
            <div className="lg:col-span-5">
              <p className="text-base leading-relaxed text-blu-inkSecondary sm:text-lg">
                {tx('Operated by Blu Innovations (Private) Limited in Colombo, Blu builds portable professional profiles, visual proof-of-work portfolios, digital Blu Cards, and practical trade utilities for skilled technicians and vocational graduates.')}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/sign-up" className="blu-btn-primary">
                  {tx('Create Free Profile')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/employers" className="blu-btn-outline">
                  {tx('For Employers')}
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-blu-border bg-blu-charcoal lg:col-span-8">
              <img
                src="/images/workforce/solar-colombo.jpg"
                alt={tx('Sri Lankan solar PV technician inspecting a commercial rooftop array in Colombo')}
                width={1280}
                height={720}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between rounded-2xl bg-blu-charcoal p-8 text-white lg:col-span-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blu-sky">
                  {tx('Company Profile')}
                </p>
                <h2 className="mt-3 font-display text-2xl font-bold leading-snug">
                  {tx('Blu Innovations (Private) Limited')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-blu-darkMuted">
                  {tx('Building credible digital career infrastructure for electricians, HVAC engineers, solar technicians, plumbers, mechanics, welders, contractors, and NVQ graduates.')}
                </p>
              </div>
              <div className="mt-8 space-y-2.5 border-t border-white/10 pt-6 text-xs text-blu-darkSecondary">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-blu-electric" />{' '}{tx('Colombo, Sri Lanka')}
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-blu-electric" />{' '}{tx('support@blu.lk')}
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-blu-electric" /> +94 777 934 540
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="blu-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="blu-eyebrow blu-peak-rule">
              {tx('Our Purpose')}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-blu-ink">
              {tx('Why does Sri Lanka\'s skilled workforce need BLU?')}
            </h2>
          </div>
          <div className="space-y-5 text-[16px] leading-[1.8] text-blu-inkSecondary lg:col-span-8">
            <div className="blu-aeo-answer text-[15.5px] font-medium leading-relaxed text-blu-ink">
              {tx('Operated by Blu Innovations (Private) Limited in Colombo, BLU gives Sri Lankan electricians, HVAC technicians, solar installers, plumbers, mechanics, carpenters, and NVQ graduates a permanent, free digital identity, photo-led portfolio, shareable BLU Card, and 16 free browser-native field calculators without platform commissions or middlemen.')}
            </div>
            <p>
              {tx("Corporate professionals have long had dedicated platforms to document their careers, credentials, and work. Yet the skilled technicians who power Sri Lanka's homes, factories, hotels, solar grids, and vehicles have relied on informal phone referrals and scattered chat photos.")}
            </p>
            <p>
              {tx('BLU gives every skilled professional permanent ownership of their reputation: a clean public profile URL, photo-led project portfolios, an instant WhatsApp BLU Card, a trilingual-ready PDF CV, and free browser tools they can use on real jobs every week.')}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-blu-charcoal py-16 text-white lg:py-24">
        <div className="blu-container">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blu-sky">
              {tx('Verification Transparency')}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              {tx('Clear separation between verified and self-declared information.')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-blu-darkMuted">
              {tx('Blu verification confirms document review by our compliance team. It never implies a warranty of physical workmanship or service outcomes.')}
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {VERIFICATION_STANDARDS.map((item) => (
              <div
                key={item.tier}
                className="rounded-2xl border border-white/10 bg-blu-charcoal2 p-6"
              >
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-blu-sky">
                  <ShieldCheck className="h-4 w-4 text-blu-electric" />
                  {tx(item.tier)}
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-white">{tx(item.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-blu-darkMuted">{tx(item.detail)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
