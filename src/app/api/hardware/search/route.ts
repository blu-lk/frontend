import { NextRequest, NextResponse } from 'next/server';
import {
  findDistrictBySlugOrName,
  findHardwareCategory,
  SRI_LANKA_DISTRICTS_GEO,
} from '@/lib/hardware-data';

export interface LiveHardwareStore {
  id: string;
  name: string;
  address: string;
  district: string;
  categoryLabel: string;
  phone: string | null;
  website: string | null;
  openingHours: string | null;
  notes?: string | null;
  whatsapp?: string | null;
  verified?: boolean;
  isFeatured?: boolean;
  lat: number;
  lng: number;
  distanceKm: number;
  mapsUrl: string;
  source: 'blu' | 'osm';
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function normalizeNameKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 28);
}

function dedupeAndSort(stores: LiveHardwareStore[]): LiveHardwareStore[] {
  const seen = new Map<string, LiveHardwareStore>();
  for (const store of stores) {
    if (!store.name || store.name.trim().length < 2) continue;
    const key = `${normalizeNameKey(store.name)}_${Math.round(store.lat * 200)}_${Math.round(store.lng * 200)}`;
    const existing = seen.get(key);
    if (!existing || (store.phone && !existing.phone)) {
      seen.set(key, store);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.distanceKm - b.distanceKm);
}

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: Record<string, string>;
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

function formatOsmCategory(tags: Record<string, string>, fallback: string): string {
  const raw = tags.shop || tags.craft || tags.office || '';
  if (!raw) return fallback;
  return raw
    .split('_')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

function formatOsmAddress(tags: Record<string, string>, districtName: string): string {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:town'] || districtName,
  ].filter(Boolean);
  return parts.length > 0 ? `${parts.join(', ')}, Sri Lanka` : `${districtName}, Sri Lanka`;
}

async function queryOverpass(ql: string): Promise<OverpassElement[]> {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'BluSriLankaHardwareFinder/1.0 (https://blu.lk)',
        },
        body: `data=${encodeURIComponent(ql)}`,
        next: { revalidate: 1800 },
      });
      if (!res.ok) continue;
      const json = (await res.json()) as { elements?: OverpassElement[] };
      if (Array.isArray(json.elements)) return json.elements;
    } catch {
      // try next mirror
    } finally {
      clearTimeout(timer);
    }
  }
  return [];
}

interface NominatimItem {
  place_id: number;
  display_name: string;
  name?: string;
  lat: string;
  lon: string;
  type?: string;
  extratags?: Record<string, string>;
}

async function fetchNominatimStores(params: {
  query: string;
  lat: number;
  lng: number;
  districtName: string;
  categoryLabel: string;
}): Promise<LiveHardwareStore[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('q', params.query);
    url.searchParams.set('countrycodes', 'lk');
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('extratags', '1');
    url.searchParams.set('limit', '15');

    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'BluSriLankaHardwareFinder/1.0 (https://blu.lk)',
        'Accept-Language': 'en',
      },
      next: { revalidate: 1800 },
    });
    if (!res.ok) return [];
    const items = (await res.json()) as NominatimItem[];
    return items
      .filter((item) => item.lat && item.lon)
      .map((item) => {
        const pLat = Number(item.lat);
        const pLng = Number(item.lon);
        const rawName = (item.name || item.display_name.split(',')[0] || '').trim();
        const extra = item.extratags || {};
        return {
          id: `nom_${item.place_id}`,
          name: rawName,
          address: item.display_name,
          district: params.districtName,
          categoryLabel: item.type
            ? item.type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
            : params.categoryLabel,
          phone: extra.phone || extra['contact:phone'] || null,
          website: extra.website || extra['contact:website'] || null,
          openingHours: extra.opening_hours || null,
          lat: pLat,
          lng: pLng,
          distanceKm: haversineKm(params.lat, params.lng, pLat, pLng),
          mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${rawName} ${params.districtName} Sri Lanka`)}`,
          source: 'osm' as const,
        };
      });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

interface BluApprovedStorePayload {
  id: number;
  name: string;
  district: string;
  address: string;
  phone?: string | null;
  whatsapp?: string | null;
  categories?: string[];
  maps_url?: string | null;
  website?: string | null;
  opening_hours?: string | null;
  notes?: string | null;
  lat?: number | null;
  lng?: number | null;
  is_featured?: boolean;
}

