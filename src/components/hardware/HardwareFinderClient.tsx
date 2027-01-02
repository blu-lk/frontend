'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import {
  ArrowRight,
  Cable,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Flame,
  Globe,
  Hammer,
  MapPin,
  MessageCircle,
  Navigation,
  Paintbrush,
  Phone,
  RotateCcw,
  Search,
  Send,
  Star,
  Store,
  Sun,
  Wind,
  Wrench,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getSriLankanPhoneError } from '@/lib/phone';
import { BluSelect, type BluSelectOption } from '@/components/ui/BluSelect';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  findDistrictBySlugOrName,
  findHardwareCategory,
  HARDWARE_CATEGORIES,
  SRI_LANKA_DISTRICTS_GEO,
} from '@/lib/hardware-data';

const CATEGORY_ICONS: Record<string, typeof Store> = {
  all: Store,
  electrical: Cable,
  plumbing: Droplets,
  hvac: Wind,
  solar: Sun,
  tools: Wrench,
  paint: Paintbrush,
  carpentry: Hammer,
  welding: Flame,
};

interface BackendHardwareStore {
  id: number;
  slug: string;
  name: string;
  district: string;
  area?: string | null;
  address: string;
  phone?: string | null;
  whatsapp?: string | null;
  categories?: string[];
  maps_url?: string | null;
  website?: string | null;
  opening_hours?: string | null;
  notes?: string | null;
  source?: string;
  is_featured?: boolean;
  verified?: boolean;
}

interface FilterFacet {
  name: string;
  count: number;
}

interface HardwareApiResponse {
  status: boolean;
  data?: BackendHardwareStore[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  filters?: {
    districts?: FilterFacet[];
    areas?: FilterFacet[];
  };
}

export function HardwareFinderClient({
  initialDistrict = '',
}: {
  initialDistrict?: string;
}) {
  const tx = useT();
  const normalizedInitial = initialDistrict
    ? findDistrictBySlugOrName(initialDistrict)?.name || ''
    : '';

  const [district, setDistrict] = useState(normalizedInitial);
  const [area, setArea] = useState('');
  const [category, setCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [submittedKeyword, setSubmittedKeyword] = useState('');
  const [hasPhoneOnly, setHasPhoneOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [page, setPage] = useState(1);

  // Backend-driven store directory state
  const [stores, setStores] = useState<BackendHardwareStore[]>([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 24, total: 0 });
  const [districtFacets, setDistrictFacets] = useState<FilterFacet[]>([]);
  const [areaFacets, setAreaFacets] = useState<FilterFacet[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const resultsRef = useRef<HTMLDivElement | null>(null);

  // Inline "List Your Hardware Store" submission form -> sends straight to Blu Admin queue
  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeEmail, setStoreEmail] = useState('');
  const [storeDistrict, setStoreDistrict] = useState(normalizedInitial || 'Colombo');
  const [storeArea, setStoreArea] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [storeMapsLink, setStoreMapsLink] = useState('');
  const [storeNotes, setStoreNotes] = useState('');
  const [storeCategories, setStoreCategories] = useState<string[]>(['electrical']);
  const [listingSubmitting, setListingSubmitting] = useState(false);
  const [listingSuccess, setListingSuccess] = useState(false);
  const [listingError, setListingError] = useState('');

  const districtCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of districtFacets) {
      map.set(d.name.toLowerCase(), d.count);
    }
    return map;
  }, [districtFacets]);

  const districtOptions: BluSelectOption[] = useMemo(
    () => [
      { value: '', label: tx('All 25 Districts') },
      ...SRI_LANKA_DISTRICTS_GEO.map((d) => {
        const cnt = districtCountMap.get(d.name.toLowerCase());
        return {
          value: d.name,
          label: cnt ? `${tx(d.name)} (${cnt})` : tx('{0} District', [tx(d.name)]),
        };
      }),
    ],
    [districtCountMap, tx]
  );

  const areaOptions: BluSelectOption[] = useMemo(
    () => [
      {
        value: '',
        label: district ? tx('All Towns / Areas in {0}', [district]) : tx('All Towns / Sub-Areas'),
      },
      ...areaFacets.map((a) => ({
        value: a.name,
        label: `${a.name} (${a.count})`,
      })),
    ],
    [areaFacets, district, tx]
  );

  const formDistrictOptions: BluSelectOption[] = useMemo(
    () =>
      SRI_LANKA_DISTRICTS_GEO.map((d) => ({
        value: d.name,
        label: tx('{0} District', [tx(d.name)]),
      })),
    [tx]
  );

