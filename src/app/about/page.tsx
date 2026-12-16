import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { LocalizedHeroCopy } from '@/components/i18n/LocalizedHeader';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'About Blu',
  description:
    'Learn about Blu Innovations (Private) Limited in Sri Lanka: building digital professional identity, proof-of-work portfolios, Blu Cards, and trade tools for skilled workers.',
  alternates: { canonical: '/about' },
};

const aboutJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AboutPage',
      name: 'About Blu Sri Lanka',
      url: `${SITE_URL}/about`,
      description:
        'Blu Innovations (Private) Limited builds digital professional identity, proof-of-work portfolios, Blu Cards, and trade tools for Sri Lanka skilled professionals.',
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

export default function AboutPage() {
  return (
    <div className="bg-white text-[#111318]">
      <JsonLd data={aboutJsonLd} />
      <section className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-16 lg:py-24">
        <div className="blu-container">
          <div className="grid items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <LocalizedHeroCopy variant="about" theme="light" />
            </div>
            <div className="lg:col-span-5">
              <p className="text-base leading-relaxed text-[#525866] sm:text-lg">
                Operated by Blu Innovations (Private) Limited in Colombo, Blu builds portable
                professional profiles, visual proof-of-work portfolios, digital Blu Cards, and
                practical trade utilities for skilled technicians and vocational graduates.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/sign-up" className="blu-btn-primary">
                  Create Free Profile
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/employers" className="blu-btn-outline">
                  For Employers
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#111318] lg:col-span-8">
              <img
                src="/images/placeholders/editorial-workforce.svg"
                alt="Blu Sri Lanka professional identity and skilled workforce platform preview"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between rounded-2xl bg-[#111318] p-8 text-white lg:col-span-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#93B5FF]">
                  Company Profile
                </p>
                <h2 className="mt-3 font-display text-2xl font-bold leading-snug">
                  Blu Innovations (Private) Limited
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                  Building credible digital career infrastructure for electricians, HVAC engineers,
                  solar technicians, plumbers, mechanics, welders, contractors, and NVQ graduates.
                </p>
              </div>
              <div className="mt-8 space-y-2.5 border-t border-white/10 pt-6 text-xs text-[#D1D5DB]">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#0055FF]" /> Colombo, Sri Lanka
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#0055FF]" /> support@blu.lk
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#0055FF]" /> +94 777 934 540
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="blu-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0055FF]">
              Our Purpose
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#111318]">
              Why skilled trades need their own professional network.
            </h2>
          </div>
          <div className="space-y-5 text-[16px] leading-[1.8] text-[#3A3F4B] lg:col-span-8">
            <p>
              Corporate professionals have long had dedicated platforms to document their careers,
              credentials, and work. Yet the skilled technicians who power Sri Lanka&apos;s homes,
              factories, hotels, solar grids, and vehicles have relied on informal phone referrals
              and scattered chat photos.
            </p>
            <p>
              Blu gives every skilled professional permanent ownership of their reputation: a clean
              public profile URL, photo-led project portfolios, an instant WhatsApp Blu Card, a
              trilingual-ready PDF CV, and free browser tools they can use on real jobs every week.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#111318] py-16 text-white lg:py-24">
        <div className="blu-container">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#93B5FF]">
              Verification Transparency
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Clear separation between verified and self-declared information.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
              Blu verification confirms document review by our compliance team. It never implies a
              warranty of physical workmanship or service outcomes.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {VERIFICATION_STANDARDS.map((item) => (
              <div
                key={item.tier}
                className="rounded-2xl border border-white/10 bg-[#1B1F28] p-6"
              >
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#93B5FF]">
                  <ShieldCheck className="h-4 w-4 text-[#0055FF]" />
                  {item.tier}
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
