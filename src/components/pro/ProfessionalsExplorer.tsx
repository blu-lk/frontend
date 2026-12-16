'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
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
    }, 200);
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
  const selectedSkillObj = taxonomies.skills.find((s) => s.slug === skill);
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
      { value: '', label: 'All 25 Districts' },
      ...taxonomies.districts.map((d) => ({ value: d, label: d })),
    ],
    [taxonomies.districts]
  );

  const verifiedOptions: BluSelectOption[] = [
    { value: '', label: 'All Published Profiles' },
    { value: 'any', label: 'Any Blu Verification' },
    { value: 'identity', label: 'Identity Verified (NIC + Selfie)' },
    { value: 'qualification', label: 'Qualification Verified (NVQ/Cert)' },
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
    activeChips.push({ key: 'minExp', label: `${minExp}+ yrs exp`, clear: () => setMinExp('') });
  }
  if (nvqLevel) {
    activeChips.push({
      key: 'nvq',
      label: nvqLevel === 'any' ? 'Has NVQ' : `NVQ ${nvqLevel}`,
      clear: () => setNvqLevel(''),
    });
  }
  if (verified) {
    activeChips.push({
      key: 'verified',
      label:
        verified === 'identity'
          ? 'Identity Verified'
          : verified === 'qualification'
            ? 'Qualification Verified'
            : 'Blu Verified',
      clear: () => setVerified(''),
    });
  }
  if (openToWork) {
    activeChips.push({ key: 'openToWork', label: 'Open to Work', clear: () => setOpenToWork(false) });
  }
  if (contractOnly) {
    activeChips.push({
      key: 'contract',
      label: 'Contract Ready',
      clear: () => setContractOnly(false),
    });
  }
  if (specialization.trim()) {
    activeChips.push({
      key: 'spec',
      label: `Spec: ${specialization.trim()}`,
      clear: () => setSpecialization(''),
    });
  }

  const renderFilterForm = () => (
    <div className="space-y-6">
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

      {!lockedDistrict && (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-blu-ink">District</label>
          <BluSelect
            ariaLabel="District"
            value={district}
            onChange={setDistrict}
            options={districtOptions}
            placeholder="All 25 Districts"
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

      {/* Tactile One-Tap Experience Pills */}
      <div>
        <p className="mb-2 text-sm font-semibold text-blu-ink">Minimum Experience</p>
        <div className="flex flex-wrap gap-1.5">
          {EXP_PILLS.map((opt) => (
            <button
              key={opt.value || 'any'}
              type="button"
              onClick={() => setMinExp(opt.value)}
              className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                minExp === opt.value
                  ? 'bg-blu-charcoal text-white'
                  : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tactile One-Tap NVQ Level Pills */}
      <div>
        <p className="mb-2 text-sm font-semibold text-blu-ink">NVQ Qualification</p>
        <div className="flex flex-wrap gap-1.5">
          {[
            { value: '', label: 'Any' },
            { value: 'any', label: 'Has NVQ' },
            ...taxonomies.nvq_levels.slice(0, 6).map((n) => ({ value: n.code, label: `NVQ ${n.code}` })),
          ].map((opt) => (
            <button
              key={opt.value || 'any-nvq'}
              type="button"
              onClick={() => setNvqLevel(opt.value)}
              className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                nvqLevel === opt.value
                  ? 'bg-blu-electric text-white'
                  : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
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

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-blu-ink">Specialization</label>
        <input
          type="text"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchResults(1)}
          placeholder="e.g. VRF, Hybrid Solar, EV"
          aria-label="Filter by technical specialization"
          className="blu-input"
        />
      </div>

      <div className="space-y-2 border-t border-blu-border pt-4">
        <label className="flex min-h-[42px] cursor-pointer items-center gap-3 text-sm font-semibold text-blu-ink">
          <input
            type="checkbox"
            checked={openToWork}
            onChange={(e) => setOpenToWork(e.target.checked)}
            className="h-4 w-4 rounded accent-blu-electric"
          />
          Open to full-time work
        </label>
        <label className="flex min-h-[42px] cursor-pointer items-center gap-3 text-sm font-semibold text-blu-ink">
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
    <div className="space-y-6">
      {/* Polished Command Search & Quick Filter Ribbon */}
      <div className="rounded-panel border border-blu-border bg-blu-surface p-4 shadow-blu-soft sm:p-5">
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
              aria-label="Search skilled professionals"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, trade, skill, NVQ, or city..."
              className="blu-input pl-11"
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

        {/* One-Tap Quick Toggles & Trade Filter Strip */}
        <div className="mt-4 flex flex-col gap-3 border-t border-blu-border/70 pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1 blu-no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={() => setOpenToWork((v) => !v)}
              aria-pressed={openToWork}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                openToWork
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-emerald-200 bg-blu-verifiedTint text-emerald-800 hover:border-emerald-500'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${openToWork ? 'bg-white' : 'bg-emerald-500'}`}
              />
              Open to Work
            </button>

            <button
              type="button"
              onClick={() => setVerified((v) => (v ? '' : 'any'))}
              aria-pressed={Boolean(verified)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                verified
                  ? 'border-blu-electric bg-blu-electric text-white shadow-sm'
                  : 'border-blu-electric/25 bg-blu-electricTint text-blu-electric hover:border-blu-electric'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Pros
            </button>

            <button
              type="button"
              onClick={() => setContractOnly((v) => !v)}
              aria-pressed={contractOnly}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                contractOnly
                  ? 'border-blu-charcoal bg-blu-charcoal text-white'
                  : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
              }`}
            >
              Contract Ready
            </button>

            {!lockedCategorySlug && priorityTrades.length > 0 && (
              <>
                <span className="mx-1 hidden h-6 w-px self-center bg-blu-border sm:inline-block" />
                <button
                  type="button"
                  onClick={() => setCategory('')}
                  className={`min-h-[40px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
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
                    className={`min-h-[40px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      category === t.slug
                        ? 'bg-blu-electric text-white'
                        : 'bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Grid: Polished Filter Sidebar + Results */}
      <div className="grid gap-7 lg:grid-cols-12">
        <aside className="hidden rounded-panel border border-blu-border bg-blu-surface p-6 shadow-blu-soft lg:sticky lg:top-24 lg:col-span-3 lg:block lg:self-start">
          <div className="mb-5 flex items-center justify-between border-b border-blu-border pb-4">
            <h2 className="inline-flex items-center gap-2 type-meta text-blu-inkMuted">
              <SlidersHorizontal className="h-3.5 w-3.5 text-blu-electric" />
              Refine Talent
            </h2>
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
            Reset All Filters
          </Button>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          {/* Polished Results Header with Segmented Sort Switcher */}
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-card border border-blu-border bg-blu-surface px-4 py-3 sm:flex-row sm:items-center sm:px-5">
            <div className="text-sm font-medium text-blu-inkSecondary">
              {loading ? (
                <span>Refreshing verified directory...</span>
              ) : (
                <span>
                  <strong className="font-bold text-blu-ink tabular-nums">{meta.total}</strong>{' '}
                  published {meta.total === 1 ? 'professional' : 'professionals'}
                </span>
              )}
            </div>

            {/* Crisp Segmented Sort Switcher ("Most Complete" | "Most Experienced" | "Recently Published") */}
            <div
              role="group"
              aria-label="Sort professionals"
              className="flex flex-wrap items-center gap-1 rounded-full border border-blu-border bg-blu-warm p-1"
            >
              {SORT_OPTIONS.map((opt) => {
                const active = sort === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSort(opt.value)}
                    className={`min-h-[36px] flex-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                      active
                        ? 'bg-blu-charcoal text-white shadow-sm'
                        : 'text-blu-inkSecondary hover:text-blu-ink'
                    }`}
                  >
                    {opt.label}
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
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-blu-borderStrong bg-blu-surface px-3 py-1 text-xs font-semibold text-blu-ink transition hover:border-blu-charcoal"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5 text-blu-inkMuted" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="px-2 py-1 text-xs font-semibold text-blu-electric hover:underline"
              >
                Clear all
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
                    className="group flex flex-col justify-between overflow-hidden rounded-panel border border-blu-border bg-blu-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-blu-charcoal hover:shadow-blu-soft"
                  >
                    <div>
                      {/* Subtle Visual Portfolio / Cover Strip */}
                      <div className="relative h-28 w-full overflow-hidden bg-blu-charcoal">
                        {coverSrc ? (
                          <img
                            src={resolveMediaUrl(coverSrc) || ''}
                            alt={`${pro.name} field work`}
                            className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-r from-blu-charcoal via-blu-charcoal2 to-blu-charcoal" />
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-blu-charcoal/55 to-transparent" />
                        {pro.open_to_work && (
                          <div className="absolute right-3.5 top-3">
                            <Badge variant="openToWork">Open to Work</Badge>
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
                                className="h-full w-full rounded-2xl border-4 border-white object-cover object-top shadow-sm ring-1 ring-blu-border"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center rounded-2xl border-4 border-white bg-blu-charcoal font-display text-base font-extrabold text-white shadow-sm">
                                {pro.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            {pro.verification.identity_verified && (
                              <span
                                title="Identity Verified"
                                className="absolute -bottom-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-blu-electric text-white"
                              >
                                <BadgeCheck className="h-3 w-3" />
                              </span>
                            )}
                          </div>

                          {pro.highest_nvq_level && (
                            <Badge variant="neutral" className="mb-1">
                              NVQ {pro.highest_nvq_level}
                            </Badge>
                          )}
                        </div>

                        <div className="mt-3.5">
                          <h3 className="type-title truncate text-blu-ink group-hover:text-blu-electric">
                            {pro.name}
                          </h3>
                          <p className="mt-0.5 line-clamp-2 text-sm text-blu-inkSecondary">
                            {pro.headline || pro.primary_category?.name}
                          </p>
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
                            <span className="font-semibold text-blu-ink tabular-nums">
                              · {pro.years_experience} yrs
                            </span>
                          )}
                        </div>

                        {/* Verification Badges */}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {pro.verification.identity_verified && (
                            <Badge variant="identity">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Identity Verified
                            </Badge>
                          )}
                          {pro.verification.qualification_verified && (
                            <Badge variant="qualification">Qualification Verified</Badge>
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
                      <span className="text-blu-inkMuted">
                        {pro.projects_count} portfolio{' '}
                        {pro.projects_count === 1 ? 'project' : 'projects'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-blu-electric">
                        View Profile
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                );
              })}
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
        subtitle="Refine by trade, district, NVQ level, experience, and verification."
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
              Show {meta.total} Pros
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">Sort By</p>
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
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          {renderFilterForm()}
        </div>
      </BottomSheet>
    </div>
  );
}
