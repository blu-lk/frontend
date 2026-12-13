import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BadgeCheck, Briefcase, Building2, MapPin, Search, Users } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { CompanySummary } from '@/types/pro';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Companies & Employers in Sri Lanka | Blu',
  description:
    'Explore verified MEP contractors, solar EPCs, engineering companies, workshops, and vocational employers hiring skilled technicians across Sri Lanka.',
  alternates: { canonical: '/companies' },
};

const DISTRICTS = ['Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Galle', 'Kurunegala', 'Matara', 'Jaffna'];

export default async function CompaniesDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; district?: string; verified_only?: string }>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (sp.q) qs.set('q', sp.q);
  if (sp.district) qs.set('district', sp.district);
  if (sp.verified_only === '1') qs.set('verified_only', '1');

  let companies: CompanySummary[] = [];
  let total = 0;
  try {
    const res = await apiFetch<{ data?: CompanySummary[]; meta?: { total: number } }>(
      `/api/v1/companies${qs.toString() ? `?${qs.toString()}` : ''}`,
      { token: null, cache: 'no-store' }
    );
    companies = res.data || [];
    total = res.meta?.total ?? companies.length;
  } catch {
    companies = [];
  }

  return (
    <div className="bg-[#F7F6F2] py-12 lg:py-16">
      <div className="blu-container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
              Blu Employer Network · Sri Lanka
            </p>
            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.035em] text-[#111318] sm:text-5xl">
              Companies &amp; Employers
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#525866] sm:text-base">
              Discover engineering contractors, solar EPCs, workshops, hospitality engineering teams,
              and organizations building Sri Lanka&apos;s skilled workforce.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/companies/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#0055FF] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0044CC]"
            >
              Register Your Company
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/employer/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-xs font-semibold text-[#111318] transition hover:border-[#111318]"
            >
              Employer Dashboard
            </Link>
          </div>
        </div>

        {/* Search & District Filter Bar */}
        <form
          action="/companies"
          method="get"
          className="mt-8 grid gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:grid-cols-12"
        >
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]" />
            <input
              type="text"
              name="q"
              defaultValue={sp.q || ''}
              placeholder="Search company name, industry, or district..."
              className="blu-input pl-10 text-sm"
            />
          </div>
          <select
            aria-label="District"
            name="district"
            defaultValue={sp.district || ''}
            className="blu-input text-sm sm:col-span-3"
          >
            <option value="">All Sri Lanka Districts</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 px-2 text-xs font-semibold text-[#111318] sm:col-span-2">
            <input
              type="checkbox"
              name="verified_only"
              value="1"
              defaultChecked={sp.verified_only === '1'}
              className="h-4 w-4 rounded accent-[#0055FF]"
            />
            Verified only
          </label>
          <button
            type="submit"
            className="rounded-xl bg-[#111318] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0055FF] sm:col-span-1"
          >
            Filter
          </button>
        </form>

        <div className="mt-6 text-xs font-medium text-[#525866]">
          {total} {total === 1 ? 'registered company' : 'registered companies'}
        </div>

        {companies.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-[#E5E7EB] bg-white p-12 text-center">
            <Building2 className="mx-auto h-10 w-10 text-[#9CA3AF]" />
            <h2 className="mt-4 font-display text-xl font-bold text-[#111318]">
              Be among the founding employers on Blu
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#525866]">
              No companies match your current filter yet. Register your organization to publish
              domestic skilled vacancies, verify employee affiliations, and discover NVQ talent.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/companies/register"
                className="rounded-full bg-[#0055FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0044CC]"
              >
                Register Company Free
              </Link>
              <Link
                href="/jobs"
                className="rounded-full border border-[#D2D2D7] bg-white px-6 py-2.5 text-xs font-semibold text-[#111318]"
              >
                Browse Open Opportunities
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <Link
                key={company.id}
                href={`/company/${company.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 transition hover:border-[#111318]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {company.logo_url ? (
                        <img
                          src={company.logo_url}
                          alt={company.name}
                          className="h-12 w-12 shrink-0 rounded-xl border border-[#E5E7EB] object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#111318] font-display text-sm font-bold text-white">
                          {company.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h2 className="truncate font-display text-base font-bold text-[#111318] group-hover:text-[#0055FF]">
                            {company.name}
                          </h2>
                          {company.is_verified && (
                            <BadgeCheck className="h-4 w-4 shrink-0 text-[#0055FF]" aria-label="Verified Employer" />
                          )}
                        </div>
                        <p className="truncate text-xs text-[#525866]">
                          {company.industry || 'Skilled Industry Employer'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {company.tagline && (
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#374151]">
                      {company.tagline}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-[#525866]">
                    {company.district && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F6F2] px-2.5 py-1">
                        <MapPin className="h-3 w-3" />
                        {company.district}
                      </span>
                    )}
                    {company.company_size && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F6F2] px-2.5 py-1">
                        <Users className="h-3 w-3" />
                        {company.company_size} staff
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-1 font-semibold ${
                        company.is_verified
                          ? 'bg-[#0055FF]/10 text-[#0055FF]'
                          : 'bg-[#F5F5F7] text-[#6E6E73]'
                      }`}
                    >
                      {company.is_verified ? 'Verified Employer' : 'Self-Declared'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#F0F0F2] pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#111318]">
                    <Briefcase className="h-3.5 w-3.5 text-[#0055FF]" />
                    {company.active_jobs_count} open{' '}
                    {company.active_jobs_count === 1 ? 'role' : 'roles'}
                  </span>
                  <span className="font-semibold text-[#0055FF]">View Company →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
