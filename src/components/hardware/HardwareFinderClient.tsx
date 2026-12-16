'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Cable,
  Check,
  Copy,
  Crosshair,
  Droplets,
  ExternalLink,
  Flame,
  Hammer,
  MapPin,
  Paintbrush,
  Plus,
  Search,
  Share2,
  Store,
  Sun,
  Trash2,
  Wind,
  Wrench,
} from 'lucide-react';
import { BluSelect, type BluSelectOption } from '@/components/ui/BluSelect';
import { Badge } from '@/components/ui/Badge';
import { Button, LinkButton } from '@/components/ui/Button';

const SRI_LANKA_DISTRICTS = [
  'Colombo',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Galle',
  'Matara',
  'Kurunegala',
  'Negombo',
  'Jaffna',
  'Anuradhapura',
  'Ratnapura',
  'Badulla',
  'Batticaloa',
  'Trincomalee',
  'Hambantota',
  'Puttalam',
  'Matale',
  'Kegalle',
  'Nuwara Eliya',
  'Polonnaruwa',
  'Ampara',
  'Monaragala',
  'Vavuniya',
  'Mannar',
  'Kilinochchi',
  'Mullaitivu',
];

const SUPPLY_CATEGORIES = [
  {
    id: 'all',
    label: 'All Hardware Stores',
    query: 'hardware store',
    icon: Store,
    items: 'Fasteners, hand tools, cement, electrical & general building supplies',
  },
  {
    id: 'electrical',
    label: 'Electrical & Switchgear',
    query: 'electrical hardware switchgear store',
    icon: Cable,
    items: 'Copper cables, MCB/RCCB breakers, DB boxes, PVC conduits, earthing rods',
  },
  {
    id: 'plumbing',
    label: 'Plumbing & MEP',
    query: 'plumbing hardware PVC PPR pipe store',
    icon: Droplets,
    items: 'PPR/CPVC pipes, pressure pumps, ball valves, solvent cement, fittings',
  },
  {
    id: 'hvac',
    label: 'HVAC & Refrigeration',
    query: 'air conditioning spare parts refrigeration store',
    icon: Wind,
    items: 'Insulated copper tubing, R32/R410A gas, capacitors, brackets, flare nuts',
  },
  {
    id: 'solar',
    label: 'Solar PV & Inverters',
    query: 'solar panel inverter supplier',
    icon: Sun,
    items: 'Solar panels, string/hybrid inverters, DC/AC SPDs, MC4 connectors, rails',
  },
  {
    id: 'tools',
    label: 'Power Tools & PPE',
    query: 'power tools safety equipment hardware',
    icon: Wrench,
    items: 'Hammer drills, angle grinders, multimeters, clamp meters, insulated gloves',
  },
  {
    id: 'paint',
    label: 'Paint & Waterproofing',
    query: 'paint hardware building materials store',
    icon: Paintbrush,
    items: 'Exterior weather shield, waterproof membranes, putty, brushes & rollers',
  },
  {
    id: 'carpentry',
    label: 'Timber & Carpentry',
    query: 'timber carpentry hardware plywood store',
    icon: Hammer,
    items: 'Marine plywood, melamine boards, soft-close hinges, drawer slides, varnish',
  },
  {
    id: 'welding',
    label: 'Welding & Steel',
    query: 'welding steel box bar hardware',
    icon: Flame,
    items: 'MS/GI box bars, welding electrodes, cutting discs, industrial fasteners',
  },
];