async function fetchApprovedBluStores(params: {
  districtName: string;
  categoryId: string;
  keyword: string;
  lat: number;
  lng: number;
}): Promise<LiveHardwareStore[]> {
  const apiBase = (
    process.env.BLU_API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'https://api.blu.lk'
  ).replace(/\/$/, '');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const qs = new URLSearchParams();
    qs.set('district', params.districtName);
    if (params.categoryId && params.categoryId !== 'all') qs.set('category', params.categoryId);
    if (params.keyword) qs.set('q', params.keyword);

    const res = await fetch(`${apiBase}/api/v1/hardware-stores?${qs.toString()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: BluApprovedStorePayload[] };
    const rows = Array.isArray(json.data) ? json.data : [];

    return rows.map((row) => {
      const pLat = typeof row.lat === 'number' ? row.lat : params.lat;
      const pLng = typeof row.lng === 'number' ? row.lng : params.lng;
      const firstCat = row.categories?.[0];
      const catLabel = firstCat
        ? findHardwareCategory(firstCat).shortLabel
        : 'Hardware Partner';
      return {
        id: `blu_${row.id}`,
        name: row.name,
        address: row.address,
        district: row.district,
        categoryLabel: catLabel,
        phone: row.phone || null,
        whatsapp: row.whatsapp || row.phone || null,
        website: row.website || null,
        openingHours: row.opening_hours || null,
        notes: row.notes || null,
        verified: true,
        isFeatured: Boolean(row.is_featured),
        lat: pLat,
        lng: pLng,
        distanceKm:
          typeof row.lat === 'number' && typeof row.lng === 'number'
            ? haversineKm(params.lat, params.lng, pLat, pLng)
            : 0,
        mapsUrl:
          row.maps_url ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${row.name} ${row.address} ${row.district} Sri Lanka`)}`,
        source: 'blu' as const,
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const categoryId = (sp.get('category') || 'all').trim().toLowerCase();
  const districtParam = (sp.get('district') || 'Colombo').trim();
  const keyword = (sp.get('q') || '').trim().slice(0, 80);
  const rawLat = sp.get('lat');
  const rawLng = sp.get('lng');

  const category = findHardwareCategory(categoryId);
  const districtMeta = findDistrictBySlugOrName(districtParam) || SRI_LANKA_DISTRICTS_GEO[0];

  const hasCustomGps =
    rawLat !== null &&
    rawLng !== null &&
    !Number.isNaN(Number(rawLat)) &&
    !Number.isNaN(Number(rawLng)) &&
    Number(rawLat) >= 5.5 &&
    Number(rawLat) <= 10.2 &&
    Number(rawLng) >= 79.3 &&
    Number(rawLng) <= 82.2;

  const lat = hasCustomGps ? Number(rawLat) : districtMeta.lat;
  const lng = hasCustomGps ? Number(rawLng) : districtMeta.lng;
  const radiusMeters = hasCustomGps ? 12000 : 18000;

  const searchLocationLabel = hasCustomGps ? 'Near Your Location' : `${districtMeta.name} District`;
  const textQuery = [
    keyword,
    category.googleQuery,
    hasCustomGps ? 'Sri Lanka' : `${districtMeta.name} Sri Lanka`,
  ]
    .filter(Boolean)
    .join(' ');

  // 100% free live Sri Lanka directory via OpenStreetMap Overpass + Nominatim (zero paid API cost)
  const safeKw = keyword.replace(/["\\]/g, '').trim();
  const overpassQuery = `[out:json][timeout:10];
