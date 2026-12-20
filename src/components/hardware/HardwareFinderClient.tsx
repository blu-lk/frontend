'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Cable,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Droplets,
  Flame,
  Globe,
  Hammer,
  MapPin,
  MessageCircle,
  Navigation,
  Paintbrush,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Send,
  Share2,
  Star,
  Store,
  Sun,
  Trash2,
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

  // Quick job-site shopping list
  const [shoppingList, setShoppingList] = useState<string[]>([
    '2.5mm Copper Wire (Roll)',
    '32A 2-Pole 30mA RCCB',
  ]);
  const [customItem, setCustomItem] = useState('');
  const [copiedList, setCopiedList] = useState(false);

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
      { value: '', label: 'All 25 Districts' },
      ...SRI_LANKA_DISTRICTS_GEO.map((d) => {
        const cnt = districtCountMap.get(d.name.toLowerCase());
        return {
          value: d.name,
          label: cnt ? `${d.name} (${cnt})` : `${d.name} District`,
        };
      }),
    ],
    [districtCountMap]
  );

  const areaOptions: BluSelectOption[] = useMemo(
    () => [
      {
        value: '',
        label: district ? `All Towns / Areas in ${district}` : 'All Towns / Sub-Areas',
      },
      ...areaFacets.map((a) => ({
        value: a.name,
        label: `${a.name} (${a.count})`,
      })),
    ],
    [areaFacets, district]
  );

  const formDistrictOptions: BluSelectOption[] = useMemo(
    () =>
      SRI_LANKA_DISTRICTS_GEO.map((d) => ({
        value: d.name,
        label: `${d.name} District`,
      })),
    []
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
            : 'Unable to load hardware stores from Blu right now.'
        );
      } finally {
        setLoading(false);
      }
    },
    [district, area, category, submittedKeyword, hasPhoneOnly, featuredOnly]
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

  function togglePresetItem(item: string) {
    setShoppingList((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  function addCustomItem() {
    if (!customItem.trim()) return;
    setShoppingList((prev) => [...prev, customItem.trim()]);
    setCustomItem('');
  }

  function copyShoppingList() {
    const loc = [area, district || 'Sri Lanka'].filter(Boolean).join(', ');
    const text = [
      `Blu Site Material List (${loc})`,
      ...shoppingList.map((item, i) => `${i + 1}. ${item}`),
      `Find hardware stores on Blu: https://blu.lk/hardware`,
    ].join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedList(true);
    setTimeout(() => setCopiedList(false), 1800);
  }

  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(
    [
      `Blu Material Supply List (${[area, district || 'Sri Lanka'].filter(Boolean).join(', ')}):`,
      ...shoppingList.map((item, i) => `${i + 1}. ${item}`),
    ].join('\n')
  )}`;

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
          : 'Unable to submit your store details right now. You can also send them via WhatsApp below.'
      );
    } finally {
      setListingSubmitting(false);
    }
  }

  const supportWhatsAppHref = `https://wa.me/94777934540?text=${encodeURIComponent(
    [
      'Hi Blu Support, I would like to list my hardware store on Blu:',
      storeName.trim() ? `Store: ${storeName.trim()}` : 'Store: ',
      `District: ${storeDistrict}`,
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
      <section className="rounded-panel border border-blu-border bg-blu-surface p-5 shadow-blu-soft sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-blu-border pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="blu-eyebrow">Blu Hardware &amp; Trade Supply Directory</p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-blu-ink sm:text-2xl">
              {district
                ? area
                  ? `Hardware Stores in ${area}, ${district}`
                  : `Hardware Stores in ${district} District`
                : 'Search Verified Hardware & Trade Suppliers Across Sri Lanka'}
            </h2>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 self-start rounded-full border border-blu-border bg-blu-warm px-3.5 py-2 text-xs font-semibold text-blu-inkSecondary transition hover:border-blu-charcoal hover:text-blu-ink sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        {/* Search + District + Sub-Area (Town) Filters */}
        <form onSubmit={handleSearchSubmit} className="mt-5 grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" />
            <input
              type="text"
              aria-label="Search store name, brand, or street"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Store name, brand, or street..."
              className="blu-input pl-11"
            />
          </div>

          <div className="md:col-span-3">
            <BluSelect
              ariaLabel="Filter by Sri Lankan district"
              value={district}
              onChange={handleDistrictChange}
              options={districtOptions}
              placeholder="All 25 Districts"
            />
          </div>

          <div className="md:col-span-3">
            <BluSelect
              ariaLabel="Filter by town or sub-area"
              value={area}
              onChange={setArea}
              options={areaOptions}
              placeholder={district ? `All Areas in ${district}` : 'All Towns / Areas'}
            />
          </div>

          <Button type="submit" variant="primary" size="md" className="md:col-span-2">
            <Search className="h-4 w-4" />
            Filter
          </Button>
        </form>

        {/* Sub-Area Quick Chips when District has Towns */}
        {areaFacets.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-blu-inkMuted">
              {district ? `${district} Areas:` : 'Popular Towns:'}
            </span>
            <button
              type="button"
              onClick={() => setArea('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                area === ''
                  ? 'bg-blu-charcoal text-white'
                  : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
              }`}
            >
              All
            </button>
            {areaFacets.slice(0, 12).map((a) => {
              const active = area.toLowerCase() === a.name.toLowerCase();
              return (
                <button
                  key={a.name}
                  type="button"
                  onClick={() => setArea(active ? '' : a.name)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-blu-electric text-white'
                      : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-charcoal hover:text-blu-ink'
                  }`}
                >
                  {a.name}{' '}
                  <span className={active ? 'text-white/80' : 'text-blu-inkMuted'}>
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
                className={`flex items-start gap-3.5 rounded-card border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                  active
                    ? 'border-blu-electric bg-blu-electricTint/65 shadow-sm'
                    : 'border-blu-border bg-blu-warm/60 hover:border-blu-charcoal hover:bg-blu-surface'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control ${
                    active ? 'bg-blu-electric text-white' : 'bg-blu-charcoal text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-extrabold text-blu-ink">{cat.label}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-blu-inkSecondary">
                    {cat.items}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Backend Hardware Stores Directory (Left 8) & Field Shopping List (Right 4) */}
      <div ref={resultsRef} className="grid gap-8 lg:grid-cols-12">
        <section className="space-y-5 lg:col-span-8">
          {/* Result Summary + Result Filter Toggles */}
          <div className="flex flex-col justify-between gap-4 rounded-panel border border-blu-border bg-blu-surface p-5 sm:flex-row sm:items-center">
            <div>
              <p className="blu-eyebrow">
                {activeCategory.label}
                {district ? ` · ${district}` : ' · All Sri Lanka'}
                {area ? ` · ${area}` : ''}
              </p>
              <h2 className="mt-1 font-display text-xl font-extrabold text-blu-ink sm:text-2xl">
                {loading
                  ? 'Loading hardware directory...'
                  : `${meta.total} ${meta.total === 1 ? 'approved store' : 'approved stores'}`}
              </h2>
              {activeDistrictMeta && (
                <p className="mt-0.5 text-xs text-blu-inkSecondary">
                  Key hubs in {activeDistrictMeta.name}: {activeDistrictMeta.hubHint}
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
                Featured Partners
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
                With Phone
              </button>
            </div>
          </div>

          {/* Store Cards Grid */}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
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
                  Retry Loading Stores
                </Button>
              </div>
            </div>
          ) : stores.length === 0 ? (
            <div className="rounded-panel border border-blu-border bg-blu-surface p-8 text-center">
              <Store className="mx-auto h-10 w-10 text-blu-inkMuted" />
              <h3 className="mt-3 font-display text-lg font-extrabold text-blu-ink">
                No approved hardware stores match these filters yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-blu-inkSecondary">
                Try clearing a filter, switching districts, or submit a hardware store in{' '}
                {district || 'your district'} below so our admin team can publish it.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {hasActiveFilters && (
                  <Button variant="outline" size="sm" onClick={clearAllFilters}>
                    Reset Filters
                  </Button>
                )}
                <a
                  href="#list-hardware-store"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
                >
                  List a Hardware Store
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {stores.map((store) => {
                  const cats = (store.categories || []).filter((c) => c && c !== 'general');
                  return (
                    <article
                      key={store.id}
                      className="flex flex-col justify-between rounded-panel border border-blu-border bg-blu-surface p-5 transition hover:border-blu-charcoal hover:shadow-blu-soft"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {store.is_featured && (
                              <Badge variant="openToWork">Featured Partner</Badge>
                            )}
                            {cats.length > 0 ? (
                              cats.slice(0, 2).map((catId) => (
                                <Badge key={catId} variant="identity">
                                  {findHardwareCategory(catId).shortLabel}
                                </Badge>
                              ))
                            ) : (
                              <Badge variant="identity">Hardware</Badge>
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-blu-inkMuted">
                            {store.area ? `${store.area}, ${store.district}` : store.district}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-base font-extrabold leading-snug text-blu-ink">
                          {store.name}
                        </h3>

                        <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-blu-inkSecondary">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blu-inkMuted" />
                          <span>{store.address}</span>
                        </p>

                        {store.notes && (
                          <p className="mt-2 line-clamp-2 text-xs text-blu-inkSecondary">
                            {store.notes}
                          </p>
                        )}

                        {store.opening_hours && (
                          <p className="mt-2.5 inline-flex items-center gap-1 text-xs text-blu-inkMuted">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span className="line-clamp-1">{store.opening_hours}</span>
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-blu-border/70 pt-3.5 text-xs font-semibold">
                        {store.phone && (
                          <a
                            href={`tel:${store.phone.replace(/[^+\d]/g, '')}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-3.5 py-1.5 text-white transition hover:bg-blu-electric"
                          >
                            <Phone className="h-3 w-3" />
                            Call
                          </a>
                        )}
                        {store.whatsapp && (
                          <a
                            href={`https://wa.me/${store.whatsapp.replace(/[^\d]/g, '').replace(/^0/, '94')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-1.5 text-emerald-800 transition hover:bg-emerald-100"
                          >
                            <MessageCircle className="h-3 w-3 text-emerald-600" />
                            WhatsApp
                          </a>
                        )}
                        {store.maps_url && (
                          <a
                            href={store.maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3 py-1.5 text-blu-ink transition hover:border-blu-charcoal"
                          >
                            <Navigation className="h-3 w-3 text-blu-electric" />
                            Directions
                          </a>
                        )}
                        {store.website && (
                          <a
                            href={store.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3 py-1.5 text-blu-inkSecondary transition hover:text-blu-ink"
                          >
                            <Globe className="h-3 w-3" />
                            Site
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
                    Previous
                  </button>
                  <span className="tabular-nums text-blu-inkSecondary">
                    Page {meta.current_page} of {meta.last_page} ({meta.total} stores)
                  </span>
                  <button
                    type="button"
                    disabled={page >= meta.last_page}
                    onClick={() => fetchBackendStores(page + 1)}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-border px-3.5 py-1.5 text-blu-ink transition hover:border-blu-charcoal disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Right 4 Cols: Category-Aware Job-Site Shopping List + Quick Anchor CTA */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-panel border border-blu-border bg-blu-surface p-6 shadow-blu-soft">
            <p className="type-meta text-blu-electric">
              {activeCategory.shortLabel} Field Counter List
            </p>
            <h3 className="mt-2 font-display text-xl font-extrabold text-blu-ink">
              Job-Site Hardware Shopping List
            </h3>
            <p className="mt-1 text-sm text-blu-inkSecondary">
              Quick-add common {activeCategory.shortLabel.toLowerCase()} materials and send your
              order list straight on WhatsApp.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {activeCategory.presets.map((item) => {
                const selected = shoppingList.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => togglePresetItem(item)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      selected
                        ? 'border-blu-electric bg-blu-electricTint text-blu-electric'
                        : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                aria-label="Add custom hardware item and quantity"
                value={customItem}
                onChange={(e) => setCustomItem(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomItem()}
                placeholder="Add item & qty (e.g. 6mm Earth × 10m)"
                className="blu-input flex-1 text-sm"
              />
              <Button
                variant="charcoal"
                size="md"
                onClick={addCustomItem}
                aria-label="Add item to shopping list"
                className="rounded-control px-3.5"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {shoppingList.length > 0 && (
              <ul className="mt-4 divide-y divide-blu-border/70 rounded-control border border-blu-border bg-blu-warm/50 px-3.5">
                {shoppingList.map((item, idx) => (
                  <li
                    key={`${item}-${idx}`}
                    className="flex items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <span className="font-medium text-blu-ink">{item}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${item}`}
                      onClick={() => setShoppingList((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-blu-inkMuted hover:text-blu-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Button variant="outline" size="sm" onClick={copyShoppingList}>
                <Copy className="h-4 w-4" />
                {copiedList ? 'Copied' : 'Copy List'}
              </Button>
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <Share2 className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Direct Jump to List Your Hardware Store Form */}
          <div className="rounded-panel border border-white/10 bg-blu-charcoal p-6 text-white">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#60A5FA]">
              <Building2 className="h-4 w-4 text-blu-electric" />
              Blu Hardware Partners
            </p>
            <h3 className="mt-2.5 font-display text-xl font-extrabold text-white">
              Own a hardware store or trade depot in Sri Lanka?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-blu-darkSecondary">
              Submit your store details for free review so electricians, HVAC engineers, solar
              installers, and contractors in {district || 'your district'} can find you directly.
            </p>
            <div className="mt-5">
              <a
                href="#list-hardware-store"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-blu-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blu-electricHover"
              >
                List Your Hardware Store Free
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* Inline "List Your Hardware Store" Form -> submits straight into Blu Admin queue */}
      <section
        id="list-hardware-store"
        className="scroll-mt-24 rounded-panel border border-blu-border bg-blu-surface p-6 shadow-blu-soft sm:p-9"
      >
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="blu-eyebrow">Free Supplier Directory Listing</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-blu-ink sm:text-3xl">
              List Your Hardware Store on Blu
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-blu-inkSecondary sm:text-base">
              Submit your hardware shop, electrical switchgear outlet, plumbing depot, HVAC spare
              parts counter, or solar PV distributorship. Submissions go directly to the Blu Admin
              moderation queue. Once approved, your store appears live in the directory.
            </p>

            <div className="mt-6 space-y-3 rounded-card border border-blu-border bg-blu-warm/70 p-5 text-sm text-blu-inkSecondary">
              <p className="font-semibold text-blu-ink">What gets listed:</p>
              <ul className="space-y-2 text-xs leading-relaxed">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blu-electric" />
                  Store name, district, town/sub-area &amp; street address
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blu-electric" />
                  Direct Call &amp; WhatsApp order counter buttons for contractors
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blu-electric" />
                  Trade specialties (Electrical, Plumbing, HVAC, Solar, Tools, Paint, Timber, Steel)
                </li>
              </ul>
            </div>

            <div className="mt-5">
              <a
                href={supportWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-50 px-5 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                Prefer WhatsApp? Send Store Details to +94 777 934 540
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            {listingSuccess && (
              <div className="mb-5 flex items-start gap-3 rounded-card border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold">Store submitted for Blu Admin review!</p>
                  <p className="mt-0.5 text-xs">
                    Once approved in the Blu Admin panel, your store will appear live across your
                    district and town.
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
                    Hardware Store / Business Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="e.g. Lanka Electrical & Hardware"
                    className="blu-input mt-1.5"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">Contact Person Name *</span>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Nimal Perera"
                    className="blu-input mt-1.5"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    Phone / WhatsApp Number *
                  </span>
                  <input
                    type="tel"
                    required
                    value={storePhone}
                    onChange={(e) => setStorePhone(e.target.value)}
                    placeholder="077 123 4567"
                    className="blu-input mt-1.5"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">Email Address *</span>
                  <input
                    type="email"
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
                  <span className="block text-xs font-semibold text-blu-ink">District *</span>
                  <div className="mt-1.5">
                    <BluSelect
                      ariaLabel="Hardware store district"
                      value={storeDistrict}
                      onChange={setStoreDistrict}
                      options={formDistrictOptions}
                    />
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    Town / Sub-Area *
                  </span>
                  <input
                    type="text"
                    required
                    value={storeArea}
                    onChange={(e) => setStoreArea(e.target.value)}
                    placeholder="e.g. Maharagama, Pettah, Peradeniya"
                    className="blu-input mt-1.5"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">Street Address *</span>
                <input
                  type="text"
                  required
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  placeholder="e.g. 42 High Level Rd, Maharagama"
                  className="blu-input mt-1.5"
                />
              </label>

              <div>
                <span className="block text-xs font-semibold text-blu-ink">
                  Supply Categories Stocked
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
                        {cat.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    Google Maps Link (optional)
                  </span>
                  <input
                    type="url"
                    value={storeMapsLink}
                    onChange={(e) => setStoreMapsLink(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="blu-input mt-1.5"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    Key Brands / Hours (optional)
                  </span>
                  <input
                    type="text"
                    value={storeNotes}
                    onChange={(e) => setStoreNotes(e.target.value)}
                    placeholder="e.g. Kelani, ACL, S-Lon, Open Mon-Sat 8am-7pm"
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
                  <Send className="h-4 w-4" />
                  {listingSubmitting ? 'Submitting to Blu...' : 'Submit Hardware Store Details'}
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
            <p className="blu-eyebrow">Island-Wide Coverage</p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-blu-ink">
              Hardware Stores by Sri Lankan District
            </h2>
          </div>
          <Link
            href="/professionals"
            className="text-xs font-semibold text-blu-electric hover:underline"
          >
            Find Verified Tradespeople →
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
                {d.name} Hardware
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
