'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { BluSelect, type BluSelectOption } from '@/components/ui/BluSelect';
import { Badge } from '@/components/ui/Badge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button, LinkButton } from '@/components/ui/Button';
import { EmptyState, TalentCardSkeleton } from '@/components/ui/Skeleton';
import type { ProfessionalSummary, TaxonomiesBootstrap } from '@/types/pro';

interface Props {
  initialProfessionals: ProfessionalSummary[];
  initialMeta: { current_page: number; last_page: number; per_page: number; total: number };
  taxonomies: TaxonomiesBootstrap;
  initialFilters?: {
    q?: string;
    category?: string;
    specialization?: string;
    skill?: string;
    district?: string;
    min_experience?: string;
    nvq_level?: string;
    verified?: string;
    open_to_work?: boolean;
    contract?: boolean;
  };
  lockedCategorySlug?: string;
  lockedDistrict?: string;
}

export function ProfessionalsExplorer({
  initialProfessionals,
  initialMeta,
  taxonomies,
  initialFilters = {},
  lockedCategorySlug,
  lockedDistrict,
}: Props) {
  const { locale } = useLocale();
  const [items, setItems] = useState<ProfessionalSummary[]>(initialProfessionals);
  const [meta, setMeta] = useState(initialMeta);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [q, setQ] = useState(initialFilters.q || '');
  const [category, setCategory] = useState(lockedCategorySlug || initialFilters.category || '');
  const [specialization, setSpecialization] = useState(initialFilters.specialization || '');
  const [skill, setSkill] = useState(initialFilters.skill || '');
  const [district, setDistrict] = useState(lockedDistrict || initialFilters.district || '');
  const [minExp, setMinExp] = useState(initialFilters.min_experience || '');
  const [nvqLevel, setNvqLevel] = useState(initialFilters.nvq_level || '');
  const [verified, setVerified] = useState(initialFilters.verified || '');
  const [openToWork, setOpenToWork] = useState(Boolean(initialFilters.open_to_work));
  const [contractOnly, setContractOnly] = useState(Boolean(initialFilters.contract));
  const [sort, setSort] = useState<'featured' | 'experience' | 'newest'>('featured');
  const [page, setPage] = useState(initialMeta.current_page || 1);

  const activeFilterCount = [
    !lockedCategorySlug && category,
    skill,
    specialization.trim(),
    !lockedDistrict && district,
    minExp,
    nvqLevel,
    verified,
    openToWork,
    contractOnly,
  ].filter(Boolean).length;

  const fetchResults = useCallback(
    async (targetPage = 1) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', String(targetPage));
        params.set('per_page', '12');
        params.set('lang', locale);
        params.set('sort', sort);
        if (q.trim()) params.set('q', q.trim());
        if (category) params.set('category', category);
        if (specialization.trim()) params.set('specialization', specialization.trim());
        if (skill) params.set('skill', skill);
        if (district) params.set('district', district);
        if (minExp) params.set('min_experience', minExp);
        if (nvqLevel) params.set('nvq_level', nvqLevel);
        if (verified) params.set('verified', verified);
        if (openToWork) params.set('open_to_work', '1');
        if (contractOnly) params.set('contract', '1');

        const res = await apiFetch<{
          data?: ProfessionalSummary[];
          meta?: { current_page: number; last_page: number; per_page: number; total: number };
        }>(`/api/v1/professionals?${params.toString()}`, { token: null, cache: 'no-store' });

        setItems(res.data || []);
        setMeta(res.meta || { current_page: 1, last_page: 1, per_page: 12, total: 0 });
        setPage(targetPage);
      } catch {
        // retain current results on transient failure
      } finally {
        setLoading(false);
      }
    },
    [q, category, specialization, skill, district, minExp, nvqLevel, verified, openToWork, contractOnly, sort, locale]
  );

  // Trigger refresh when filters change (skip duplicate initial mount fetch).
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (!mounted) {
      setMounted(true);
      return;
    }
    const timer = setTimeout(() => {
      fetchResults(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [category, skill, district, minExp, nvqLevel, verified, openToWork, contractOnly, sort, locale, fetchResults, mounted]);

  const clearFilters = () => {
    setQ('');
    setCategory(lockedCategorySlug || '');
    setSpecialization('');
    setSkill('');
    setDistrict(lockedDistrict || '');
    setMinExp('');
    setNvqLevel('');
    setVerified('');
    setOpenToWork(false);
    setContractOnly(false);
    setSort('featured');
  };

  const selectedCategoryObj = taxonomies.categories.find((c) => c.slug === category);
  const visibleSkills = selectedCategoryObj
    ? taxonomies.skills.filter((s) => s.trade_category_id === selectedCategoryObj.id)
    : taxonomies.skills;

  const priorityTrades = taxonomies.categories.filter((c) => c.tier === 1);

  const tradeOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: 'All Skilled Trades' },
      ...taxonomies.categories
        .filter((c) => c.tier === 1)
        .map((c) => ({ value: c.slug, label: c.name, group: 'Priority Technical Trades' })),
      ...taxonomies.categories
        .filter((c) => c.tier > 1)
        .map((c) => ({ value: c.slug, label: c.name, group: 'All Other Trades' })),
    ],
    [taxonomies.categories]
  );

  const skillOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: 'Any Skill' },
      ...visibleSkills.map((s) => ({ value: s.slug, label: s.name })),
    ],
    [visibleSkills]
  );

  const districtOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: 'All Sri Lanka (25 Districts)' },
      ...taxonomies.districts.map((d) => ({ value: d, label: d })),
    ],
    [taxonomies.districts]
  );

  const expOptions: BluSelectOption[] = [
    { value: '', label: 'Any' },
    { value: '1', label: '1+ yrs' },
    { value: '3', label: '3+ yrs' },
    { value: '5', label: '5+ yrs' },
    { value: '10', label: '10+ yrs' },
  ];

  const nvqOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: 'Any' },
      { value: 'any', label: 'Has NVQ' },
      ...taxonomies.nvq_levels.map((n) => ({ value: n.code, label: `NVQ ${n.code}` })),
    ],
    [taxonomies.nvq_levels]
  );

  const verifiedOptions: BluSelectOption[] = [
    { value: '', label: 'All Published Profiles' },
    { value: 'any', label: 'Any Blu Verification' },
    { value: 'identity', label: 'Identity Verified (NIC + Selfie)' },
    { value: 'qualification', label: 'Qualification Verified (NVQ/Cert)' },
  ];

  const sortOptions: BluSelectOption[] = [
    { value: 'featured', label: 'Most Complete' },
    { value: 'experience', label: 'Most Experienced' },
    { value: 'newest', label: 'Recently Published' },
  ];

  const renderFilterForm = () => (
    <div className="space-y-5">
      {!lockedCategorySlug && (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-blu-ink">
            Profession / Trade
          </label>
          <BluSelect
            ariaLabel="Profession / Trade"
            value={category}
            onChange={(val) => {
              setCategory(val);
              setSkill('');
            }}
            options={tradeOptions}
            placeholder="All Skilled Trades"
          />
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-blu-ink">Skill</label>
        <BluSelect
          ariaLabel="Skill"
          value={skill}
          onChange={setSkill}
          options={skillOptions}
          placeholder="Any Skill"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-blu-ink">Specialization</label>
        <input
          type="text"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchResults(1)}
          placeholder="e.g. VRF, Hybrid Solar, EV"
          className="blu-input"
        />
      </div>

      {!lockedDistrict && (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-blu-ink">District</label>
          <BluSelect
            ariaLabel="District"
            value={district}
            onChange={setDistrict}
            options={districtOptions}
            placeholder="All Sri Lanka (25 Districts)"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-blu-ink">
            Min Experience
          </label>
          <BluSelect
            ariaLabel="Min Experience"
            value={minExp}
            onChange={setMinExp}
            options={expOptions}
            placeholder="Any"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-blu-ink">NVQ Level</label>
          <BluSelect
            ariaLabel="NVQ Level"
            value={nvqLevel}
            onChange={setNvqLevel}
            options={nvqOptions}
            placeholder="Any"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-blu-ink">Verification</label>
        <BluSelect
          ariaLabel="Verification"
          value={verified}
          onChange={setVerified}
          options={verifiedOptions}
          placeholder="All Published Profiles"
        />
      </div>

      <div className="space-y-3 border-t border-blu-border pt-5">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-semibold text-blu-ink">
          <input
            type="checkbox"
            checked={openToWork}
            onChange={(e) => setOpenToWork(e.target.checked)}
            className="h-4 w-4 rounded accent-blu-electric"
          />
          Open to full-time work
        </label>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-semibold text-blu-ink">
          <input
            type="checkbox"
            checked={contractOnly}
            onChange={(e) => setContractOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-blu-electric"
          />
          Available for contract projects
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-7">
      {/* Top Search & Priority Trade Chips */}
      <div className="rounded-panel border border-blu-border bg-blu-surface p-4 shadow-sm sm:p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchResults(1);
          }}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, trade, skill, or city..."
              className="blu-input pl-11"
            />
          </div>
          <div className="hidden sm:block sm:w-52">
            <BluSelect
              ariaLabel="Sort professionals"
              value={sort}
              onChange={(val) => setSort(val as typeof sort)}
              options={sortOptions}
              placeholder="Most Complete"
            />
          </div>
          <div className="flex gap-2.5">
            <Button type="submit" variant="charcoal" size="md" className="flex-1 rounded-control sm:flex-none">
              Search
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setMobileFiltersOpen(true)}
              className="rounded-control px-4 lg:hidden"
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
        </form>

        {!lockedCategorySlug && priorityTrades.length > 0 && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 blu-no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={() => setCategory('')}
              className={`min-h-[40px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                category === ''
                  ? 'bg-blu-charcoal text-white'
                  : 'bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
              }`}
            >
              All Trades
            </button>
            {priorityTrades.map((t) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => setCategory(t.slug)}
                className={`min-h-[40px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                  category === t.slug
                    ? 'bg-blu-electric text-white'
                    : 'bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split Grid: Filters Sidebar + Results */}
      <div className="grid gap-7 lg:grid-cols-12">
        <aside className="hidden rounded-panel border border-blu-border bg-blu-surface p-6 shadow-sm lg:sticky lg:top-24 lg:col-span-3 lg:block lg:self-start">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="type-meta text-blu-inkMuted">Filter Directory</h2>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-blu-electric hover:underline"
              >
                Reset ({activeFilterCount})
              </button>
            )}
          </div>
          {renderFilterForm()}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="mt-6 w-full"
          >
            Reset Filters
          </Button>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          <div className="mb-5 flex items-center justify-between text-sm text-blu-inkSecondary">
            <span>
              {loading
                ? 'Refreshing verified directory...'
                : `${meta.total} published ${meta.total === 1 ? 'professional' : 'professionals'} found`}
            </span>
            <span className="hidden font-medium sm:inline tabular-nums">
              Page {meta.current_page} of {Math.max(1, meta.last_page)}
            </span>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <TalentCardSkeleton key={idx} />
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {items.map((pro) => (
                <Link
                  key={pro.slug}
                  href={`/in/${pro.slug}`}
                  className="group flex flex-col justify-between rounded-panel border border-blu-border bg-blu-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-blu-charcoal hover:shadow-blu-soft sm:p-7"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-4">
                        {pro.avatar_url ? (
                          <img
                            src={resolveMediaUrl(pro.avatar_url) || ''}
                            alt={pro.name}
                            className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-blu-border"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blu-charcoal font-display text-base font-bold text-white">
                            {pro.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="type-title truncate text-blu-ink group-hover:text-blu-electric">
                              {pro.name}
                            </h3>
                            {pro.verification.identity_verified && (
                              <BadgeCheck
                                className="h-[18px] w-[18px] shrink-0 text-blu-electric"
                                aria-label="Identity Verified"
                              />
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-sm text-blu-inkSecondary">
                            {pro.headline || pro.primary_category?.name}
                          </p>
                        </div>
                      </div>
                      {pro.open_to_work && (
                        <Badge variant="openToWork" className="shrink-0">
                          Open to Work
                        </Badge>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5 text-sm text-blu-inkSecondary">
                      {pro.primary_category && (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-blu-ink">
                          <Briefcase className="h-4 w-4 text-blu-inkMuted" />
                          {pro.primary_category.name}
                        </span>
                      )}
                      {pro.district && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-4 w-4 text-blu-inkMuted" />
                          {pro.district}
                        </span>
                      )}
                      {pro.years_experience > 0 && (
                        <span className="tabular-nums">· {pro.years_experience} yrs</span>
                      )}
                    </div>

                    {/* Verification & NVQ Badges */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {pro.verification.identity_verified && (
                        <Badge variant="identity">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Identity Verified
                        </Badge>
                      )}
                      {pro.verification.qualification_verified && (
                        <Badge variant="qualification">Qualification Verified</Badge>
                      )}
                      {pro.highest_nvq_level && (
                        <Badge variant="neutral">NVQ {pro.highest_nvq_level}</Badge>
                      )}
                    </div>

                    {pro.skills.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {pro.skills.slice(0, 4).map((s) => (
                          <span
                            key={s.slug}
                            className="rounded-lg bg-blu-warm px-2.5 py-1 text-xs font-medium text-blu-inkSecondary"
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-blu-border/70 pt-4 text-sm">
                    <span className="text-blu-inkMuted">
                      {pro.projects_count} portfolio{' '}
                      {pro.projects_count === 1 ? 'project' : 'projects'}
                    </span>
                    <span className="font-semibold text-blu-electric">View Profile →</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No published professionals match these filters yet"
              description="Try clearing a filter or broadening your district. Are you a skilled technician in this trade? Publish your verified Blu Profile for free."
              actions={
                <>
                  <Button variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                  <LinkButton href="/sign-up" variant="primary">
                    Create Free Profile
                  </LinkButton>
                </>
              }
            />
          )}

          {/* Pagination */}
          {meta.last_page > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => fetchResults(page - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="px-3 text-sm font-semibold text-blu-inkSecondary tabular-nums">
                {page} / {meta.last_page}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= meta.last_page || loading}
                onClick={() => fetchResults(page + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Tactile Mobile Slide-Up BottomSheet Filters */}
      <BottomSheet
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Directory"
        subtitle="Refine by trade, district, NVQ level, and verification status."
        footer={
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={clearFilters}
              className="flex-1"
            >
              Reset
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                fetchResults(1);
                setMobileFiltersOpen(false);
              }}
              className="flex-[2]"
            >
              Apply Filters
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-blu-ink">Sort By</label>
            <BluSelect
              ariaLabel="Sort professionals mobile"
              value={sort}
              onChange={(val) => setSort(val as typeof sort)}
              options={sortOptions}
              placeholder="Most Complete"
            />
          </div>
          {renderFilterForm()}
        </div>
      </BottomSheet>
    </div>
  );
}
