import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export const metadata: Metadata = {
  title: 'About Blu',
  description:
    'Learn about Blu Innovations (Private) Limited in Sri Lanka: our verification charter, service standards, regional coverage, mobile apps, and 17 free browser Digital Tools.',
};

export const dynamic = 'force-dynamic';

const VERIFICATION_TIERS = [
  {
    tier: 'Tier 01',
    title: 'Identity & Live Presence Check',
    detail:
      'Every technician submits valid Sri Lankan National Identity Card (NIC) documentation alongside a live selfie check reviewed by our Colombo compliance team before appearing in verified listings.',
  },
  {
    tier: 'Tier 02',
    title: 'Trade Experience & Service Scope',
    detail:
      'Specialists document their trade categories, service zones, standardized LKR pricing, and real work history so households know exact scope before confirming an appointment.',
  },
  {
    tier: 'Tier 03',
    title: 'Technical & NVQ Qualifications',
    detail:
      'Certified electricians, HVAC engineers, plumbers, and licensed teams can submit NVQ or institutional trade certificates to earn elevated Trust Score credentials.',
  },
];

const ECOSYSTEM_PILLARS = [
  {
    num: '01',
    name: 'Blu Marketplace',
    desc: 'Structured discovery and booking across home repairs, electrical, plumbing, air conditioning, deep cleaning, painting, carpentry, and property care.',
    href: '/services',
    cta: 'Browse catalogue',
  },
  {
    num: '02',
    name: 'Blu Customer & Worker Apps',
    desc: 'Two dedicated native mobile applications for Apple iOS and Google Android keeping appointments, schedules, and verification organized.',
    href: '/#mobile-apps',
    cta: 'Explore mobile apps',
  },
  {
    num: '03',
    name: '17 Free Digital Tools',
    desc: 'Browser-native PDF Signer, Signed Warranty Certificates, CEB Electricity Calculator, Business Cards, Pro Portfolios, LKR Invoices, 16 Home Estimators, Formula Sheets, PDF Studio, and QR Studio.',
    href: '/tools',
    cta: 'Open Digital Tools',
  },
  {
    num: '04',
    name: 'Blu Journal',
    desc: 'An editorial publication focused on Sri Lankan architecture, preventive home maintenance, transparent LKR cost benchmarks, and modern trade operations.',
    href: '/blog',
    cta: 'Read the Journal',
  },
];

const SERVICE_ZONES = [
  { area: 'Colombo Core', zones: 'Colombo 01 to 15, Borella, Cinnamon Gardens, Wellawatte, Narahenpita' },
  { area: 'Colombo Suburbs', zones: 'Dehiwala, Mount Lavinia, Nawala, Rajagiriya, Battaramulla, Thalawathugoda, Nugegoda, Maharagama' },
  { area: 'Gampaha & Coastal North', zones: 'Negombo, Wattala, Kandana, Ja-Ela, Kadawatha, Kiribathgoda, Kelaniya' },
  { area: 'Kalutara & South', zones: 'Moratuwa, Panadura, Kalutara, Galle, Unawatuna, Hikkaduwa' },
  { area: 'Central Highlands', zones: 'Kandy, Peradeniya, Katugastota, Kundasale' },
];

