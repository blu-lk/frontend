import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { readCurrentSession } from '@/lib/bff-session';
import { JobsExplorer } from '@/components/careers/JobsExplorer';
import { LocalizedHeroCopy } from '@/components/i18n/LocalizedHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { SriLankaDirectoryIndex } from '@/components/seo/SriLankaDirectoryIndex';
import { OpportunitiesDemoPreviewSection } from '@/components/showcase/SectionDemoPreviews';
import type { JobOpportunityItem, TaxonomiesBootstrap } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const JOBS_FAQS = [
  {
    q: 'How do technicians apply for jobs on BLU Careers?',
    a: 'Technicians apply in one tap using their existing BLU Professional Profile. BLU captures an immutable application snapshot of their chosen experience, NVQ qualifications, and portfolio projects while keeping private NIC scans strictly protected.',
  },
  {
    q: 'What types of skilled trade jobs are listed on BLU?',
    a: 'BLU lists domestic Sri Lankan full-time employment, fixed-term contracts, technical apprenticeships, and vocational internships across Electrical, HVAC, Solar PV, Plumbing, Automotive, Welding, Carpentry, Masonry, and Facility Maintenance.',
  },
  {
    q: 'Does BLU list overseas or foreign agency jobs?',
    a: 'No. BLU focuses strictly on domestic Sri Lankan employment and verified local employers. Overseas job listings remain disabled to protect workers from unlicensed recruitment agencies.',
  },
];

const jobsDirectoryJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Skilled Trade Careers & Employment Opportunities in Sri Lanka',
      url: `${SITE_URL}/jobs`,
      description:
        'Full-time employment, fixed-term contracts, technical apprenticeships, and vocational placements for electricians, HVAC technicians, solar installers, plumbers, and NVQ graduates across Sri Lanka.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '.blu-jobs-faq'],
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Careers', item: `${SITE_URL}/jobs` },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: JOBS_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skilled Trade Opportunities & Careers in Sri Lanka',
  description:
    'Discover full-time, contract, and apprenticeship roles for electricians, HVAC technicians, solar installers, plumbers, mechanics, and NVQ graduates across Sri Lanka.',
  alternates: { canonical: '/jobs' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/jobs`,
    title: 'Skilled Trade Opportunities & Careers in Sri Lanka | BLU',
    description:
      'Discover full-time, contract, and apprenticeship roles for electricians, HVAC technicians, solar installers, plumbers, mechanics, and NVQ graduates across Sri Lanka.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Skilled Trade Careers in Sri Lanka | BLU',
    description:
      'Domestic full-time, contract, and apprenticeship vacancies for skilled technicians and NVQ graduates across Sri Lanka.',
  },
};

export default async function JobsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    trade?: string;
    district?: string;
    employment_type?: string;
    min_nvq?: string;
    verified_company_only?: string;
  }>;
}) {
  const tx = await getT();
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (sp.q) qs.set('q', sp.q);
  if (sp.trade) qs.set('trade', sp.trade);
  if (sp.district) qs.set('district', sp.district);
  if (sp.employment_type) qs.set('employment_type', sp.employment_type);
  if (sp.min_nvq) qs.set('min_nvq', sp.min_nvq);
  if (sp.verified_company_only === '1') qs.set('verified_company_only', '1');

  let jobs: JobOpportunityItem[] = [];
  let total = 0;
  let taxonomies: TaxonomiesBootstrap = {
    locale: 'en',
    categories: [],
    skills: [],
    districts: ['Colombo', 'Gampaha', 'Kandy', 'Galle'],
    nvq_levels: [],
  };

  try {
    const session = await readCurrentSession();
    const [jobsRes, taxRes] = await Promise.all([
      apiFetch<{ data?: JobOpportunityItem[]; meta?: { total: number } }>(
        `/api/v1/jobs${qs.toString() ? `?${qs.toString()}` : ''}`,
        { token: session?.token ?? null, cache: 'no-store' }
      ),
      apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', {
        token: null,
        cache: 'no-store',
      }),
    ]);
    jobs = jobsRes.data || [];
    total = jobsRes.meta?.total ?? jobs.length;
    taxonomies = taxRes;
  } catch {
    jobs = [];
  }

  return (
    <div className="bg-blu-warm pb-20">
      <JsonLd data={jobsDirectoryJsonLd} />
      {/* Charcoal Architectural Header */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-blu-charcoal py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <LocalizedHeroCopy variant="jobs" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/companies/register"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition hover:bg-blu-electricHover"
              >
                {tx('Hire Skilled Talent')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10 space-y-12">
        <OpportunitiesDemoPreviewSection showJumpLink />

        <section id="open-opportunities" className="scroll-mt-24 border-t border-blu-border pt-10">
          <div className="mb-6">
            <p className="blu-eyebrow">{tx('Live Career Openings')}</p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
              {tx('Open Skilled Trade Roles Across Sri Lanka')}
            </h2>
          </div>

          <JobsExplorer
            key={qs.toString()}
            initialJobs={jobs}
            total={total}
            taxonomies={taxonomies}
            initialFilters={{
              q: sp.q,
              trade: sp.trade,
              district: sp.district,
              employment_type: sp.employment_type,
              min_nvq: sp.min_nvq,
              verified_company_only: sp.verified_company_only === '1',
            }}
          />
        </section>

        <section className="blu-jobs-faq rounded-panel border border-blu-border bg-white p-6 sm:p-8">
          <p className="blu-eyebrow">{tx('Careers Quick Answers')}</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
            {tx('Applying for Skilled Trade Jobs in Sri Lanka')}
          </h2>
          <dl className="mt-5 grid gap-5 md:grid-cols-3">
            {JOBS_FAQS.map((item) => (
              <div key={item.q} className="rounded-card border border-blu-border/80 bg-blu-warm/50 p-5">
                <dt className="font-display text-sm font-bold text-blu-ink">{tx(item.q)}</dt>
                <dd className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">{tx(item.a)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <SriLankaDirectoryIndex mode="jobs" />
      </div>
    </div>
  );
}
