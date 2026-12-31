import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { JobsExplorer } from '@/components/careers/JobsExplorer';
import { LocalizedHeroCopy } from '@/components/i18n/LocalizedHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { SriLankaDirectoryIndex } from '@/components/seo/SriLankaDirectoryIndex';
import type { JobOpportunityItem, TaxonomiesBootstrap } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const jobsDirectoryJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Skilled Trade Careers & Employment Opportunities in Sri Lanka',
      url: `${SITE_URL}/jobs`,
      description:
        'Full-time employment, fixed-term contracts, technical apprenticeships, and vocational placements for electricians, HVAC technicians, solar installers, plumbers, and NVQ graduates across Sri Lanka.',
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
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How do technicians apply for jobs on Blu Careers?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Technicians apply in one tap using their existing Blu Professional Profile. Blu captures an immutable application snapshot of their chosen experience, NVQ qualifications, and portfolio projects while keeping private NIC scans strictly protected.',
          },
        },
      ],
    },
  ],
};

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skilled Trade Opportunities & Careers in Sri Lanka',
  description:
    'Discover full-time, contract, and apprenticeship roles for electricians, HVAC technicians, solar installers, plumbers, mechanics, and NVQ graduates across Sri Lanka.',
  alternates: { canonical: '/jobs' },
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
    const [jobsRes, taxRes] = await Promise.all([
      apiFetch<{ data?: JobOpportunityItem[]; meta?: { total: number } }>(
        `/api/v1/jobs${qs.toString() ? `?${qs.toString()}` : ''}`,
        { token: null, cache: 'no-store' }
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
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1A68FF]"
              >
                {tx('Hire Skilled Talent')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10">
        <JobsExplorer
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
        <SriLankaDirectoryIndex mode="jobs" />
      </div>
    </div>
  );
}
