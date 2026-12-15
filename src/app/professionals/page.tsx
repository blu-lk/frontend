import type { Metadata } from 'next';
import { apiFetch } from '@/lib/api';
import { ProfessionalsExplorer } from '@/components/pro/ProfessionalsExplorer';
import { JsonLd } from '@/components/seo/JsonLd';
import type { ProfessionalSummary, TaxonomiesBootstrap } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const professionalsJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Discover Skilled Professionals in Sri Lanka',
      url: `${SITE_URL}/professionals`,
      description:
        'Search verified electricians, HVAC technicians, solar specialists, plumbers, mechanics, welders, and NVQ vocational graduates across all 25 districts of Sri Lanka.',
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
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How does Blu verify skilled technicians in Sri Lanka?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Blu separates Identity Verification (NIC and selfie review), Qualification Verification (NVQ Levels 1-7, NAITA, TVEC, CGTTI, or VTA certificates), and Verified Employer Affiliations clearly from self-declared profile items.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I filter Sri Lankan technicians who are Open to Work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Use the Open to Work toggle on the Blu Professional Directory to filter consenting professionals across all 25 districts by trade, NVQ level, experience, and sort by Most Experienced or Most Complete.',
          },
        },
      ],
    },
  ],
};

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Discover Skilled Professionals in Sri Lanka',
  description:
    'Search verified electricians, HVAC technicians, solar specialists, plumbers, mechanics, welders, and NVQ vocational graduates across all 25 districts of Sri Lanka.',
  alternates: { canonical: '/professionals' },
};

export default async function ProfessionalsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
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
      apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', { token: null, cache: 'no-store' }),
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
    <div className="bg-[#F7F6F2] pb-20">
      <JsonLd data={professionalsJsonLd} />
      {/* Charcoal Architectural Header */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#181C23] py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#60A5FA]">
            Sri Lanka Skilled Workforce Directory
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.035em] text-white sm:text-5xl lg:text-[54px]">
            Discover Skilled Professionals
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
            Filter published professionals by trade, skill, Sri Lankan district, NVQ qualification,
            experience, and availability. Private contact details are protected by each
            professional&apos;s privacy settings.
          </p>
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10">
        <ProfessionalsExplorer
          initialProfessionals={initialPros}
          initialMeta={initialMeta}
          taxonomies={taxonomies}
          initialFilters={{ q, category, district, skill, nvq_level: nvq, verified }}
        />
      </div>
    </div>
  );
}