const TRADE_SUPPLY_HUBS = [
  {
    name: '1st Cross Street & Pettah',
    district: 'Colombo',
    area: 'Colombo 11',
    focus: 'Electrical, Switchgear, Cables & LED Lighting',
    summary:
      'Sri Lanka\'s largest wholesale corridor for industrial circuit breakers, copper cables, distribution boards, commercial lighting, and test instruments.',
    mapsQuery: '1st Cross Street Pettah electrical hardware Colombo Sri Lanka',
    tradeSlug: 'electrical-industrial-wiring',
  },
  {
    name: 'Armour Street & Barber Street',
    district: 'Colombo',
    area: 'Colombo 12',
    focus: 'Heavy Hardware, Plumbing, Pumps & Power Tools',
    summary:
      'Concentrated trade supply stretch for PPR/CPVC plumbing manifolds, water booster pumps, industrial fasteners, power tools, and steel hardware.',
    mapsQuery: 'Armour Street hardware plumbing stores Colombo Sri Lanka',
    tradeSlug: 'plumbing-mep',
  },
  {
    name: 'Panchikawatta Corridor',
    district: 'Colombo',
    area: 'Colombo 10',
    focus: 'Automotive, Heavy Machinery & Hydraulics',
    summary:
      'Primary wholesale zone for automotive spares, commercial vehicle components, hydraulic hoses, bearings, and workshop diagnostics.',
    mapsQuery: 'Panchikawatta automotive spare parts Colombo Sri Lanka',
    tradeSlug: 'automotive-heavy-machinery',
  },
  {
    name: 'Moratuwa Galle Road Hub',
    district: 'Colombo',
    area: 'Moratuwa',
    focus: 'Timber, Carpentry Hardware & Wood Finishes',
    summary:
      'Established Sri Lankan furniture & carpentry supply zone for architectural hinges, board laminates, wood lacquers, and workshop machinery.',
    mapsQuery: 'Moratuwa carpentry hardware timber stores Sri Lanka',
    tradeSlug: 'carpentry-woodwork',
  },
  {
    name: 'Kandy Peradeniya Road & Town',
    district: 'Kandy',
    area: 'Kandy',
    focus: 'Central Province Electrical, Solar & MEP Hardware',
    summary:
      'Main Central Province depot corridor for electrical panels, rooftop solar accessories, plumbing materials, and general construction hardware.',
    mapsQuery: 'Peradeniya Road hardware electrical stores Kandy Sri Lanka',
    tradeSlug: 'solar-renewable-energy',
  },
  {
    name: 'Kadawatha & Kiribathgoda Corridor',
    district: 'Gampaha',
    area: 'Gampaha District',
    focus: 'HVAC Parts, Building Materials & Plumbing',
    summary:
      'Convenient outer-Colombo supply stretch serving Gampaha and Western Province contractors for AC spare parts, electrical conduit, and tiles.',
    mapsQuery: 'Kadawatha hardware electrical stores Sri Lanka',
    tradeSlug: 'hvac-refrigeration',
  },
  {
    name: 'Galle & Matara Trade Corridors',
    district: 'Galle',
    area: 'Southern Province',
    focus: 'Coastal-Grade Hardware, Electrical & Solar',
    summary:
      'Key Southern Province hardware depots stocking stainless fasteners, marine-resistant electrical enclosures, plumbing, and solar mounting.',
    mapsQuery: 'Galle town hardware electrical stores Sri Lanka',
    tradeSlug: 'electrical-industrial-wiring',
  },
  {
    name: 'Kurunegala & Jaffna Trade Centers',
    district: 'Kurunegala',
    area: 'North Western & Northern',
    focus: 'Solar PV, Water Pumps & General Hardware',
    summary:
      'Regional trade hubs serving North Western and Northern Sri Lanka for solar PV installations, deep-well pumps, and electrical wiring supplies.',
    mapsQuery: 'Kurunegala hardware electrical stores Sri Lanka',
    tradeSlug: 'solar-renewable-energy',
  },
];

const QUICK_SUPPLY_PRESETS = [
  '2.5mm Copper Wire (Roll)',
  '32A 2-Pole 30mA RCCB',
  '20mm Heavy PVC Conduit',
  '1/4" & 3/8" Insulated Copper Pipe',
  'PPR 25mm Pipe & Elbows',
  'MC4 Solar Connectors (Pair)',
  'Type 2 Surge Protector (SPD)',
];

