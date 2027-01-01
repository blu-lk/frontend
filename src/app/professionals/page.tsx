import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { apiFetch } from '@/lib/api';
import { ProfessionalsExplorer } from '@/components/pro/ProfessionalsExplorer';
import { LocalizedHeroCopy } from '@/components/i18n/LocalizedHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { SriLankaDirectoryIndex } from '@/components/seo/SriLankaDirectoryIndex';
import { ProfessionalsSupportAndDemoSection } from '@/components/showcase/SectionDemoPreviews';
import type { ProfessionalSummary, TaxonomiesBootstrap } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const PROFESSIONALS_FAQS = [
  {
    q: 'How does BLU verify skilled technicians in Sri Lanka?',
    a: 'BLU clearly separates Identity Verified (private Sri Lankan NIC and live selfie review), Qualification Verified (NVQ Levels 1-7, NAITA, TVEC, CGTTI, or VTA certificate review), and Verified Employer Affiliations from self-declared profile items.',
  },
  {
    q: 'Can I filter Sri Lankan technicians who are Open to Work?',
    a: 'Yes. Use the Open to Work toggle on the BLU Professional Directory to filter consenting professionals across all 25 districts by trade, NVQ level, and experience, then sort by Most Experienced or Most Complete before contacting them directly.',
  },
  {
    q: 'Does BLU charge workers or customers a commission?',
    a: 'No. Creating a BLU Profile, publishing completed work portfolios, sharing a digital BLU Card, and discovering or contacting skilled technicians directly on BLU are completely free with zero booking commission.',
  },
];

const professionalsJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Discover Skilled Professionals in Sri Lanka',
      url: `${SITE_URL}/professionals`,
      description:
        'Search electricians, HVAC technicians, solar specialists, plumbers, mechanics, welders, and NVQ vocational graduates across all 25 districts of Sri Lanka.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '.blu-pros-faq'],
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Professionals', item: `${SITE_URL}/professionals` },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: PROFESSIONALS_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Discover Skilled Professionals in Sri Lanka',
  description:
    'Search electricians, HVAC technicians, solar specialists, plumbers, mechanics, welders, and NVQ vocational graduates across all 25 districts of Sri Lanka.',
  alternates: { canonical: '/professionals' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/professionals`,
    title: 'Discover Skilled Professionals in Sri Lanka | BLU',
    description:
      'Search electricians, HVAC technicians, solar specialists, plumbers, mechanics, welders, and NVQ vocational graduates across all 25 districts of Sri Lanka.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Discover Skilled Professionals in Sri Lanka | BLU',
    description:
      'Search electricians, HVAC technicians, solar specialists, plumbers, mechanics, welders, and NVQ graduates across all 25 districts of Sri Lanka.',
  },
};

export default async function ProfessionalsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const tx = await getT();
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  const category = typeof sp.category === 'string' ? sp.category : '';
  const district = typeof sp.district === 'string' ? sp.district : '';
  const skill = typeof sp.skill === 'string' ? sp.skill : '';
  const nvq = typeof sp.nvq_level === 'string' ? sp.nvq_level : '';
  const verified = typeof sp.verified === 'string' ? sp.verified : '';

  const qs = new URLSearchParams();
  if (q) qs.set('q', q);
  if (category) qs.set('category', category);
  if (district) qs.set('district', district);
  if (skill) qs.set('skill', skill);
  if (nvq) qs.set('nvq_level', nvq);
  if (verified) qs.set('verified', verified);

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
      }>(`/api/v1/professionals?${qs.toString()}`, { token: null, cache: 'no-store' }),
    ]);
    taxonomies = taxRes;
    initialPros = proRes.data || [];
    if (proRes.meta) initialMeta = proRes.meta;
  } catch {
    // fallback to empty initial state cleanly
  }

  return (
    <div className="bg-blu-warm pb-20">
      <JsonLd data={professionalsJsonLd} />
      {/* Charcoal Architectural Header */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-blu-charcoal py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <LocalizedHeroCopy variant="pros" />
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10 space-y-12">
        <ProfessionalsSupportAndDemoSection hasLivePros={initialPros.length > 0} />

        <section id="live-professionals" className="scroll-mt-24 border-t border-blu-border pt-10">
          <div className="mb-6">
            <p className="blu-eyebrow">{tx('Live Skilled Talent Directory')}</p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
              {tx('Published Skilled Workers & Technicians in Sri Lanka')}
            </h2>
          </div>

          <ProfessionalsExplorer
            initialProfessionals={initialPros}
            initialMeta={initialMeta}
            taxonomies={taxonomies}
            initialFilters={{ q, category, district, skill, nvq_level: nvq, verified }}
          />
        </section>

        <section className="blu-pros-faq rounded-panel border border-blu-border bg-white p-6 sm:p-8">
          <p className="blu-eyebrow">{tx('Directory Answers')}</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
            {tx('Finding Skilled Workers & Technicians on BLU')}
          </h2>
          <dl className="mt-5 grid gap-5 md:grid-cols-3">
            {PROFESSIONALS_FAQS.map((item) => (
              <div key={item.q} className="rounded-card border border-blu-border/80 bg-blu-warm/50 p-5">
                <dt className="font-display text-sm font-bold text-blu-ink">{tx(item.q)}</dt>
                <dd className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">{tx(item.a)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <SriLankaDirectoryIndex mode="professionals" />
      </div>
    </div>
  );
}
