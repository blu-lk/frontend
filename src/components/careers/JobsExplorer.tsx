'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  Filter,
  MapPin,
  Search,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { BluSelect, type BluSelectOption } from '@/components/ui/BluSelect';
import { Badge } from '@/components/ui/Badge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button, LinkButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Skeleton';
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
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const activeFilterCount = [trade, district, empType, minNvq, verifiedOnly].filter(Boolean).length;

  const tradeOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: 'All Skilled Trades' },
      ...taxonomies.categories.map((c) => ({ value: c.slug, label: c.name })),
    ],
    [taxonomies.categories]
  );

  const districtOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: 'All Districts' },
      ...taxonomies.districts.map((d) => ({ value: d, label: d })),
    ],
    [taxonomies.districts]
  );

  const nvqOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: 'Any NVQ Level' },
      ...taxonomies.nvq_levels.map((n) => ({ value: n.code, label: `Min ${n.label}` })),
    ],
    [taxonomies.nvq_levels]
  );

  function navigateWithFilters() {
    const qs = new URLSearchParams();
    if (q.trim()) qs.set('q', q.trim());
    if (trade) qs.set('trade', trade);
    if (district) qs.set('district', district);
    if (empType) qs.set('employment_type', empType);
    if (minNvq) qs.set('min_nvq', minNvq);
    if (verifiedOnly) qs.set('verified_company_only', '1');
    router.push(`/jobs${qs.toString() ? `?${qs.toString()}` : ''}`);
  }

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    navigateWithFilters();
  }

  function resetAllFilters() {
    setQ('');
    setTrade('');
    setDistrict('');
    setEmpType('');
    setMinNvq('');
    setVerifiedOnly(false);
    router.push('/jobs');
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
      {/* Mobile-First Compact Search + Filter Sheet Trigger (< md keeps openings visible above the fold!) */}
      <form
        onSubmit={applyFilters}
        className="rounded-panel border border-blu-border bg-blu-surface p-4 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-3 md:grid md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" />
            <input
              type="text"
              aria-label="Search career opportunities"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search job title, skill, or employer..."
              className="blu-input pl-11"
            />
          </div>

          <div className="hidden md:col-span-3 md:block">
            <BluSelect
              ariaLabel="Trade"
              value={trade}
              onChange={setTrade}
              options={tradeOptions}
              placeholder="All Skilled Trades"
            />
          </div>

          <div className="hidden md:col-span-2 md:block">
            <BluSelect
              ariaLabel="District"
              value={district}
              onChange={setDistrict}
              options={districtOptions}
              placeholder="All Districts"
            />
          </div>

          <div className="flex gap-2.5 md:col-span-2">
            <Button type="submit" variant="charcoal" size="md" className="flex-1 rounded-control">
              Search Roles
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setMobileSheetOpen(true)}
              className="rounded-control px-4 md:hidden"
            >
              <Filter className="h-4 w-4" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blu-electric px-1.5 text-[11px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Desktop Secondary Filter Row */}
        <div className="mt-5 hidden flex-col gap-4 border-t border-[#ECEEF2] pt-4 md:flex lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setEmpType('')}
              className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                empType === ''
                  ? 'border-[#111318] bg-[#111318] text-white'
                  : 'border-[#E2E4E9] bg-white text-[#4B5563] hover:border-[#111318] hover:text-[#111318]'
              }`}
            >
              All Types
            </button>
            {Object.entries(EMP_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setEmpType(key)}
                className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                  empType === key
                    ? 'border-[#111318] bg-[#111318] text-white'
                    : 'border-[#E2E4E9] bg-white text-[#4B5563] hover:border-[#111318] hover:text-[#111318]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className="w-48">
              <BluSelect
                ariaLabel="Minimum NVQ level"
                value={minNvq}
                onChange={setMinNvq}
                options={nvqOptions}
                placeholder="Any NVQ Level"
              />
            </div>
            <label className="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#DCE0E8] bg-white px-3 py-1.5 text-xs font-semibold text-[#111318] transition hover:border-[#111318]">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#111318]"
              />
              Verified Employers Only
            </label>
          </div>
        </div>
      </form>

      {/* Results Header */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-2 text-sm text-blu-inkSecondary">
        <span>
          <strong className="text-blu-ink tabular-nums">{total}</strong> domestic Sri Lankan{' '}
          {total === 1 ? 'opportunity' : 'opportunities'} open
        </span>
        <span>Apply in one tap using your Blu Professional Profile</span>
      </div>

      {/* Swiss Typographic Hairline Opportunity Index */}
      {jobs.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Briefcase className="h-6 w-6" />}
            title="No matching open roles yet"
            description="Keep your Blu Professional Profile published and open to work so verified Sri Lankan employers can discover you, or register your company to post the first roles."
            actions={
              <>
                {activeFilterCount > 0 && (
                  <Button variant="outline" onClick={resetAllFilters}>
                    Reset Filters
                  </Button>
                )}
                <LinkButton href="/companies/register" variant="primary">
                  Post a Skilled Vacancy
                </LinkButton>
                <LinkButton href="/professionals" variant="outline">
                  Browse Skilled Professionals
                </LinkButton>
              </>
            }
          />
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-panel border border-blu-border bg-blu-surface divide-y divide-blu-border shadow-sm">
          {jobs.map((job) => {
            const salaryText = formatSalary(job);
            return (
              <article
                key={job.id}
                className="p-6 transition hover:bg-blu-warm/50 sm:px-8 sm:py-7"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm text-blu-inkSecondary">
                      {job.company && (
                        <Link
                          href={`/company/${job.company.slug}`}
                          className="inline-flex items-center gap-1.5 font-semibold text-blu-ink hover:text-blu-electric"
                        >
                          <Building2 className="h-4 w-4 text-blu-electric" />
                          {job.company.name}
                          {job.company.is_verified && (
                            <BadgeCheck
                              className="h-4 w-4 text-blu-electric"
                              aria-label="Verified Employer"
                            />
                          )}
                        </Link>
                      )}
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-blu-inkMuted" />
                        {job.district}, Sri Lanka
                      </span>
                    </div>

                    <Link href={`/jobs/${job.slug}`} className="mt-2 block">
                      <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-blu-ink transition hover:text-blu-electric sm:text-2xl">
                        {job.title}
                      </h2>
                    </Link>

                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <Badge variant="charcoal">
                        {EMP_LABELS[job.employment_type] || job.employment_type}
                      </Badge>
                      {job.trade_category && (
                        <Badge variant="neutral">{job.trade_category.name}</Badge>
                      )}
                      {job.min_nvq_level && (
                        <Badge variant="identity">Min NVQ {job.min_nvq_level}</Badge>
                      )}
                      {job.min_years_experience > 0 && (
                        <Badge variant="selfDeclared">
                          {job.min_years_experience}+ yrs experience
                        </Badge>
                      )}
                      {salaryText && <Badge variant="salary">{salaryText}</Badge>}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSave(job)}
                      aria-label={job.is_saved ? 'Unsave opportunity' : 'Save opportunity'}
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                        job.is_saved
                          ? 'border-blu-electric bg-blu-electricTint text-blu-electric'
                          : 'border-blu-border bg-blu-surface text-blu-inkSecondary hover:border-blu-charcoal'
                      }`}
                    >
                      {job.is_saved ? (
                        <BookmarkCheck className="h-5 w-5" />
                      ) : (
                        <Bookmark className="h-5 w-5" />
                      )}
                    </button>
                    <LinkButton
                      href={`/jobs/${job.slug}`}
                      variant="primary"
                      size="md"
                      className="flex-1 sm:flex-none"
                    >
                      {job.has_applied ? 'View Application' : 'Review & Apply'}
                      <ArrowRight className="h-4 w-4" />
                    </LinkButton>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Mobile Native Slide-Up BottomSheet Filters */}
      <BottomSheet
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        title="Filter Careers"
        subtitle="Filter domestic Sri Lankan roles by trade, district, employment type, and NVQ level."
        footer={
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => {
                resetAllFilters();
                setMobileSheetOpen(false);
              }}
              className="flex-1"
            >
              Reset
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                navigateWithFilters();
                setMobileSheetOpen(false);
              }}
              className="flex-[2]"
            >
              Show Roles
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-blu-ink">Skilled Trade</label>
            <BluSelect
              ariaLabel="Mobile Trade filter"
              value={trade}
              onChange={setTrade}
              options={tradeOptions}
              placeholder="All Skilled Trades"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-blu-ink">District</label>
            <BluSelect
              ariaLabel="Mobile District filter"
              value={district}
              onChange={setDistrict}
              options={districtOptions}
              placeholder="All Districts"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">Employment Type</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEmpType('')}
                className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  empType === ''
                    ? 'bg-blu-charcoal text-white'
                    : 'bg-blu-warm text-blu-inkSecondary'
                }`}
              >
                All Types
              </button>
              {Object.entries(EMP_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setEmpType(key)}
                  className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    empType === key
                      ? 'bg-blu-electric text-white'
                      : 'bg-blu-warm text-blu-inkSecondary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-blu-ink">
              Minimum NVQ Level
            </label>
            <BluSelect
              ariaLabel="Mobile Minimum NVQ level"
              value={minNvq}
              onChange={setMinNvq}
              options={nvqOptions}
              placeholder="Any NVQ Level"
            />
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 border-t border-blu-border pt-4 text-sm font-semibold text-blu-ink">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-blu-electric"
            />
            Verified Employers Only
          </label>
        </div>
      </BottomSheet>
    </div>
  );
}