export function HardwareFinderClient() {
  const [district, setDistrict] = useState('Colombo');
  const [category, setCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState('');

  // Quick job-site shopping list
  const [shoppingList, setShoppingList] = useState<string[]>([
    '2.5mm Copper Wire (Roll)',
    '32A 2-Pole 30mA RCCB',
  ]);
  const [customItem, setCustomItem] = useState('');
  const [copiedList, setCopiedList] = useState(false);

  const districtOptions: BluSelectOption[] = SRI_LANKA_DISTRICTS.map((d) => ({
    value: d,
    label: `${d} District`,
  }));

  const activeCategory =
    SUPPLY_CATEGORIES.find((c) => c.id === category) || SUPPLY_CATEGORIES[0];

  function requestLiveLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('Browser GPS is not available on this device. Select your Sri Lankan district instead.');
      return;
    }
    setLocating(true);
    setGeoStatus('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setGeoStatus('Live GPS locked. Maps links now search immediately around your current location.');
        setLocating(false);
      },
      () => {
        setGeoStatus('Location permission declined. Choose your district below to search nearby hardware stores.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function buildMapsSearchUrl(customQuery?: string): string {
    const baseQuery =
      customQuery ||
      [keyword.trim(), activeCategory.query, coords ? 'near me' : `${district} Sri Lanka`]
        .filter(Boolean)
        .join(' ');

    if (coords && !customQuery) {
      return `https://www.google.com/maps/search/${encodeURIComponent(baseQuery)}/@${coords.lat},${coords.lng},14z`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(baseQuery)}`;
  }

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

  const filteredHubs = TRADE_SUPPLY_HUBS.filter((hub) => {
    if (!keyword.trim()) return true;
    const q = keyword.trim().toLowerCase();
    return (
      hub.name.toLowerCase().includes(q) ||
      hub.district.toLowerCase().includes(q) ||
      hub.focus.toLowerCase().includes(q) ||
      hub.summary.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-12">
      {/* Interactive GPS & District Search Bar */}
      <section className="rounded-panel border border-blu-border bg-blu-surface p-5 shadow-blu-soft sm:p-7">
        <div className="flex flex-col justify-between gap-4 border-b border-blu-border pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="blu-eyebrow">Live Proximity Search</p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-blu-ink sm:text-2xl">
              Locate Hardware &amp; Trade Depots Around You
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

        <div className="mt-5 grid gap-3.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" />
            <input
              type="text"
              aria-label="Search hardware item, brand, or town"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Item, brand, or town (e.g. MCCB, R32 gas, Maharagama)..."
              className="blu-input pl-11"
            />
          </div>

          <div className="md:col-span-4">
            <BluSelect
              ariaLabel="Select Sri Lankan district"
              value={district}
              onChange={(val) => {
                setDistrict(val);
                setCoords(null);
              }}
              options={districtOptions}
              placeholder="Select District"
            />
          </div>

          <a
            href={buildMapsSearchUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-blu-electric px-5 py-3 text-sm font-semibold text-white transition hover:bg-blu-electricHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric md:col-span-3"
          >
            <MapPin className="h-4 w-4" />
            Find Near {coords ? 'Me' : district}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* 9 Trade Supply Category Tiles */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SUPPLY_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                aria-pressed={active}
                className={`flex items-start gap-3.5 rounded-card border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                  active
                    ? 'border-blu-electric bg-blu-electricTint/60'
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

      {/* Real Sri Lankan Trade Supply Corridors + Job-Site Material List */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left 8 Cols: Sri Lanka Trade Supply Hubs */}
        <section className="space-y-5 lg:col-span-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="blu-eyebrow">Island-Wide Sourcing Guide</p>
              <h2 className="type-h2 mt-2 text-blu-ink">
                Sri Lanka&apos;s Key Hardware &amp; Trade Supply Hubs
              </h2>
            </div>
            <span className="text-xs font-semibold text-blu-inkMuted">
              Verified geographic wholesale corridors
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {filteredHubs.map((hub) => (
              <article
                key={hub.name}
                className="flex flex-col justify-between rounded-panel border border-blu-border bg-blu-surface p-6 transition hover:border-blu-charcoal"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="identity">{hub.area}</Badge>
                    <span className="font-mono text-[11px] font-semibold text-blu-inkMuted">
                      {hub.district}
                    </span>
                  </div>
                  <h3 className="mt-3.5 font-display text-lg font-extrabold text-blu-ink">
                    {hub.name}
                  </h3>
                  <p className="mt-1 text-xs font-bold text-blu-electric">{hub.focus}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-blu-inkSecondary">
                    {hub.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-blu-border/70 pt-4 text-xs font-semibold">
                  <a
                    href={buildMapsSearchUrl(hub.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blu-electric hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Open on Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link
                    href={`/professionals/${hub.tradeSlug}`}
                    className="text-blu-inkSecondary hover:text-blu-ink"
                  >
                    Find {hub.district} Pros →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Right 4 Cols: Job-Site Shopping List + Hardware Partner Onboarding */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-panel border border-blu-border bg-blu-surface p-6 shadow-blu-soft">
            <p className="type-meta text-blu-electric">Quick Field Counter List</p>
            <h3 className="mt-2 font-display text-xl font-extrabold text-blu-ink">
              Job-Site Hardware Shopping List
            </h3>
            <p className="mt-1 text-sm text-blu-inkSecondary">
              Build a quick materials list and send it straight to your helper or hardware supplier
              on WhatsApp.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {QUICK_SUPPLY_PRESETS.map((item) => {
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
                  <li key={`${item}-${idx}`} className="flex items-center justify-between gap-2 py-2.5 text-sm">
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

          {/* List Your Hardware Store CTA */}
          <div className="rounded-panel border border-white/10 bg-blu-charcoal p-6 text-white">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#60A5FA]">
              <Building2 className="h-4 w-4 text-blu-electric" />
              Blu Hardware Partners
            </p>
            <h3 className="mt-2.5 font-display text-xl font-extrabold text-white">
              Own a hardware store or trade depot in Sri Lanka?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-blu-darkSecondary">
              List your electrical, plumbing, HVAC, solar, or building hardware store on Blu so
              verified technicians and contractors in your district can find you directly.
            </p>
            <div className="mt-5">
              <LinkButton href="/contact?topic=hardware-partner" variant="primary" size="md" className="w-full">
                List Your Hardware Store
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
