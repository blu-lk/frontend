'use client';

import { useCallback, useEffect, useState } from 'react';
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
  X,
} from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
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

  const renderFilterForm = () => (
    <div className="space-y-5">
      {!lockedCategorySlug && (
        <div>
          <label className="block text-xs font-semibold text-[#111318]">Profession / Trade</label>
          <select aria-label="Profession / Trade"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setSkill('');
            }}
            className="blu-input mt-1.5 text-xs"
          >
            <option value="">All Skilled Trades</option>
            <optgroup label="Priority Technical Trades">
              {taxonomies.categories
                .filter((c) => c.tier === 1)
                .map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="All Other Trades">
              {taxonomies.categories
                .filter((c) => c.tier > 1)
                .map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#111318]">Skill</label>
        <select aria-label="Skill"
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
          className="blu-input mt-1.5 text-xs"
        >
          <option value="">Any Skill</option>
          {visibleSkills.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#111318]">Specialization</label>
        <input
          type="text"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchResults(1)}
          placeholder="e.g. VRF, Hybrid Solar, EV"
          className="blu-input mt-1.5 text-xs"
        />
      </div>

      {!lockedDistrict && (
        <div>
          <label className="block text-xs font-semibold text-[#111318]">District</label>
          <select aria-label="District"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="blu-input mt-1.5 text-xs"
          >
            <option value="">All Sri Lanka (25 Districts)</option>
            {taxonomies.districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-xs font-semibold text-[#111318]">Min Experience</label>
          <select aria-label="Min Experience"
            value={minExp}
            onChange={(e) => setMinExp(e.target.value)}
            className="blu-input mt-1.5 text-xs"
          >
            <option value="">Any</option>
            <option value="1">1+ yrs</option>
            <option value="3">3+ yrs</option>
            <option value="5">5+ yrs</option>
            <option value="10">10+ yrs</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111318]">NVQ Level</label>
          <select aria-label="NVQ Level"
            value={nvqLevel}
            onChange={(e) => setNvqLevel(e.target.value)}
            className="blu-input mt-1.5 text-xs"
          >
            <option value="">Any</option>
            <option value="any">Has NVQ</option>
            {taxonomies.nvq_levels.map((n) => (
              <option key={n.code} value={n.code}>
                NVQ {n.code}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#111318]">Verification</label>
        <select aria-label="Verification"
          value={verified}
          onChange={(e) => setVerified(e.target.value)}
          className="blu-input mt-1.5 text-xs"
        >
          <option value="">All Published Profiles</option>
          <option value="any">Any Blu Verification</option>
          <option value="identity">Identity Verified (NIC + Selfie)</option>
          <option value="qualification">Qualification Verified (NVQ/Cert)</option>
        </select>
      </div>

      <div className="space-y-2 border-t border-[#E5E7EB] pt-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#111318]">
          <input
            type="checkbox"
            checked={openToWork}
            onChange={(e) => setOpenToWork(e.target.checked)}
            className="h-4 w-4 rounded accent-[#0055FF]"
          />
          Open to full-time work
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#111318]">
          <input
            type="checkbox"
            checked={contractOnly}
            onChange={(e) => setContractOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-[#0055FF]"
          />
          Available for contract projects
        </label>
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full rounded-full border border-[#D2D2D7] py-2 text-xs font-semibold text-[#525866] transition hover:border-[#111318] hover:text-[#111318]"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Search & Priority Trade Chips */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchResults(1);
          }}
          className="flex flex-col gap-2.5 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, trade, skill, or city..."
              className="blu-input pl-10"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort professionals"
            className="blu-input sm:w-44"
          >
            <option value="featured">Most Complete</option>
            <option value="experience">Most Experienced</option>
            <option value="newest">Recently Published</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-xl bg-[#111318] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0055FF]"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D2D2D7] px-4 py-2.5 text-sm font-semibold text-[#111318] lg:hidden"
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </form>

        {!lockedCategorySlug && priorityTrades.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                category === ''
                  ? 'bg-[#111318] text-white'
                  : 'bg-[#F7F6F2] text-[#525866] hover:text-[#111318]'
              }`}
            >
              All Trades
            </button>
            {priorityTrades.map((t) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => setCategory(t.slug)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  category === t.slug
                    ? 'bg-[#0055FF] text-white'
                    : 'bg-[#F7F6F2] text-[#525866] hover:text-[#111318]'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split Grid: Filters Sidebar + Results */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="hidden rounded-2xl border border-[#E5E7EB] bg-white p-5 lg:col-span-3 lg:block lg:self-start lg:sticky lg:top-24">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#525866]">
            Filter Directory
          </h2>
          {renderFilterForm()}
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-[#525866]">
            <span>
              {loading
                ? 'Searching verified directory...'
                : `${meta.total} published ${meta.total === 1 ? 'professional' : 'professionals'} found`}
            </span>
            <span className="hidden sm:inline">
              Page {meta.current_page} of {Math.max(1, meta.last_page)}
            </span>
          </div>

          {items.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((pro) => (
                <Link
                  key={pro.slug}
                  href={`/in/${pro.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5 transition hover:border-[#111318]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {pro.avatar_url ? (
                          <img
                            src={resolveMediaUrl(pro.avatar_url) || ''}
                            alt={pro.name}
                            className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-[#E5E7EB]"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#111318] font-display text-sm font-bold text-white">
                            {pro.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate font-display text-base font-bold text-[#111318] group-hover:text-[#0055FF]">
                              {pro.name}
                            </h3>
                            {pro.verification.identity_verified && (
                              <BadgeCheck
                                className="h-4 w-4 shrink-0 text-[#0055FF]"
                                aria-label="Identity Verified"
                              />
                            )}
                          </div>
                          <p className="text-xs text-[#525866] line-clamp-1">
                            {pro.headline || pro.primary_category?.name}
                          </p>
                        </div>
                      </div>
                      {pro.open_to_work && (
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Open to Work
                        </span>
                      )}
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-[#525866]">
                      {pro.primary_category && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#111318]">
                          <Briefcase className="h-3.5 w-3.5 text-[#6E6E73]" />
                          {pro.primary_category.name}
                        </span>
                      )}
                      {pro.district && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#6E6E73]" />
                          {pro.district}
                        </span>
                      )}
                      {pro.years_experience > 0 && <span>· {pro.years_experience} yrs</span>}
                    </div>

                    {/* Verification & NVQ Badges */}
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                      {pro.verification.identity_verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0055FF]/10 px-2.5 py-0.5 font-semibold text-[#0055FF]">
                          <ShieldCheck className="h-3 w-3" />
                          Identity Verified
                        </span>
                      )}
                      {pro.verification.qualification_verified && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                          Qualification Verified
                        </span>
                      )}
                      {pro.highest_nvq_level && (
                        <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 font-semibold text-[#111318]">
                          NVQ {pro.highest_nvq_level}
                        </span>
                      )}
                    </div>

                    {pro.skills.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {pro.skills.slice(0, 4).map((s) => (
                          <span
                            key={s.slug}
                            className="rounded-lg bg-[#F7F6F2] px-2 py-0.5 text-[11px] font-medium text-[#525866]"
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#F0F0F2] pt-3 text-xs">
                    <span className="text-[#6E6E73]">
                      {pro.projects_count} portfolio {pro.projects_count === 1 ? 'project' : 'projects'}
                    </span>
                    <span className="font-semibold text-[#0055FF]">View Profile</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-10 text-center">
              <h3 className="font-display text-lg font-bold text-[#111318]">
                No published professionals match these filters yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#525866]">
                Try clearing a filter or broadening your district. Are you a skilled technician in
                this trade? Publish your verified Blu Profile for free.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={clearFilters} className="blu-btn-outline">
                  Clear Filters
                </button>
                <Link href="/sign-up" className="blu-btn-primary">
                  Create Free Profile
                </Link>
              </div>
            </div>
          )}

          {/* Pagination */}
          {meta.last_page > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => fetchResults(page - 1)}
                className="inline-flex items-center gap-1 rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-semibold text-[#111318] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <span className="px-3 text-xs font-semibold text-[#525866]">
                {page} / {meta.last_page}
              </span>
              <button
                type="button"
                disabled={page >= meta.last_page || loading}
                onClick={() => fetchResults(page + 1)}
                className="inline-flex items-center gap-1 rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-semibold text-[#111318] disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 lg:hidden">
          <div className="h-full w-full max-w-sm overflow-y-auto bg-white p-6">
            <div className="mb-5 flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 className="font-display text-lg font-bold text-[#111318]">Filter Directory</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-full bg-[#F5F5F7] p-2 text-[#111318]"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderFilterForm()}
            <button
              type="button"
              onClick={() => {
                fetchResults(1);
                setMobileFiltersOpen(false);
              }}
              className="mt-5 w-full rounded-full bg-[#0055FF] py-3 text-sm font-semibold text-white"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
