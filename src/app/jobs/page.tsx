import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { JobsExplorer } from '@/components/careers/JobsExplorer';
import type { JobOpportunityItem, TaxonomiesBootstrap } from '@/types/pro';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skilled Trade Opportunities & Careers in Sri Lanka | Blu Careers',
  description:
    'Discover full-time, contract, and apprenticeship opportunities for electricians, HVAC technicians, solar installers, plumbers, mechanics, and NVQ graduates across Sri Lanka.',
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
      apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap?lang=en', {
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
    <div className="bg-[#F7F6F2] py-12 lg:py-16">
      <div className="blu-container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
              Blu Careers · Domestic Sri Lanka Opportunities
            </p>
            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.035em] text-[#111318] sm:text-5xl">
              Career Opportunities for Skilled Professionals
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#525866] sm:text-base">
              Full-time employment, fixed-term contracts, technical apprenticeships, and vocational
              placements from Sri Lankan engineering firms and contractors. Apply in one tap with
              your Blu Profile.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/companies/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0055FF]"
            >
              Hire Skilled Talent
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-8">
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
        </div>
      </div>
    </div>
  );
}
