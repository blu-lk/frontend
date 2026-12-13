'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, Search, SlidersHorizontal, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { BluCategory, BluService } from '@/types/blu';
import { ServiceCard } from './ServiceCard';

interface Props {
  initialCategories: BluCategory[];
  initialServices: BluService[];
  initialTotal: number;
  initialTotalPages: number;
}

const BUDGET_PRESETS = [
  { label: 'Any budget', min: '', max: '' },
  { label: 'Under LKR 5,000', min: '', max: '5000' },
  { label: 'LKR 5,000 to 10,000', min: '5000', max: '10000' },
  { label: 'LKR 10,000+', min: '10000', max: '' },
];

export function ServicesExplorer({
  initialCategories,
  initialServices,
  initialTotal,
  initialTotalPages,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCats, setSelectedCats] = useState<string[]>(() => {
    const raw = searchParams.get('category_id');
    return raw ? raw.split(',').filter(Boolean) : [];
  });
  const [minPrice, setMinPrice] = useState(searchParams.get('min') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [services, setServices] = useState<BluService[]>(initialServices);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [totalItems, setTotalItems] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const firstRender = useRef(true);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('per_page', '12');
      params.set('page', String(page));
      params.set('sort', sort);
      if (search.trim()) params.set('search', search.trim());
      if (selectedCats.length > 0) params.set('category_id', selectedCats.join(','));
      if (minPrice) params.set('is_price_min', minPrice);
      if (maxPrice) params.set('is_price_max', maxPrice);

      const res = await apiFetch<{
        data: BluService[];
        pagination?: { totalPages?: number; total_items?: number };
      }>(`/api/web/services?${params.toString()}`, { token: null });

      setServices(res.data || []);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotalItems(res.pagination?.total_items ?? (res.data?.length || 0));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load services right now.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedCats, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    const hasInitialUrlFilters = Boolean(
      searchParams.get('search') ||
        searchParams.get('category_id') ||
        searchParams.get('min') ||
        searchParams.get('max') ||
        searchParams.get('page')
    );
    if (firstRender.current) {
      firstRender.current = false;
      if (!hasInitialUrlFilters && initialServices.length > 0) return;
    }
    const timer = setTimeout(() => {
      fetchServices();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchServices, initialServices.length, searchParams]);

  function toggleCategory(id: string) {
    setPage(1);
    setSelectedCats((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function clearAll() {
    setSearch('');
    setSelectedCats([]);
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setPage(1);
    router.replace('/services', { scroll: false });
  }

  const hasFilters = Boolean(search || selectedCats.length > 0 || minPrice || maxPrice);

  return (
    <div className="bg-white">
      {/* Architectural Catalogue Masthead on Warm White */}
      <div className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-12 lg:py-16">
        <div className="blu-container">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0055FF]">
                Blu Catalogue
              </p>
              <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-[#111318] sm:text-5xl">
                Explore home services.
              </h1>
              <p className="mt-2 text-sm font-medium text-[#525866] tabular-nums">
                {loading
                  ? 'Updating catalogue...'
                  : `${totalItems} services available across ${initialCategories.length} trades in Sri Lanka`}
              </p>
            </div>

            {/* Clean Search + Sort Controls */}
            <div className="flex w-full max-w-2xl flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search AC care, electrical, plumbing, cleaning..."
                  className="blu-input pl-11"
                />
              </div>

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort services"
                className="blu-input sm:w-52 font-medium"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Sort: Newest</option>
              </select>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="blu-btn-outline lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters {selectedCats.length > 0 ? `(${selectedCats.length})` : ''}
              </button>
            </div>
          </div>

          {/* Architectural Category Strip */}
          <div className="blu-no-scrollbar mt-8 flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCats([]);
                setPage(1);
              }}
              className={`shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                selectedCats.length === 0
                  ? 'bg-[#111318] text-white'
                  : 'border border-[#E5E7EB] bg-white text-[#3A3F4B] hover:border-[#111318]'
              }`}
            >
              All Trades
            </button>
            {initialCategories.map((cat) => {
              const active = selectedCats.includes(String(cat.id));
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(String(cat.id))}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#0055FF] text-white'
                      : 'border border-[#E5E7EB] bg-white text-[#3A3F4B] hover:border-[#111318]'
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                  {cat.name.replace(/^Blu\s+/i, '')}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content: Sticky Architectural Filter Rail + Unique Editorial Cards */}
      <div className="blu-container py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <aside className={`lg:col-span-3 ${mobileFiltersOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="sticky top-24 space-y-6 rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-6">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#111318]">
                  Refine Catalogue
                </h2>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0055FF] hover:underline"
                  >
                    <X className="h-3.5 w-3.5" /> Reset
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
                  Trades (Multi-select)
                </h3>
                <div className="mt-3 space-y-1">
                  {initialCategories.map((cat) => {
                    const checked = selectedCats.includes(String(cat.id));
                    return (
                      <label
                        key={cat.id}
                        className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                          checked
                            ? 'bg-white font-semibold text-[#0055FF] shadow-sm'
                            : 'text-[#3A3F4B] hover:bg-white/70'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCategory(String(cat.id))}
                            className="h-4 w-4 rounded accent-[#0055FF]"
                          />
                          <span className="truncate">{cat.name.replace(/^Blu\s+/i, '')}</span>
                        </span>
                        {typeof cat.services === 'number' && (
                          <span className="text-xs text-[#6B7280] tabular-nums">{cat.services}</span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#E5E7EB] pt-5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
                  LKR Budget Range
                </h3>
                <div className="mt-3 grid gap-1.5">
                  {BUDGET_PRESETS.map((b) => {
                    const active = minPrice === b.min && maxPrice === b.max;
                    return (
                      <button
                        key={b.label}
                        type="button"
                        onClick={() => {
                          setMinPrice(b.min);
                          setMaxPrice(b.max);
                          setPage(1);
                        }}
                        className={`rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                          active
                            ? 'bg-[#111318] text-white'
                            : 'bg-white text-[#3A3F4B] hover:border-[#111318]'
                        }`}
                      >
                        {b.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Min LKR"
                    className="blu-input !py-2 !px-3 !text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Max LKR"
                    className="blu-input !py-2 !px-3 !text-xs"
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Service Results */}
          <div className="lg:col-span-9">
            {error && (
              <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="animate-pulse rounded-2xl border border-[#E5E7EB] p-4">
                    <div className="aspect-[4/3] rounded-xl bg-[#F3F4F6]" />
                    <div className="mt-4 h-5 w-3/4 rounded bg-[#F3F4F6]" />
                    <div className="mt-2 h-4 w-1/2 rounded bg-[#F3F4F6]" />
                  </div>
                ))}
              </div>
            ) : services.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-14 text-center">
                <p className="font-display text-lg font-semibold text-[#111318]">
                  No services match those filters
                </p>
                <p className="mt-2 text-sm text-[#525866]">
                  Try selecting additional trades or widening your LKR budget range.
                </p>
                <button onClick={clearAll} className="blu-btn-primary mt-6">
                  Reset all filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
                  {services.map((service, idx) => (
                    <ServiceCard key={service.id} service={service} index={idx} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-14 flex items-center justify-center gap-3">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="blu-btn-outline !py-2.5 !px-5"
                    >
                      Previous
                    </button>
                    <span className="px-3 text-xs font-semibold uppercase tracking-wider text-[#111318] tabular-nums">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="blu-btn-outline !py-2.5 !px-5"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