export default async function AboutPage() {
  let cmsContent = '';
  try {
    const res = await apiFetch<{ content?: string }>('/api/web/pages/about-us', {
      token: null,
      revalidate: 120,
    });
    cmsContent = res.content || '';
  } catch {
    cmsContent = '';
  }

  return (
    <div className="bg-white text-[#111318]">
      {/* 01. Architectural Editorial Hero */}
      <section className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-16 lg:py-24">
        <div className="blu-container">
          <div className="grid items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0055FF]">
                About Blu
              </p>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.04] tracking-[-0.04em] text-[#111318] sm:text-6xl">
                Raising the standard of everyday care for Sri Lankan homes.
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-base leading-relaxed text-[#525866] sm:text-lg">
                Operated by Blu Innovations (Private) Limited in Colombo, Blu replaces informal
                referrals, unverified technicians, and unpredictable quotes with one disciplined
                platform built for both households and skilled professionals.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/services" className="blu-btn-primary">
                  Find a Service <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/partner" className="blu-btn-outline">
                  Become a Professional
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-[#111318] lg:col-span-8">
              <img
                src="/images/studio/hero-residence.jpg"
                alt="Contemporary Sri Lankan residence cared for by Blu"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between rounded-2xl bg-[#111318] p-8 text-white lg:col-span-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#93B5FF]">
                  Company Profile
                </p>
                <h2 className="mt-3 font-display text-2xl font-semibold leading-snug">
                  Blu Innovations (Private) Limited
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                  A Sri Lankan consumer technology company dedicated to professionalizing residential
                  maintenance, skilled trades, and small-business utilities.
                </p>
              </div>
              <div className="mt-8 space-y-2.5 border-t border-[#252830] pt-6 text-xs text-[#D1D5DB]">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#0055FF]" /> Thalawathugoda, Colombo, Sri Lanka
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

      {/* 02. Mission & Origin Narrative */}
      <section className="py-20 lg:py-28">
        <div className="blu-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="blu-eyebrow">01 / Our Purpose</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#111318]">
              Why we built Blu.
            </h2>
          </div>
          <div className="space-y-6 text-[16px] leading-[1.8] text-[#3A3F4B] lg:col-span-8">
            <p>
              Maintaining a home in Sri Lanka has historically depended on word-of-mouth phone
              numbers, uncertain arrival times, and vague verbal estimates. At the same time,
              talented Sri Lankan electricians, AC technicians, plumbers, cleaners, and carpenters
              often lacked the digital tools needed to present their work professionally, quote
              accurately, and grow steady local income.
            </p>
            <p>
              Blu was created to solve both sides of that equation with the same level of design and
              engineering rigor expected from world-class consumer technology products. For
              homeowners, Blu provides transparent Sri Lankan Rupee pricing, verified identities,
              and documented service records. For professionals, Blu offers zero listing fees,
              structured booking dispatch, and 17 free browser Digital Tools that work on any phone
              or laptop.
            </p>
            {cmsContent && (
              <div
                className="border-t border-[#E5E7EB] pt-6 space-y-4 text-[15.5px] leading-relaxed text-[#3A3F4B]"
                dangerouslySetInnerHTML={{ __html: cmsContent }}
              />
            )}
          </div>
        </div>
      </section>

      {/* 03. Three-Tier Verification Charter (Deep Graphite Band) */}
      <section className="bg-[#111318] py-20 text-white lg:py-28">
        <div className="blu-container">
          <div className="grid gap-8 border-b border-[#252830] pb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#93B5FF]">
                02 / Verification Charter
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.035em] text-white sm:text-5xl">
                Trust built through process, not promises.
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#9CA3AF] lg:col-span-5">
              Every verified badge on Blu corresponds to auditable documents reviewed by our
              operations team before a technician appears in verified customer search.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {VERIFICATION_TIERS.map((item) => (
              <div
                key={item.tier}
                className="rounded-2xl border border-[#252830] bg-[#171A21] p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#93B5FF]">
                    {item.tier}
                  </span>
                  <ShieldCheck className="h-5 w-5 text-[#0055FF]" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04. Platform Ecosystem */}
      <section className="border-b border-[#E5E7EB] bg-white py-20 lg:py-28">
        <div className="blu-container">
          <p className="blu-eyebrow">03 / Ecosystem</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-[-0.035em] text-[#111318] sm:text-4xl">
            One platform supporting homes and independent service businesses.
          </h2>

          <div className="mt-12 divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
            {ECOSYSTEM_PILLARS.map((item) => (
              <div
                key={item.num}
                className="grid items-center gap-6 py-8 lg:grid-cols-12"
              >
                <div className="font-mono text-xs font-semibold text-[#0055FF] lg:col-span-1">
                  {item.num}
                </div>
                <div className="lg:col-span-3">
                  <h3 className="font-display text-xl font-semibold text-[#111318]">{item.name}</h3>
                </div>
                <p className="text-sm leading-relaxed text-[#525866] lg:col-span-6">{item.desc}</p>
                <div className="lg:col-span-2 lg:text-right">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111318] transition hover:text-[#0055FF]"
                  >
                    {item.cta} <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05. Islandwide Coverage Directory */}
      <section className="bg-[#F7F6F2] py-20 lg:py-24">
        <div className="blu-container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="blu-eyebrow">04 / Service Coverage</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#111318]">
              Serving homes across Sri Lanka.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525866]">
              Focused coverage across the Western, Central, and Southern provinces with verified
              service crews onboarding in new towns every month.
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              <Link href="/contact" className="blu-btn-primary">
                Contact Our Team
              </Link>
              <Link href="/partner" className="blu-btn-outline">
                Apply as a Partner
              </Link>
            </div>
          </div>

          <div className="divide-y divide-[#E5E7EB] rounded-2xl border border-[#E5E7EB] bg-white px-7 py-2 lg:col-span-8">
            {SERVICE_ZONES.map((z) => (
              <div key={z.area} className="grid gap-2 py-5 sm:grid-cols-12">
                <div className="font-display text-sm font-semibold text-[#111318] sm:col-span-4">
                  {z.area}
                </div>
                <div className="text-sm text-[#525866] sm:col-span-8">{z.zones}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
