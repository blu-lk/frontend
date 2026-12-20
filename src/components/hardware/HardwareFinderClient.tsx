'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Cable,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crosshair,
  Droplets,
  ExternalLink,
  Flame,
  Globe,
  Hammer,
  MapPin,
  MessageCircle,
  Navigation,
  Paintbrush,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Share2,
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
import type { LiveHardwareStore } from '@/app/api/hardware/search/route';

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

interface SearchMeta {
  source: 'osm' | 'blu+osm';
  bluVerifiedCount?: number;
  category: string;
  categoryLabel: string;
  district: string;
  locationLabel: string;
  lat: number;
  lng: number;
  query: string;
}

export function HardwareFinderClient({
  initialDistrict = 'Colombo',
}: {
  initialDistrict?: string;
}) {
  const normalizedInitial =
    findDistrictBySlugOrName(initialDistrict)?.name || 'Colombo';

  const [district, setDistrict] = useState(normalizedInitial);
  const [category, setCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [submittedKeyword, setSubmittedKeyword] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState('');

  // Live fetched hardware stores (100% free OSM + Google Maps Embed)
  const [stores, setStores] = useState<LiveHardwareStore[]>([]);
  const [meta, setMeta] = useState<SearchMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [sortBy, setSortBy] = useState<'nearest' | 'phone'>('nearest');
  const [showMap, setShowMap] = useState(true);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  // Quick job-site shopping list
  const [shoppingList, setShoppingList] = useState<string[]>([
    '2.5mm Copper Wire (Roll)',
    '32A 2-Pole 30mA RCCB',
  ]);
  const [customItem, setCustomItem] = useState('');
  const [copiedList, setCopiedList] = useState(false);

  // Inline "List Your Hardware Store" submission form -> creates pending submission for Blu Admin approval
  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeEmail, setStoreEmail] = useState('');
  const [storeDistrict, setStoreDistrict] = useState(normalizedInitial);
  const [storeAddress, setStoreAddress] = useState('');
  const [storeMapsLink, setStoreMapsLink] = useState('');
  const [storeNotes, setStoreNotes] = useState('');
  const [storeCategories, setStoreCategories] = useState<string[]>(['electrical']);
  const [listingSubmitting, setListingSubmitting] = useState(false);
  const [listingSuccess, setListingSuccess] = useState(false);
  const [listingError, setListingError] = useState('');

  const districtOptions: BluSelectOption[] = useMemo(
    () =>
      SRI_LANKA_DISTRICTS_GEO.map((d) => ({
        value: d.name,
        label: `${d.name} District`,
      })),
    []
  );

  const activeCategory = findHardwareCategory(category);
  const activeDistrictMeta =
    findDistrictBySlugOrName(district) || SRI_LANKA_DISTRICTS_GEO[0];

  const fetchLiveStores = useCallback(
    async (opts?: {
      nextCategory?: string;
      nextDistrict?: string;
      nextKeyword?: string;
      nextCoords?: { lat: number; lng: number } | null;
    }) => {
      const cat = opts?.nextCategory ?? category;
      const dist = opts?.nextDistrict ?? district;
      const kw = opts?.nextKeyword ?? submittedKeyword;
      const gps = opts && 'nextCoords' in opts ? opts.nextCoords : coords;

      setLoading(true);
      setFetchError('');
      try {
        const qs = new URLSearchParams();
        qs.set('category', cat);
        qs.set('district', dist);
        if (kw.trim()) qs.set('q', kw.trim());
        if (gps) {
          qs.set('lat', String(gps.lat));
          qs.set('lng', String(gps.lng));
        }

        const res = await fetch(`/api/hardware/search?${qs.toString()}`, {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('Unable to load nearby hardware stores right now.');
        const data = (await res.json()) as {
          stores?: LiveHardwareStore[];
          meta?: SearchMeta;
        };
        setStores(data.stores || []);
        setMeta(data.meta || null);
      } catch (err) {
        setFetchError(
          err instanceof Error
            ? err.message
            : 'Unable to reach live map directory. Use Open Google Maps directly.'
        );
      } finally {
        setLoading(false);
      }
    },
    [category, district, submittedKeyword, coords]
  );

  useEffect(() => {
    fetchLiveStores();
  }, [fetchLiveStores]);

  function requestLiveLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus(
        'Browser GPS is not available on this device. Select your Sri Lankan district instead.'
      );
      return;
    }
    setLocating(true);
    setGeoStatus('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        setCoords(next);
        setGeoStatus('Live GPS locked. Showing hardware suppliers closest to your exact location.');
        setLocating(false);
      },
      () => {
        setGeoStatus(
          'Location permission declined. Select your Sri Lankan district below to load nearby hardware stores.'
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittedKeyword(keyword.trim());
  }

  function handleCategorySelect(nextCatId: string) {
    setCategory(nextCatId);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  const mapsQueryText = useMemo(() => {
    return [
      submittedKeyword || keyword.trim(),
      activeCategory.googleQuery,
      coords ? `${coords.lat},${coords.lng}` : `${district}, Sri Lanka`,
    ]
      .filter(Boolean)
      .join(' ');
  }, [submittedKeyword, keyword, activeCategory.googleQuery, coords, district]);

  const googleMapsExternalUrl = useMemo(() => {
    if (coords) {
      const q = [submittedKeyword || keyword.trim(), activeCategory.googleQuery]
        .filter(Boolean)
        .join(' ');
      return `https://www.google.com/maps/search/${encodeURIComponent(q)}/@${coords.lat},${coords.lng},14z`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQueryText)}`;
  }, [coords, submittedKeyword, keyword, activeCategory.googleQuery, mapsQueryText]);

  const googleMapsEmbedUrl = useMemo(() => {
    const q = coords
      ? `${activeCategory.googleQuery} near ${coords.lat},${coords.lng}`
      : [submittedKeyword || keyword.trim(), activeCategory.googleQuery, `${district}, Sri Lanka`]
          .filter(Boolean)
          .join(' ');
    return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=${coords ? 14 : 12}&ie=UTF8&iwloc=&output=embed`;
  }, [coords, submittedKeyword, keyword, activeCategory.googleQuery, district]);

  const displayedStores = useMemo(() => {
    const blu = stores.filter((s) => s.source === 'blu');
    const rest = stores.filter((s) => s.source !== 'blu');
    const sortGroup = (arr: LiveHardwareStore[]) => {
      const copy = [...arr];
      if (sortBy === 'phone') {
        return copy.sort((a, b) => {
          const aHas = a.phone ? 1 : 0;
          const bHas = b.phone ? 1 : 0;
          if (bHas !== aHas) return bHas - aHas;
          return a.distanceKm - b.distanceKm;
        });
      }
      return copy.sort((a, b) => a.distanceKm - b.distanceKm);
    };
    return [...sortGroup(blu), ...sortGroup(rest)];
  }, [stores, sortBy]);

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
    const text = [
      `Blu Site Material List (${district}, Sri Lanka)`,
      ...shoppingList.map((item, i) => `${i + 1}. ${item}`),
      `Find hardware near you: https://blu.lk/hardware`,
    ].join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedList(true);
    setTimeout(() => setCopiedList(false), 1800);
  }

  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(
    [
      `Blu Material Supply List (${district}):`,
      ...shoppingList.map((item, i) => `${i + 1}. ${item}`),
    ].join('\n')
  )}`;

  function toggleStoreCategory(label: string) {
    setStoreCategories((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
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
      {/* Interactive GPS, Keyword, District & Category Search Console */}
      <section className="rounded-panel border border-blu-border bg-blu-surface p-5 shadow-blu-soft sm:p-7">
        <div className="flex flex-col justify-between gap-4 border-b border-blu-border pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="blu-eyebrow">Live Sri Lanka Trade Supply Finder</p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-blu-ink sm:text-2xl">
              Search Live Hardware &amp; Trade Stores in {coords ? 'Your Area' : `${district} District`}
            </h2>
          </div>
          <Button
            type="button"
            variant={coords ? 'charcoal' : 'primary'}
            size="md"
            loading={locating}
            onClick={requestLiveLocation}
          >
            <Crosshair className="h-4 w-4" />
            {coords ? `GPS Active (${coords.lat}, ${coords.lng})` : 'Use My Live Location'}
          </Button>
        </div>

        {geoStatus && (
          <p className="mt-3 text-xs font-semibold text-blu-electric">{geoStatus}</p>
        )}

        <form onSubmit={handleSearchSubmit} className="mt-5 grid gap-3.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" />
            <input
              type="text"
              aria-label="Search store name, hardware item, brand, or town"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search store, item, or town (e.g. Pettah, MCCB, pipes, solar)..."
              className="blu-input pl-11"
            />
          </div>

          <div className="md:col-span-4">
            <BluSelect
              ariaLabel="Select Sri Lankan district"
              value={district}
              onChange={(val) => {
                setDistrict(val);
                setStoreDistrict(val);
                setCoords(null);
              }}
              options={districtOptions}
              placeholder="Select District"
            />
          </div>

          <Button type="submit" variant="primary" size="md" className="md:col-span-3">
            <Search className="h-4 w-4" />
            Search Stores
          </Button>
        </form>

        {/* 9 Interactive Trade Supply Category Tiles */}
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

      {/* Main Split: Live Map + Live Fetched Stores (Left 8) & Field Shopping List (Right 4) */}
      <div ref={resultsRef} className="grid gap-8 lg:grid-cols-12">
        <section className="space-y-5 lg:col-span-8">
          {/* Results Toolbar */}
          <div className="flex flex-col justify-between gap-4 rounded-panel border border-blu-border bg-blu-surface p-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="blu-eyebrow">
                  {activeCategory.label} · {coords ? 'Live GPS' : `${district} District`}
                </p>
                {meta && <Badge variant="identity">Live Map Directory</Badge>}
              </div>
              <h2 className="mt-1.5 font-display text-xl font-extrabold text-blu-ink sm:text-2xl">
                {loading
                  ? `Finding ${activeCategory.shortLabel.toLowerCase()} suppliers...`
                  : `${displayedStores.length} live ${displayedStores.length === 1 ? 'store' : 'stores'} found`}
              </h2>
              <p className="mt-0.5 text-xs text-blu-inkSecondary">
                Key hubs in {activeDistrictMeta.name}: {activeDistrictMeta.hubHint}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMap((v) => !v)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blu-border bg-blu-warm px-3.5 py-1.5 text-xs font-semibold text-blu-ink transition hover:border-blu-charcoal"
              >
                <MapPin className="h-3.5 w-3.5 text-blu-electric" />
                {showMap ? 'Hide Map' : 'Show Map'}
              </button>
              <a
                href={googleMapsExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-blu-charcoal px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blu-electric"
              >
                Open Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Live Dynamic Google Maps Embed */}
          {showMap && (
            <div className="overflow-hidden rounded-panel border border-blu-border bg-blu-surface shadow-blu-soft">
              <iframe
                key={googleMapsEmbedUrl}
                title={`Google Maps search for ${activeCategory.label} in ${district}, Sri Lanka`}
                src={googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[300px] w-full border-0 sm:h-[340px]"
              />
            </div>
          )}

          {/* Sort Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-blu-border bg-blu-surface p-1 text-xs font-semibold">
              {(
                [
                  ['nearest', 'Nearest First'],
                  ['phone', 'With Phone'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSortBy(id)}
                  className={`rounded-full px-3.5 py-1.5 transition ${
                    sortBy === id
                      ? 'bg-blu-charcoal text-white'
                      : 'text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => fetchLiveStores()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-inkSecondary hover:text-blu-electric"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Live Results
            </button>
          </div>

          {/* Live Store Cards */}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse rounded-panel border border-blu-border bg-blu-surface p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-24 rounded-full bg-blu-warm" />
                    <div className="h-4 w-14 rounded bg-blu-warm" />
                  </div>
                  <div className="mt-4 h-5 w-3/4 rounded bg-blu-warm" />
                  <div className="mt-2.5 h-4 w-full rounded bg-blu-warm" />
                  <div className="mt-6 flex gap-2 border-t border-blu-border/60 pt-4">
                    <div className="h-8 w-28 rounded-full bg-blu-warm" />
                    <div className="h-8 w-24 rounded-full bg-blu-warm" />
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="rounded-panel border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              <p className="font-semibold">{fetchError}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="charcoal" size="sm" onClick={() => fetchLiveStores()}>
                  Retry Live Fetch
                </Button>
                <a
                  href={googleMapsExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
                >
                  Search Directly on Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : displayedStores.length === 0 ? (
            <div className="rounded-panel border border-blu-border bg-blu-surface p-8 text-center">
              <Store className="mx-auto h-10 w-10 text-blu-inkMuted" />
              <h3 className="mt-3 font-display text-lg font-extrabold text-blu-ink">
                No mapped stores matched that exact filter
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-blu-inkSecondary">
                Try clearing the keyword filter, switching to All Hardware Stores, or opening live
                Google Maps results for {district}.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {submittedKeyword && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setKeyword('');
                      setSubmittedKeyword('');
                    }}
                  >
                    Clear Keyword
                  </Button>
                )}
                <a
                  href={googleMapsExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
                >
                  Open Live Google Maps Search
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {displayedStores.map((store) => (
                <article
                  key={store.id}
                  className="flex flex-col justify-between rounded-panel border border-blu-border bg-blu-surface p-5 transition hover:border-blu-charcoal hover:shadow-blu-soft"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {store.verified && (
                          <Badge variant="openToWork">Blu Verified Partner</Badge>
                        )}
                        <Badge variant="identity">{store.categoryLabel}</Badge>
                      </div>
                      {store.distanceKm > 0 && (
                        <span className="font-mono text-xs font-bold tabular-nums text-blu-inkMuted">
                          {store.distanceKm} km
                        </span>
                      )}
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

                    {store.openingHours && (
                      <p className="mt-2.5 inline-flex items-center gap-1 text-xs text-blu-inkMuted">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span className="line-clamp-1">{store.openingHours}</span>
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-blu-border/70 pt-3.5 text-xs font-semibold">
                    <a
                      href={store.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-3.5 py-1.5 text-white transition hover:bg-blu-electric"
                    >
                      <Navigation className="h-3 w-3" />
                      Directions
                    </a>
                    {store.phone && (
                      <a
                        href={`tel:${store.phone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3 py-1.5 text-blu-ink transition hover:border-blu-charcoal"
                      >
                        <Phone className="h-3 w-3 text-blu-electric" />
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
              ))}
            </div>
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
              Send your store details straight to Blu Support so electricians, HVAC engineers,
              solar installers, and contractors in {district} can find your counter directly.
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

      {/* Inline "List Your Hardware Store" Form — sends directly to Blu Support (support@blu.lk) */}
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
              moderation queue. Once approved, your store appears at the top of the live directory
              with a Verified Partner badge.
            </p>

            <div className="mt-6 space-y-3 rounded-card border border-blu-border bg-blu-warm/70 p-5 text-sm text-blu-inkSecondary">
              <p className="font-semibold text-blu-ink">What gets listed:</p>
              <ul className="space-y-2 text-xs leading-relaxed">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blu-electric" />
                  Store name, district, street address &amp; Google Maps directions link
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blu-electric" />
                  Direct phone &amp; WhatsApp order counter button for contractors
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
                    Once approved in the Blu Admin panel, your store will appear live with a
                    Verified Partner badge across your district.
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
                      options={districtOptions}
                    />
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    Town &amp; Street Address *
                  </span>
                  <input
                    type="text"
                    required
                    value={storeAddress}
                    onChange={(e) => setStoreAddress(e.target.value)}
                    placeholder="e.g. 42 High Level Rd, Maharagama"
                    className="blu-input mt-1.5"
                  />
                </label>
              </div>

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
                  {listingSubmitting ? 'Sending to Blu Support...' : 'Submit Hardware Store Details'}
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
