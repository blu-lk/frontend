'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { WorkerDisclaimer } from '@/components/legal/WorkerDisclaimer';
import {
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { useLocale, useT } from '@/lib/i18n';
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

const SHORT_TRADE_TAB_LABELS: Record<string, string> = {
  'electrical-industrial-wiring': 'Electrical',
  'hvac-refrigeration': 'HVAC',
  'solar-renewable-energy': 'Solar PV',
  'plumbing-mep': 'Plumbing & MEP',
  'automotive-heavy-machinery': 'Automotive',
};

const SORT_OPTIONS = [
  { value: 'featured', label: 'Most Complete' },
  { value: 'experience', label: 'Most Experienced' },
  { value: 'newest', label: 'Recently Published' },
] as const;

const EXP_PILLS = [
  { value: '', label: 'Any' },
  { value: '1', label: '1+ yr' },
  { value: '3', label: '3+ yrs' },
  { value: '5', label: '5+ yrs' },
  { value: '10', label: '10+ yrs' },
];

export function ProfessionalsExplorer({
  initialProfessionals,
  initialMeta,
  taxonomies,
  initialFilters = {},
  lockedCategorySlug,
  lockedDistrict,
}: Props) {
  const tx = useT();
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

  // Trigger refresh only when filters actually change (never wipe initial SSR results on mount).
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchResults(1);
    }, 200);
    return () => clearTimeout(timer);
  }, [category, skill, district, minExp, nvqLevel, verified, openToWork, contractOnly, sort, locale, fetchResults]);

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
  const selectedSkillObj = taxonomies.skills.find((s) => s.slug === skill);
  const visibleSkills = selectedCategoryObj
    ? taxonomies.skills.filter((s) => s.trade_category_id === selectedCategoryObj.id)
    : taxonomies.skills;

  const priorityTrades = taxonomies.categories.filter((c) => c.tier === 1);

  const tradeOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: tx('All Skilled Trades') },
      ...taxonomies.categories
        .filter((c) => c.tier === 1)
        .map((c) => ({ value: c.slug, label: c.name, group: tx('Priority Technical Trades') })),
      ...taxonomies.categories
        .filter((c) => c.tier > 1)
        .map((c) => ({ value: c.slug, label: c.name, group: tx('All Other Trades') })),
    ],
    [taxonomies.categories, tx]
  );

  const skillOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: tx('Any Skill') },
      ...visibleSkills.map((s) => ({ value: s.slug, label: s.name })),
    ],
    [visibleSkills, tx]
  );

  const districtOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: tx('All 25 Districts') },
      ...taxonomies.districts.map((d) => ({ value: d, label: tx(d) })),
    ],
    [taxonomies.districts, tx]
  );

  const verifiedOptions: BluSelectOption[] = [
    { value: '', label: tx('All Published Profiles') },
    { value: 'any', label: tx('Any Blu Verification') },
    { value: 'identity', label: tx('Identity Verified (NIC + Selfie)') },
    { value: 'qualification', label: tx('Qualification Verified (NVQ/Cert)') },
  ];

  // Active removable chips
  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (!lockedCategorySlug && category) {
    activeChips.push({
      key: 'category',
      label: selectedCategoryObj?.name || category,
      clear: () => {
        setCategory('');
        setSkill('');
      },
    });
  }
  if (!lockedDistrict && district) {
    activeChips.push({ key: 'district', label: district, clear: () => setDistrict('') });
  }
  if (skill) {
    activeChips.push({ key: 'skill', label: selectedSkillObj?.name || skill, clear: () => setSkill('') });
  }
  if (minExp) {
    activeChips.push({ key: 'minExp', label: tx('{0}+ yrs exp', [minExp]), clear: () => setMinExp('') });
  }
  if (nvqLevel) {
    activeChips.push({
      key: 'nvq',
      label: nvqLevel === 'any' ? tx('Has NVQ') : `NVQ ${nvqLevel}`,
      clear: () => setNvqLevel(''),
    });
  }
  if (verified) {
    activeChips.push({
      key: 'verified',
      label:
        verified === 'identity'
          ? tx('Identity Verified')
          : verified === 'qualification'
            ? tx('Qualification Verified')
            : tx('Blu Verified'),
      clear: () => setVerified(''),
    });
  }
  if (openToWork) {
    activeChips.push({ key: 'openToWork', label: tx('Open to Work'), clear: () => setOpenToWork(false) });
  }
  if (contractOnly) {
    activeChips.push({
      key: 'contract',
      label: tx('Contract Ready'),
      clear: () => setContractOnly(false),
    });
  }
  if (specialization.trim()) {
    activeChips.push({
      key: 'spec',
      label: tx('Spec: {0}', [specialization.trim()]),
      clear: () => setSpecialization(''),
    });
  }

  const renderFilterForm = () => (
    <div className="space-y-6">
      {!lockedCategorySlug && (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-blu-ink">
            {tx('Profession / Trade')}
          </label>
          <BluSelect
            ariaLabel={tx('Profession / Trade')}
            value={category}
            onChange={(val) => {
              setCategory(val);
              setSkill('');
            }}
            options={tradeOptions}
            placeholder={tx('All Skilled Trades')}
          />
        </div>
      )}

      {!lockedDistrict && (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-blu-ink">{tx('District')}</label>
          <BluSelect
            ariaLabel={tx('District')}
            value={district}
            onChange={setDistrict}
            options={districtOptions}
            placeholder={tx('All 25 Districts')}
          />
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-blu-ink">{tx('Skill')}</label>
        <BluSelect
          ariaLabel={tx('Skill')}
          value={skill}
          onChange={setSkill}
          options={skillOptions}
          placeholder={tx('Any Skill')}
        />
      </div>

      {/* Architectural Experience Grid */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-blu-inkMuted">
          {tx('Minimum Experience')}
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {EXP_PILLS.map((opt) => (
            <button
              key={opt.value || 'any'}
              type="button"
              aria-pressed={minExp === opt.value}
              onClick={() => setMinExp(opt.value)}
              className={`min-h-[36px] rounded-lg border px-1 py-1.5 text-xs font-semibold transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                minExp === opt.value
                  ? 'border-blu-ink bg-blu-charcoal text-white'
                  : 'border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink hover:text-blu-ink'
              }`}
            >
              {tx(opt.label)}
            </button>
          ))}
        </div>
      </div>

      {/* Architectural NVQ Qualification Grid */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-blu-inkMuted">
          {tx('NVQ Qualification')}
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { value: '', label: tx('Any') },
            { value: 'any', label: tx('Has NVQ') },
            ...taxonomies.nvq_levels.slice(0, 6).map((n) => ({ value: n.code, label: `NVQ ${n.code}` })),
          ].map((opt) => (
            <button
              key={opt.value || 'any-nvq'}
              type="button"
              aria-pressed={nvqLevel === opt.value}
              onClick={() => setNvqLevel(opt.value)}
              className={`min-h-[36px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                nvqLevel === opt.value
                  ? 'border-blu-ink bg-blu-charcoal text-white'
                  : 'border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink hover:text-blu-ink'
              }`}
            >
              {tx(opt.label)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-blu-ink">{tx('Verification')}</label>
        <BluSelect
          ariaLabel={tx('Verification')}
          value={verified}
          onChange={setVerified}
          options={verifiedOptions}
          placeholder={tx('All Published Profiles')}
        />
      </div>

      <div>
        <label htmlFor="pro-specialization-filter" className="mb-1.5 block text-sm font-semibold text-blu-ink">
          {tx('Specialization')}
        </label>
        <input
          id="pro-specialization-filter"
          name="specialization"
          type="text"
          autoComplete="off"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchResults(1)}
          placeholder={tx('e.g. VRF, Hybrid Solar, EV…')}
          className="blu-input"
        />
      </div>

      <div className="space-y-2 border-t border-blu-border pt-4">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-blu-inkMuted">
          {tx('Availability')}
        </p>
        <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-blu-border bg-blu-warm px-3 py-2 text-xs font-semibold text-blu-ink transition-colors duration-150 hover:border-blu-ink">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            {tx('Open to full-time work')}
          </span>
          <input
            type="checkbox"
            checked={openToWork}
            onChange={(e) => setOpenToWork(e.target.checked)}
            className="h-4 w-4 rounded accent-blu-ink"
          />
        </label>
        <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-blu-border bg-blu-warm px-3 py-2 text-xs font-semibold text-blu-ink transition-colors duration-150 hover:border-blu-ink">
          <span>{tx('Available for contracts')}</span>
          <input
            type="checkbox"
            checked={contractOnly}
            onChange={(e) => setContractOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-blu-ink"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Architectural Command Search & Precision Filter Bar */}
      <div className="rounded-2xl border border-blu-border bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchResults(1);
          }}
          className="flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:p-3.5"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" aria-hidden="true" />
            <input
              type="text"
              name="q"
              autoComplete="off"
              aria-label={tx('Search skilled professionals')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tx('Search by name, trade, skill, NVQ level, or city…')}
              className="h-11 w-full rounded-xl border border-transparent bg-blu-warm pl-10 pr-4 text-sm text-blu-ink placeholder:text-blu-inkMuted transition-[border-color,background-color,box-shadow] duration-150 focus:border-blu-electric focus:bg-white focus:outline-none focus:ring-4 focus:ring-blu-electric/15"
            />
          </div>

          {!lockedDistrict && (
            <div className="hidden w-48 shrink-0 md:block">
              <BluSelect
                ariaLabel={tx('Quick district filter')}
                value={district}
                onChange={setDistrict}
                options={districtOptions}
                placeholder={tx('All 25 Districts')}
              />
            </div>
          )}

          <div className="flex shrink-0 gap-2">
            <Button
              type="submit"
              variant="charcoal"
              size="md"
              className="h-11 flex-1 rounded-xl px-5 text-sm sm:flex-none"
            >
              {tx('Search')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setMobileFiltersOpen(true)}
              className="h-11 rounded-xl px-3.5 lg:hidden"
            >
              <Filter className="h-4 w-4" />
              <span>{tx('Filters')}</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-md bg-blu-charcoal px-1.5 text-[11px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>
        </form>

        {/* Architectural Hairline Trade Tabs + Restrained Status Controls */}
        <div className="flex flex-col justify-between gap-3 border-t border-blu-border px-3.5 py-3 lg:flex-row lg:items-center lg:py-2.5">
          {!lockedCategorySlug && priorityTrades.length > 0 ? (
            <div
              role="tablist"
              aria-label={tx('Filter by trade category')}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 lg:-mb-2.5 lg:flex-nowrap lg:gap-5 lg:overflow-x-auto blu-no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={category === ''}
                onClick={() => setCategory('')}
                className={`relative shrink-0 whitespace-nowrap pb-2.5 pt-1 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric lg:pb-3 ${
                  category === ''
                    ? 'border-b-2 border-blu-ink text-blu-ink'
                    : 'border-b-2 border-transparent text-blu-inkMuted hover:text-blu-ink'
                }`}
              >
                {tx('All Trades')}
              </button>
              {priorityTrades.map((t) => {
                const active = category === t.slug;
                return (
                  <button
                    key={t.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(t.slug)}
                    className={`relative shrink-0 whitespace-nowrap pb-2.5 pt-1 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric lg:pb-3 ${
                      active
                        ? 'border-b-2 border-blu-ink text-blu-ink'
                        : 'border-b-2 border-transparent text-blu-inkMuted hover:text-blu-ink'
                    }`}
                  >
                    {tx(SHORT_TRADE_TAB_LABELS[t.slug]) || t.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {/* Crisp Monochrome Architectural Toggle Controls */}
          <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap lg:gap-1.5">
            <button
              type="button"
              onClick={() => setOpenToWork((v) => !v)}
              aria-pressed={openToWork}
              className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-xs font-semibold tracking-[-0.01em] transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                openToWork
                  ? 'border-blu-ink bg-blu-charcoal text-white'
                  : 'border-blu-borderStrong bg-white text-blu-ink hover:border-blu-ink'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-150 ${
                  openToWork ? 'bg-emerald-400 ring-2 ring-emerald-400/25' : 'bg-emerald-500'
                }`}
                aria-hidden="true"
              />
              {tx('Open to Work')}
            </button>

            <button
              type="button"
              onClick={() => setVerified((v) => (v ? '' : 'any'))}
              aria-pressed={Boolean(verified)}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold tracking-[-0.01em] transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                verified
                  ? 'border-blu-ink bg-blu-charcoal text-white'
                  : 'border-blu-borderStrong bg-white text-blu-ink hover:border-blu-ink'
              }`}
            >
              <ShieldCheck
                className={`h-3.5 w-3.5 ${verified ? 'text-blu-sky' : 'text-blu-electric'}`}
                aria-hidden="true"
              />
              {tx('Verified')}
            </button>

            <button
              type="button"
              onClick={() => setContractOnly((v) => !v)}
              aria-pressed={contractOnly}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold tracking-[-0.01em] transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                contractOnly
                  ? 'border-blu-ink bg-blu-charcoal text-white'
                  : 'border-blu-borderStrong bg-white text-blu-inkSecondary hover:border-blu-ink hover:text-blu-ink'
              }`}
            >
              {tx('Contract Ready')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Grid: Polished Filter Sidebar + Results */}
      <div className="grid gap-7 lg:grid-cols-12">
        <aside className="hidden rounded-2xl border border-blu-border bg-white p-6 lg:sticky lg:top-24 lg:col-span-3 lg:block lg:self-start">
          <div className="mb-5 flex items-center justify-between border-b border-blu-border pb-4">
            <h2 className="inline-flex items-center gap-2 type-meta text-blu-inkMuted">
              <SlidersHorizontal className="h-3.5 w-3.5 text-blu-ink" aria-hidden="true" />
              {tx('Refine Talent')}
            </h2>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-sm text-xs font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
              >
                {tx('Reset ({0})', [activeFilterCount])}
              </button>
            )}
          </div>
          {renderFilterForm()}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="mt-6 w-full rounded-lg"
          >
            {tx('Reset All Filters')}
          </Button>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          {/* Precision Results Header with Recessed Segmented Sort Control */}
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-blu-border bg-white px-4 py-2.5 sm:flex-row sm:items-center sm:px-5">
            <div className="text-sm font-medium text-blu-inkSecondary" role="status" aria-live="polite">
              {loading ? (
                <span>{tx('Refreshing verified directory…')}</span>
              ) : (
                <span className="tabular-nums">
                  {meta.total === 1 ? tx('1 published professional') : tx('{0} published professionals', [meta.total])}
                </span>
              )}
            </div>

            <div
              role="group"
              aria-label={tx('Sort professionals')}
              className="inline-flex flex-wrap items-center gap-0.5 rounded-lg border border-blu-border bg-blu-iceSubtle p-1"
            >
              {SORT_OPTIONS.map((opt) => {
                const active = sort === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSort(opt.value)}
                    className={`min-h-[32px] flex-1 rounded-md px-3 py-1 text-xs font-semibold transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 sm:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                      active
                        ? 'bg-white text-blu-ink shadow-[0_1px_2px_rgba(25,52,95,0.08)] ring-1 ring-blu-ink/[0.05]'
                        : 'text-blu-inkSecondary hover:text-blu-ink'
                    }`}
                  >
                    {tx(opt.label)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Removable Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1 text-xs font-semibold text-blu-ink transition-[border-color,transform] duration-150 hover:border-blu-ink active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5 text-blu-inkMuted" aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-sm px-2 py-1 text-xs font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
              >
                {tx('Clear all')}
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <TalentCardSkeleton key={idx} />
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2">
              {items.map((pro) => {
                const coverSrc = pro.featured_project_cover || pro.cover_url;
                const avatarSrc = pro.avatar_url ? resolveMediaUrl(pro.avatar_url) : null;
                return (
                  <Link
                    key={pro.slug}
                    href={`/in/${pro.slug}`}
                    className="blu-hover-lift group flex flex-col justify-between overflow-hidden rounded-panel border border-blu-border bg-blu-surface transition-[border-color,box-shadow] duration-150 hover:border-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                  >
                    <div>
                      {/* Subtle Visual Portfolio / Cover Strip */}
                      <div className="relative h-28 w-full overflow-hidden bg-blu-charcoal">
                        {coverSrc ? (
                          <img
                            src={resolveMediaUrl(coverSrc) || ''}
                            alt={tx('{0} field work', [pro.name])}
                            width={640}
                            height={224}
                            loading="lazy"
                            className="blu-img-zoom h-full w-full object-cover opacity-90"
                          />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-r from-blu-charcoal via-blu-charcoal2 to-blu-charcoal" />
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-blu-charcoal/60 to-transparent" />
                        {pro.open_to_work && (
                          <div className="absolute right-3 top-3">
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-blu-charcoal/80 px-2.5 py-1 text-[11px] font-semibold tracking-[-0.01em] text-white backdrop-blur-md">
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                                aria-hidden="true"
                              />
                              {tx('Open to Work')}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="px-6 pb-6 sm:px-7">
                        {/* Overlapping Crisp Portrait */}
                        <div className="-mt-9 flex items-end justify-between gap-3">
                          <div className="relative h-16 w-16 shrink-0">
                            {avatarSrc ? (
                              <img
                                src={avatarSrc}
                                alt={pro.name}
                                width={64}
                                height={64}
                                loading="lazy"
                                className="h-full w-full rounded-2xl border-4 border-white object-cover object-top shadow-sm ring-1 ring-blu-border"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center rounded-2xl border-4 border-white bg-blu-charcoal font-display text-base font-extrabold text-white shadow-sm">
                                {pro.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            {pro.verification.identity_verified && (
                              <span
                                title={tx('Identity Verified')}
                                className="absolute -bottom-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-blu-electric text-white"
                              >
                                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                              </span>
                            )}
                          </div>

                          {pro.highest_nvq_level && (
                            <Badge variant="neutral" className="mb-1">
                              {tx('NVQ {0}', [pro.highest_nvq_level])}
                            </Badge>
                          )}
                        </div>

                        <div className="mt-3.5">
                          <h3 className="type-title truncate text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                            {pro.name}
                          </h3>
                          <p className="mt-0.5 line-clamp-2 text-sm text-blu-inkSecondary">
                            {pro.headline || pro.primary_category?.name}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2.5 text-sm text-blu-inkSecondary">
                          {pro.primary_category && (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-blu-ink">
                              <Briefcase className="h-4 w-4 text-blu-inkMuted" aria-hidden="true" />
                              {pro.primary_category.name}
                            </span>
                          )}
                          {pro.district && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-4 w-4 text-blu-inkMuted" aria-hidden="true" />
                              {tx(pro.district)}
                            </span>
                          )}
                          {pro.years_experience > 0 && (
                            <span className="font-semibold text-blu-ink tabular-nums">
                              {tx('· {0} yrs', [pro.years_experience])}
                            </span>
                          )}
                        </div>

                        {/* Verification Badges */}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {pro.verification.identity_verified && (
                            <Badge variant="identity">
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              {tx('Identity Verified')}
                            </Badge>
                          )}
                          {pro.verification.qualification_verified && (
                            <Badge variant="qualification">{tx('Qualification Verified')}</Badge>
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
                    </div>

                    <div className="flex items-center justify-between border-t border-blu-border/70 px-6 py-4 text-sm sm:px-7">
                      <span className="tabular-nums text-blu-inkMuted">
                        {pro.projects_count === 1 ? tx('1 project') : tx('{0} projects', [pro.projects_count])}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-blu-electric">
                        {tx('View Profile')}
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title={tx('No published professionals match these filters yet')}
              description={tx('Try clearing a filter or broadening your district. Are you a skilled technician in this trade? Publish your verified Blu Profile for free.')}
              actions={
                <>
                  <Button variant="outline" onClick={clearFilters}>
                    {tx('Clear Filters')}
                  </Button>
                  <LinkButton href="/sign-up" variant="primary">
                    {tx('Create Free Profile')}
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
                {tx('Previous')}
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
                {tx('Next')}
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
        title={tx('Filter Directory')}
        subtitle={tx('Refine by trade, district, NVQ level, experience, and verification.')}
        footer={
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={clearFilters}
              className="flex-1"
            >
              {tx('Reset')}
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
              {tx('Show {0} Pros', [meta.total])}
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">{tx('Sort By')}</p>
            <div className="flex flex-wrap gap-2">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSort(opt.value)}
                  className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    sort === opt.value
                      ? 'bg-blu-charcoal text-white'
                      : 'border border-blu-border bg-blu-warm text-blu-inkSecondary'
                  }`}
                >
                  {tx(opt.label)}
                </button>
              ))}
            </div>
          </div>
          {renderFilterForm()}
        </div>
      </BottomSheet>
      <WorkerDisclaimer className="mt-8" />
    </div>
  );
}