(
  nwr["shop"~"${category.osmShopRegex}",i]["name"](around:${radiusMeters},${lat},${lng});
  nwr["shop"]["name"~"${category.osmNameRegex}",i](around:${radiusMeters},${lat},${lng});
  nwr["craft"~"electrician|plumber|hvac|carpenter|metal_construction|painter|roofer",i]["name"](around:${radiusMeters},${lat},${lng});
);
out center 45;`;

  const [bluStores, osmElements, nomStores] = await Promise.all([
    fetchApprovedBluStores({
      districtName: districtMeta.name,
      categoryId: category.id,
      keyword: safeKw,
      lat,
      lng,
    }),
    queryOverpass(overpassQuery),
    fetchNominatimStores({
      query: [safeKw, category.id === 'all' ? 'hardware' : category.shortLabel, districtMeta.name]
        .filter(Boolean)
        .join(' '),
      lat,
      lng,
      districtName: districtMeta.name,
      categoryLabel: category.shortLabel,
    }),
  ]);

  const osmStores: LiveHardwareStore[] = osmElements
    .map((el): LiveHardwareStore | null => {
      const tags = el.tags || {};
      const name = (tags.name || tags['name:en'] || '').trim();
      const pLat = el.lat ?? el.center?.lat;
      const pLng = el.lon ?? el.center?.lon;
      if (!name || pLat === undefined || pLng === undefined) return null;

      return {
        id: `osm_${el.type}_${el.id}`,
        name,
        address: formatOsmAddress(tags, districtMeta.name),
        district: tags['addr:city'] || tags['addr:town'] || districtMeta.name,
        categoryLabel: formatOsmCategory(tags, category.shortLabel),
        phone: tags.phone || tags['contact:phone'] || tags['contact:mobile'] || null,
        website: tags.website || tags['contact:website'] || null,
        openingHours: tags.opening_hours || null,
        lat: pLat,
        lng: pLng,
        distanceKm: haversineKm(lat, lng, pLat, pLng),
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${tags['addr:street'] || districtMeta.name} Sri Lanka`)}`,
        source: 'osm',
      };
    })
    .filter((item): item is LiveHardwareStore => item !== null);

  let merged = dedupeAndSort([...osmStores, ...nomStores]);

  if (safeKw) {
    const kwLower = safeKw.toLowerCase();
    const matched = merged.filter(
      (s) =>
        s.name.toLowerCase().includes(kwLower) ||
        s.address.toLowerCase().includes(kwLower) ||
        s.categoryLabel.toLowerCase().includes(kwLower)
    );
    if (matched.length > 0) {
      merged = matched;
    }
  }

  if (merged.length < 4 && category.id !== 'all') {
    const broaderQl = `[out:json][timeout:8];
(
  nwr["shop"~"hardware|doityourself|building_materials|electrical|trade|paint",i]["name"](around:25000,${lat},${lng});
);
out center 25;`;
    const broadEls = await queryOverpass(broaderQl);
    const broadStores: LiveHardwareStore[] = broadEls
      .map((el): LiveHardwareStore | null => {
        const tags = el.tags || {};
        const name = (tags.name || tags['name:en'] || '').trim();
        const pLat = el.lat ?? el.center?.lat;
        const pLng = el.lon ?? el.center?.lon;
        if (!name || pLat === undefined || pLng === undefined) return null;
        return {
          id: `osm_${el.type}_${el.id}`,
          name,
          address: formatOsmAddress(tags, districtMeta.name),
          district: tags['addr:city'] || tags['addr:town'] || districtMeta.name,
          categoryLabel: formatOsmCategory(tags, 'Hardware Store'),
          phone: tags.phone || tags['contact:phone'] || null,
          website: tags.website || tags['contact:website'] || null,
          openingHours: tags.opening_hours || null,
          lat: pLat,
          lng: pLng,
          distanceKm: haversineKm(lat, lng, pLat, pLng),
          mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${districtMeta.name} Sri Lanka`)}`,
          source: 'osm',
        };
      })
      .filter((item): item is LiveHardwareStore => item !== null);
    merged = dedupeAndSort([...merged, ...broadStores]);
  }

  // Always pin admin-approved Blu Verified Hardware Stores at the very top
  const bluKeys = new Set(bluStores.map((s) => normalizeNameKey(s.name)));
  const nonDupOsm = merged.filter((s) => !bluKeys.has(normalizeNameKey(s.name)));
  const combined = [...bluStores, ...nonDupOsm].slice(0, 28);

  return NextResponse.json(
    {
      stores: combined,
      meta: {
        source: bluStores.length > 0 ? 'blu+osm' : 'osm',
        bluVerifiedCount: bluStores.length,
        category: category.id,
        categoryLabel: category.label,
        district: districtMeta.name,
        locationLabel: searchLocationLabel,
        lat,
        lng,
        query: textQuery,
      },
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
      },
    }
  );
}