  const activeCategory = findHardwareCategory(category);
  const activeDistrictMeta = district ? findDistrictBySlugOrName(district) : null;

  const fetchBackendStores = useCallback(
    async (targetPage = 1) => {
      setLoading(true);
      setFetchError('');
      try {
        const qs = new URLSearchParams();
        if (district) qs.set('district', district);
        if (area) qs.set('area', area);
        if (category && category !== 'all') qs.set('category', category);
        if (submittedKeyword.trim()) qs.set('q', submittedKeyword.trim());
        if (hasPhoneOnly) qs.set('has_phone', '1');
        if (featuredOnly) qs.set('featured', '1');
        qs.set('page', String(targetPage));
        qs.set('per_page', '24');

        const res = await apiFetch<HardwareApiResponse>(
          `/api/v1/hardware-stores?${qs.toString()}`,
          { token: null, cache: 'no-store' }
        );
        setStores(res.data || []);
        setMeta(res.meta || { current_page: 1, last_page: 1, per_page: 24, total: 0 });
        if (res.filters?.districts) setDistrictFacets(res.filters.districts);
        if (res.filters?.areas) setAreaFacets(res.filters.areas);
        setPage(targetPage);
      } catch (err) {
        setFetchError(
          err instanceof Error
            ? err.message
            : tx('Unable to load hardware stores from Blu right now.')
        );
      } finally {
        setLoading(false);
      }
    },
    [district, area, category, submittedKeyword, hasPhoneOnly, featuredOnly, tx]
  );

  useEffect(() => {
    fetchBackendStores(1);
  }, [fetchBackendStores]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittedKeyword(keyword.trim());
  }

  function handleDistrictChange(nextDistrict: string) {
    setDistrict(nextDistrict);
    setArea('');
    if (nextDistrict) setStoreDistrict(nextDistrict);
  }

