import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { JobsExplorer } from '@/components/careers/JobsExplorer';
import type { JobOpportunityItem, TaxonomiesBootstrap } from '@/types/pro';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ district: string }>;
}): Promise<Metadata> {
  const { district } = await params;
  const label = decodeURIComponent(district).replace(/-/g, ' ');
  return {
    title: `Skilled Jobs in ${label}, Sri Lanka | Blu Careers`,
    alternates: { canonical: `/jobs/location/${district}` },
  };
}

export default async function JobsByDistrictPage({
  params,
}: {
  params: Promise<{ district: string }>;
}) {
  const { district } = await params;
  const normalizedDistrict = decodeURIComponent(district)
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  let jobs: JobOpportunityItem[] = [];
  let total = 0;
  let taxonomies: TaxonomiesBootstrap = {
    locale: 'en',
    categories: [],
    skills: [],
    districts: [],
    nvq_levels: [],
  };

  try {
    const [jobsRes, taxRes] = await Promise.all([
      apiFetch<{ data?: JobOpportunityItem[]; meta?: { total: number } }>(
        `/api/v1/jobs?district=${encodeURIComponent(normalizedDistrict)}`,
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
        <Link href="/jobs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525866] hover:text-[#111318]">
          <ArrowLeft className="h-3.5 w-3.5" /> All Opportunities
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-[#111318] sm:text-4xl">
          Skilled Trade Jobs in {normalizedDistrict}
        </h1>
        <p className="mt-2 text-sm text-[#525866]">
          Open domestic vacancies across {normalizedDistrict}, Sri Lanka.
        </p>
        <div className="mt-8">
          <JobsExplorer
            initialJobs={jobs}
            total={total}
            taxonomies={taxonomies}
            initialFilters={{ district: normalizedDistrict }}
          />
        </div>
      </div>
    </div>
  );
}
