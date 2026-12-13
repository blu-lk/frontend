'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  MapPin,
  Search,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { JobOpportunityItem, TaxonomiesBootstrap } from '@/types/pro';

const EMP_LABELS: Record<string, string> = {
  full_time: 'Full-Time',
  part_time: 'Part-Time',
  fixed_term: 'Fixed-Term',
  contract: 'Contract',
  apprenticeship: 'Apprenticeship',
  internship: 'Vocational Internship',
};

export function JobsExplorer({
  initialJobs,
  total,
  taxonomies,
  initialFilters,
}: {
  initialJobs: JobOpportunityItem[];
  total: number;
  taxonomies: TaxonomiesBootstrap;
  initialFilters: {
    q?: string;
    trade?: string;
    district?: string;
    employment_type?: string;
    min_nvq?: string;
    verified_company_only?: boolean;
  };
}) {
  const router = useRouter();
  const { authenticated } = useAuth();

  const [jobs, setJobs] = useState<JobOpportunityItem[]>(initialJobs);
  const [q, setQ] = useState(initialFilters.q || '');
  const [trade, setTrade] = useState(initialFilters.trade || '');
  const [district, setDistrict] = useState(initialFilters.district || '');
  const [empType, setEmpType] = useState(initialFilters.employment_type || '');
  const [minNvq, setMinNvq] = useState(initialFilters.min_nvq || '');
  const [verifiedOnly, setVerifiedOnly] = useState(Boolean(initialFilters.verified_company_only));

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (q.trim()) qs.set('q', q.trim());
    if (trade) qs.set('trade', trade);
    if (district) qs.set('district', district);
    if (empType) qs.set('employment_type', empType);
    if (minNvq) qs.set('min_nvq', minNvq);
    if (verifiedOnly) qs.set('verified_company_only', '1');
    router.push(`/jobs${qs.toString() ? `?${qs.toString()}` : ''}`);
  }

  async function toggleSave(job: JobOpportunityItem) {
    if (!authenticated) {
      router.push('/sign-in?next=/jobs');
      return;
    }
    const nextSaved = !job.is_saved;
    setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, is_saved: nextSaved } : j)));
    try {
      await apiFetch(`/api/v1/jobs/${job.slug}/save`, {
        method: nextSaved ? 'POST' : 'DELETE',
      });
    } catch {
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, is_saved: !nextSaved } : j)));
    }
  }

  const formatSalary = (job: JobOpportunityItem) => {
    if (job.salary_visibility === 'hidden') return null;
    if (job.salary_visibility === 'negotiable' || (!job.salary_min && !job.salary_max)) {
      return 'Remuneration negotiable';
    }
    const cur = job.salary_currency || 'LKR';
    const per = job.salary_period || 'monthly';
    if (job.salary_min && job.salary_max) {
      return `${cur} ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()} / ${per}`;
    }
    const val = job.salary_min || job.salary_max || 0;
    return `${cur} ${val.toLocaleString()} / ${per}`;
  };

  return (
    <div>
      {/* Search & Filter Panel */}
      <form
        onSubmit={applyFilters}
        className="rounded-3xl border border-[#E5E7EB] bg-white p-5 space-y-4"
      >
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search job title, skill, or employer..."
              className="blu-input pl-10 text-sm"
            />
          </div>
          <select aria-label="Trade"
            value={trade}
            onChange={(e) => setTrade(e.target.value)}
            className="blu-input text-sm md:col-span-3"
          >
            <option value="">All Skilled Trades</option>
            {taxonomies.categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select aria-label="District"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="blu-input text-sm md:col-span-2"
          >
            <option value="">All Districts</option>
            {taxonomies.districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#111318] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0055FF] md:col-span-2"
          >
            Search Roles
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0F0F2] pt-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setEmpType('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                empType === '' ? 'bg-[#111318] text-white' : 'bg-[#F7F6F2] text-[#525866] hover:text-[#111318]'
              }`}
            >
              All Types
            </button>
            {Object.entries(EMP_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setEmpType(key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  empType === key ? 'bg-[#0055FF] text-white' : 'bg-[#F7F6F2] text-[#525866] hover:text-[#111318]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <select aria-label="Minimum NVQ level"
              value={minNvq}
              onChange={(e) => setMinNvq(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] bg-[#F7F6F2] px-2.5 py-1.5 text-xs font-medium text-[#111318]"
            >
              <option value="">Any NVQ Level</option>
              {taxonomies.nvq_levels.map((n) => (
                <option key={n.code} value={n.code}>
                  Min {n.label}
                </option>
              ))}
            </select>
            <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-[#111318]">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#0055FF]"
              />
              Verified Employers Only
            </label>
          </div>
        </div>
      </form>

      {/* Results Header */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#525866]">
        <span>
          <strong className="text-[#111318]">{total}</strong> domestic Sri Lankan{' '}
          {total === 1 ? 'opportunity' : 'opportunities'} open
        </span>
        <span>Apply in one tap using your Blu Professional Profile</span>
      </div>

      {/* Results List */}
      {jobs.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-[#E5E7EB] bg-white p-12 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-[#9CA3AF]" />
          <h2 className="mt-4 font-display text-xl font-bold text-[#111318]">
            No matching open roles yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#525866]">
            Keep your Blu Professional Profile published and open to work so verified Sri Lankan
            employers can discover you, or register your company to post the first roles.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/companies/register"
              className="rounded-full bg-[#0055FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0044CC]"
            >
              Post a Skilled Vacancy
            </Link>
            <Link
              href="/professionals"
              className="rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-xs font-semibold text-[#111318]"
            >
              Browse Skilled Professionals
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {jobs.map((job) => {
            const salaryText = formatSalary(job);
            return (
              <article
                key={job.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6 transition hover:border-[#111318]"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525866]">
                      {job.company && (
                        <Link
                          href={`/company/${job.company.slug}`}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#111318] hover:text-[#0055FF]"
                        >
                          <Building2 className="h-3.5 w-3.5 text-[#0055FF]" />
                          {job.company.name}
                          {job.company.is_verified && (
                            <BadgeCheck className="h-3.5 w-3.5 text-[#0055FF]" aria-label="Verified Employer" />
                          )}
                        </Link>
                      )}
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.district}, Sri Lanka
                      </span>
                    </div>

                    <Link href={`/jobs/${job.slug}`} className="mt-2 block">
                      <h2 className="font-display text-xl font-bold text-[#111318] transition hover:text-[#0055FF]">
                        {job.title}
                      </h2>
                    </Link>

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
                      <span className="rounded-full bg-[#111318] px-2.5 py-1 text-white">
                        {EMP_LABELS[job.employment_type] || job.employment_type}
                      </span>
                      {job.trade_category && (
                        <span className="rounded-full bg-[#F7F6F2] px-2.5 py-1 text-[#111318]">
                          {job.trade_category.name}
                        </span>
                      )}
                      {job.min_nvq_level && (
                        <span className="rounded-full bg-[#0055FF]/10 px-2.5 py-1 text-[#0055FF]">
                          Min NVQ {job.min_nvq_level}
                        </span>
                      )}
                      {job.min_years_experience > 0 && (
                        <span className="rounded-full bg-[#F7F6F2] px-2.5 py-1 text-[#525866]">
                          {job.min_years_experience}+ yrs experience
                        </span>
                      )}
                      {salaryText && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700 tabular-nums">
                          {salaryText}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSave(job)}
                      aria-label={job.is_saved ? 'Unsave opportunity' : 'Save opportunity'}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
                        job.is_saved
                          ? 'border-[#0055FF] bg-[#0055FF]/10 text-[#0055FF]'
                          : 'border-[#E5E7EB] bg-white text-[#525866] hover:border-[#111318]'
                      }`}
                    >
                      {job.is_saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                    <Link
                      href={`/jobs/${job.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0044CC]"
                    >
                      {job.has_applied ? 'View Application' : 'Review & Apply'}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