  function handleCategorySelect(nextCatId: string) {
    setCategory(nextCatId);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function clearAllFilters() {
    setDistrict(normalizedInitial);
    setArea('');
    setCategory('all');
    setKeyword('');
    setSubmittedKeyword('');
    setHasPhoneOnly(false);
    setFeaturedOnly(false);
  }

  const hasActiveFilters = Boolean(
    (district && district !== normalizedInitial) ||
      area ||
      category !== 'all' ||
      submittedKeyword ||
      hasPhoneOnly ||
      featuredOnly
  );

  function toggleStoreCategory(catId: string) {
    setStoreCategories((prev) =>
      prev.includes(catId) ? prev.filter((x) => x !== catId) : [...prev, catId]
    );
  }

  async function handleSubmitStoreListing(e: React.FormEvent) {
    e.preventDefault();
    const phoneErr = getSriLankanPhoneError(storePhone);
    if (phoneErr) {
      setListingError(phoneErr);
      return;
    }
    setListingSubmitting(true);
    setListingError('');
    setListingSuccess(false);

    try {
      await apiFetch('/api/v1/hardware-stores/submit', {
        method: 'POST',
        token: null,
        body: JSON.stringify({
          name: storeName.trim(),
          contact_name: ownerName.trim(),
          phone: storePhone.trim(),
          whatsapp: storePhone.trim(),
          email: storeEmail.trim() || null,
          district: storeDistrict,
          area: storeArea.trim() || null,
          address: storeAddress.trim(),
          categories: storeCategories.length > 0 ? storeCategories : ['general'],
          maps_url: storeMapsLink.trim() || null,
          notes: storeNotes.trim() || null,
        }),
      });
      setListingSuccess(true);
      setStoreName('');
      setOwnerName('');
      setStorePhone('');
      setStoreEmail('');
      setStoreArea('');
      setStoreAddress('');
      setStoreMapsLink('');
      setStoreNotes('');
    } catch (err) {
      setListingError(
        err instanceof Error
          ? err.message
          : tx('Unable to submit your store details right now. You can also send them via WhatsApp below.')
      );
    } finally {
      setListingSubmitting(false);
    }
  }

  const supportWhatsAppHref = `https://wa.me/94777934540?text=${encodeURIComponent(
    [
      'Hi Blu Support, I would like to list my hardware store on Blu:',
      storeName.trim() ? `Store: ${storeName.trim()}` : 'Store: ',
      tx('District: {0}', [storeDistrict]),
      storeArea.trim() ? `Town / Area: ${storeArea.trim()}` : null,
      storeAddress.trim() ? `Address: ${storeAddress.trim()}` : 'Address: ',
      storeCategories.length > 0 ? `Categories: ${storeCategories.join(', ')}` : null,
      storePhone.trim() ? `Phone: ${storePhone.trim()}` : null,
      storeMapsLink.trim() ? `Maps: ${storeMapsLink.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n')
  )}`;

  return (
    <div className="space-y-10">
      {/* Backend-Driven Search, District, Sub-Area & Category Filter Console */}
      <section className="blu-bento-card p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-blu-border pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="blu-eyebrow">{tx('Blu Hardware & Trade Supply Directory')}</p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-blu-ink sm:text-2xl">
              {district
                ? area
                  ? tx('Hardware Stores in {0}, {1}', [area, district])
                  : tx('Hardware Stores in {0} District', [district])
                : tx('Search Verified Hardware & Trade Suppliers Across Sri Lanka')}
            </h2>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 self-start rounded-full border border-blu-border bg-blu-warm px-3.5 py-2 text-xs font-semibold text-blu-inkSecondary transition-[border-color,color,transform] duration-150 hover:border-blu-charcoal hover:text-blu-ink active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Reset Filters')}
            </button>
          )}
        </div>

        {/* Search + District + Sub-Area (Town) Filters */}
        <form onSubmit={handleSearchSubmit} className="mt-5 grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" aria-hidden="true" />
            <input
              type="text"
              name="q"
              autoComplete="off"
              aria-label={tx('Search store name, brand, or street')}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={tx('Store name, brand, or street…')}
              className="blu-input pl-11"
            />
          </div>

          <div className="md:col-span-3">
            <BluSelect
              ariaLabel={tx('Filter by Sri Lankan district')}
              value={district}
              onChange={handleDistrictChange}
              options={districtOptions}
              placeholder={tx('All 25 Districts')}
            />
          </div>

          <div className="md:col-span-3">
            <BluSelect
              ariaLabel={tx('Filter by town or sub-area')}
              value={area}
              onChange={setArea}
              options={areaOptions}
              placeholder={district ? tx('All Areas in {0}', [tx(district)]) : tx('All Towns / Areas')}
            />
          </div>

          <Button type="submit" variant="primary" size="md" className="md:col-span-2">
            <Search className="h-4 w-4" />
            {tx('Filter')}
          </Button>
        </form>

        {/* Sub-Area Quick Chips when District has Towns */}
        {areaFacets.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-blu-inkMuted">
              {district ? tx('{0} Areas:', [tx(district)]) : tx('Popular Towns:')}
            </span>
            <button
              type="button"
              aria-pressed={area === ''}
              onClick={() => setArea('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                area === ''
                  ? 'bg-blu-charcoal text-white'
                  : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
              }`}
            >
              {tx('All')}
            </button>
            {areaFacets.slice(0, 12).map((a) => {
              const active = area.toLowerCase() === a.name.toLowerCase();
              return (
                <button
                  key={a.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setArea(active ? '' : a.name)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                    active
                      ? 'bg-blu-electric text-white'
                      : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
                  }`}
                >
                  {a.name}{' '}
                  <span className={`tabular-nums ${active ? 'text-white/80' : 'text-blu-inkMuted'}`}>
                    ({a.count})
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 9 Trade Supply Category Filter Tiles */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HARDWARE_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || Store;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                aria-pressed={active}
                className={`flex items-start gap-3.5 rounded-card border p-4 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.985] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                  active
                    ? 'border-blu-electric bg-blu-electricTint/65 shadow-sm'
                    : 'border-blu-border bg-blu-warm/60 hover:border-blu-charcoal hover:bg-blu-surface'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control transition-colors duration-150 ${
                    active ? 'bg-blu-electric text-white' : 'bg-blu-charcoal text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-extrabold text-blu-ink">{tx(cat.label)}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-blu-inkSecondary">
                    {tx(cat.items)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Full-Width Backend Hardware Stores Directory */}
      <div ref={resultsRef}>
        <section className="space-y-5">
          {/* Result Summary + Result Filter Toggles */}
          <div className="blu-bento-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="blu-eyebrow">
                {tx(activeCategory.label)}
                {district ? ` · ${tx(district)}` : ` · ${tx('All Sri Lanka')}`}
                {area ? ` · ${area}` : ''}
              </p>
              <h2 className="mt-1 font-display text-xl font-extrabold tabular-nums text-blu-ink sm:text-2xl" role="status" aria-live="polite">
                {loading
                  ? tx('Loading hardware directory…')
                  : `${meta.total} ${meta.total === 1 ? tx('approved store') : tx('approved stores')}`}
              </h2>
              {activeDistrictMeta && (
                <p className="mt-0.5 text-xs text-blu-inkSecondary">
                  {tx('Key hubs in {0}: {1}', [activeDistrictMeta.name, activeDistrictMeta.hubHint])}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <button
                type="button"
                aria-pressed={featuredOnly}
                onClick={() => setFeaturedOnly((v) => !v)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 transition ${
                  featuredOnly
                    ? 'border-blu-electric bg-blu-electric text-white'
                    : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${featuredOnly ? 'fill-white' : ''}`} />
                {tx('Featured Partners')}
              </button>
              <button
                type="button"
                aria-pressed={hasPhoneOnly}
                onClick={() => setHasPhoneOnly((v) => !v)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 transition ${
                  hasPhoneOnly
                    ? 'border-blu-charcoal bg-blu-charcoal text-white'
                    : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
                }`}
              >
                <Phone className="h-3.5 w-3.5" />
                {tx('With Phone')}
              </button>
              <a
                href="#list-hardware-store"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-blu-electric px-4 py-1.5 text-white transition hover:bg-blu-electricHover"
              >
                {tx('List Your Store')}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Store Cards Grid */}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse rounded-panel border border-blu-border bg-blu-surface p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-24 rounded-full bg-blu-warm" />
                    <div className="h-4 w-20 rounded bg-blu-warm" />
                  </div>
                  <div className="mt-4 h-5 w-3/4 rounded bg-blu-warm" />
                  <div className="mt-2.5 h-4 w-full rounded bg-blu-warm" />
                  <div className="mt-6 flex gap-2 border-t border-blu-border/60 pt-4">
                    <div className="h-8 w-24 rounded-full bg-blu-warm" />
                    <div className="h-8 w-24 rounded-full bg-blu-warm" />
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="rounded-panel border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              <p className="font-semibold">{fetchError}</p>
              <div className="mt-4">
                <Button variant="charcoal" size="sm" onClick={() => fetchBackendStores(page)}>
                  {tx('Retry Loading Stores')}
                </Button>
              </div>
            </div>
          ) : stores.length === 0 ? (
            <div className="rounded-panel border border-blu-border bg-blu-surface p-8 text-center">
              <Store className="mx-auto h-10 w-10 text-blu-inkMuted" />
              <h3 className="mt-3 font-display text-lg font-extrabold text-blu-ink">
                {tx('No approved hardware stores match these filters yet')}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-blu-inkSecondary">
                {tx('Try clearing a filter, switching districts, or submit a hardware store in {0} below so our admin team can publish it.', [district || tx('your district')])}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {hasActiveFilters && (
                  <Button variant="outline" size="sm" onClick={clearAllFilters}>
                    {tx('Reset Filters')}
                  </Button>
                )}
                <a
                  href="#list-hardware-store"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
                >
                  {tx('List a Hardware Store')}
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {stores.map((store) => {
                  const cats = (store.categories || []).filter((c) => c && c !== 'general');
                  const primaryCatId = cats[0] || 'all';
                  const StoreIcon = CATEGORY_ICONS[primaryCatId] || Store;
                  return (
                    <article
                      key={store.id}
                      className="blu-bento-card blu-bento-card-interactive flex flex-col justify-between overflow-hidden"
                    >
                      <div className="p-5 sm:p-6">
                        {/* Premium Card Header: Trade Icon Tile + Store Title + Location */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm ${
                                store.is_featured
                                  ? 'bg-blu-electric text-white'
                                  : 'bg-blu-charcoal text-white'
                              }`}
                            >
                              <StoreIcon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <h3 className="font-display text-base font-extrabold leading-snug text-blu-ink">
                                {store.name}
                              </h3>
                              <p className="mt-0.5 truncate text-xs font-semibold text-blu-electric">
                                {store.area ? `${store.area}, ${tx(store.district)}` : tx(store.district)}
                              </p>
                            </div>
                          </div>
                          {store.is_featured && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-bold text-emerald-800 ring-1 ring-emerald-200/80">
                              <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" aria-hidden="true" />
                              {tx('Featured')}
                            </span>
                          )}
                        </div>

                        {/* Category Chips */}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {cats.length > 0 ? (
                            cats.slice(0, 3).map((catId) => (
                              <Badge key={catId} variant="identity">
                                {findHardwareCategory(catId).shortLabel}
                              </Badge>
                            ))
                          ) : (
                            <Badge variant="neutral">{tx('General Hardware')}</Badge>
                          )}
                        </div>

                        {/* Structured Address & Hours Block */}
                        <div className="mt-4 space-y-2 rounded-2xl border border-blu-border/60 bg-blu-warm/50 p-3.5 text-xs">
                          <p className="flex items-start gap-2 leading-relaxed text-blu-inkSecondary">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blu-electric" aria-hidden="true" />
                            <span>{store.address}</span>
                          </p>

                          {store.opening_hours && (
                            <p className="flex items-center gap-2 text-blu-inkMuted">
                              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="line-clamp-1">{store.opening_hours}</span>
                            </p>
                          )}

                          {store.notes && (
                            <p className="line-clamp-2 border-t border-blu-border/60 pt-2 text-blu-inkSecondary">
                              {store.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Elevated Bottom Action Footer */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-blu-border/70 bg-blu-warm/35 px-5 py-3.5 text-xs font-semibold sm:px-6">
                        {store.phone && (
                          <a
                            href={`tel:${store.phone.replace(/[^+\d]/g, '')}`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-1.5 text-white transition-[background-color,transform] duration-150 hover:bg-blu-electric active:scale-[0.97]"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            {tx('Call')}
                          </a>
                        )}
                        {store.whatsapp && (
                          <a
                            href={`https://wa.me/${store.whatsapp.replace(/[^\d]/g, '').replace(/^0/, '94')}?text=${encodeURIComponent(
                              `Hi ${store.name}, I found your store on Blu.lk and wanted to check item availability & pricing.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-50 px-3.5 py-1.5 text-emerald-800 transition-[background-color,transform] duration-150 hover:bg-emerald-100 active:scale-[0.97]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            {tx('WhatsApp')}
                          </a>
                        )}
                        {store.maps_url && (
                          <a
                            href={store.maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 text-blu-ink transition-[border-color,transform] duration-150 hover:border-blu-electric active:scale-[0.97]"
                          >
                            <Navigation className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                            {tx('Directions')}
                          </a>
                        )}
                        {store.website && (
                          <a
                            href={store.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 text-blu-inkSecondary transition-[border-color,color,transform] duration-150 hover:border-blu-ink hover:text-blu-ink active:scale-[0.97]"
                          >
                            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                            {tx('Website')}
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination */}
              {meta.last_page > 1 && (
                <div className="flex items-center justify-between rounded-panel border border-blu-border bg-blu-surface px-5 py-3.5 text-xs font-semibold">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => fetchBackendStores(page - 1)}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-border px-3.5 py-1.5 text-blu-ink transition hover:border-blu-charcoal disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    {tx('Previous')}
                  </button>
                  <span className="tabular-nums text-blu-inkSecondary">
                    {tx('Page {0} of {1} ({2} stores)', [meta.current_page, meta.last_page, meta.total])}
                  </span>
                  <button
                    type="button"
                    disabled={page >= meta.last_page}
                    onClick={() => fetchBackendStores(page + 1)}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-border px-3.5 py-1.5 text-blu-ink transition hover:border-blu-charcoal disabled:opacity-40"
                  >
                    {tx('Next')}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Inline "List Your Hardware Store" Form -> submits straight into Blu Admin queue */}
      <section
        id="list-hardware-store"
        className="blu-bento-card scroll-mt-24 overflow-hidden"
      >
        <div className="grid lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-blu-charcoal p-6 text-white sm:p-9 lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blu-sky">
                {tx('Free Supplier Directory Listing')}
              </p>
              <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
                {tx('List Your Hardware Store on BLU')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blu-darkSecondary">
                {tx('Submit your hardware shop, electrical switchgear outlet, plumbing depot, HVAC spare parts counter, or solar PV store. Once reviewed by BLU Operations, your store appears live for technicians across your district.')}
              </p>

              <div className="mt-6 space-y-3 rounded-2xl border border-white/15 bg-white/[0.05] p-5 text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-blu-sky">
                  {tx('What gets listed free')}
                </p>
                <ul className="space-y-2.5 text-xs leading-relaxed text-blu-darkSecondary">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                    {tx('Store name, district, town/sub-area & street address')}
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                    {tx('Direct Call, WhatsApp order counter & Google Maps directions')}
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                    {tx('Trade categories (Electrical, Plumbing, HVAC, Solar, Tools, Paint & Timber)')}
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-2">
              <a
                href={supportWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.97]"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                {tx('Prefer WhatsApp? Send Store Details to +94 777 934 540')}
              </a>
            </div>
          </div>

          <div className="p-6 sm:p-9 lg:col-span-7">
            {listingSuccess && (
              <div className="mb-5 flex items-start gap-3 rounded-card border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold">{tx('Store submitted for Blu Admin review!')}</p>
                  <p className="mt-0.5 text-xs">
                    {tx('Once approved in the Blu Admin panel, your store will appear live across your district and town.')}
                  </p>
                </div>
              </div>
            )}

            {listingError && (
              <div className="mb-5 rounded-card border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                {listingError}
              </div>
            )}

            <form onSubmit={handleSubmitStoreListing} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('Hardware Store / Business Name *')}
                  </span>
                  <input
                    type="text"
                    name="store_name"
                    autoComplete="organization"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder={tx('e.g. Lanka Electrical & Hardware')}
                    className="blu-input mt-1.5"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Contact Person Name *')}</span>
                  <input
                    type="text"
                    name="contact_name"
                    autoComplete="name"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder={tx('e.g. Nimal Perera')}
                    className="blu-input mt-1.5"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('Phone / WhatsApp Number *')}
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={storePhone}
                    onChange={(e) => setStorePhone(e.target.value)}
                    placeholder="077 123 4567"
                    className="blu-input mt-1.5"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Email Address *')}</span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    spellCheck={false}
                    required
                    value={storeEmail}
                    onChange={(e) => setStoreEmail(e.target.value)}
                    placeholder="store@example.lk"
                    className="blu-input mt-1.5"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="block text-xs font-semibold text-blu-ink">{tx('District *')}</span>
                  <div className="mt-1.5">
                    <BluSelect
                      ariaLabel={tx('Hardware store district')}
                      value={storeDistrict}
                      onChange={setStoreDistrict}
                      options={formDistrictOptions}
                    />
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('Town / Sub-Area *')}
                  </span>
                  <input
                    type="text"
                    required
                    value={storeArea}
                    onChange={(e) => setStoreArea(e.target.value)}
                    placeholder={tx('e.g. Maharagama, Pettah, Peradeniya')}
                    className="blu-input mt-1.5"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Street Address *')}</span>
                <input
                  type="text"
                  required
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  placeholder={tx('e.g. 42 High Level Rd, Maharagama')}
                  className="blu-input mt-1.5"
                />
              </label>

              <div>
                <span className="block text-xs font-semibold text-blu-ink">
                  {tx('Supply Categories Stocked')}
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {HARDWARE_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                    const selected = storeCategories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleStoreCategory(cat.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          selected
                            ? 'border-blu-electric bg-blu-electric text-white'
                            : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                        {tx(cat.shortLabel)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('Google Maps Link (optional)')}
                  </span>
                  <input
                    type="url"
                    name="maps_url"
                    spellCheck={false}
                    value={storeMapsLink}
                    onChange={(e) => setStoreMapsLink(e.target.value)}
                    placeholder="https://maps.google.com/…"
                    className="blu-input mt-1.5"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('Key Brands / Hours (optional)')}
                  </span>
                  <input
                    type="text"
                    name="notes"
                    value={storeNotes}
                    onChange={(e) => setStoreNotes(e.target.value)}
                    placeholder={tx('e.g. Kelani, ACL, S-Lon, Open Mon-Sat 8am-7pm')}
                    className="blu-input mt-1.5"
                  />
                </label>
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={listingSubmitting}
                  className="w-full sm:w-auto"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {listingSubmitting ? tx('Submitting to Blu…') : tx('Submit Hardware Store Details')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Browse Hardware Stores Across All 25 Districts of Sri Lanka (Local SEO + Fast Switching) */}
      <section className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="blu-eyebrow">{tx('Island-Wide Coverage')}</p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-blu-ink">
              {tx('Hardware Stores by Sri Lankan District')}
            </h2>
          </div>
          <Link
            href="/professionals"
            className="text-xs font-semibold text-blu-electric hover:underline"
          >
            {tx('Find Verified Tradespeople →')}
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {SRI_LANKA_DISTRICTS_GEO.map((d) => {
            const isCurrent = d.name.toLowerCase() === district.toLowerCase();
            return (
              <Link
                key={d.slug}
                href={`/hardware/${d.slug}`}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  isCurrent
                    ? 'border-blu-electric bg-blu-electric text-white'
                    : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
                }`}
              >
                {tx('{0} Hardware', [tx(d.name)])}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
