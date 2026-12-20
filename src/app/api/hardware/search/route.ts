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
  openNow: boolean | null;
  rating: number | null;
  reviewCount: number | null;
  lat: number;
  lng: number;
  distanceKm: number;
  mapsUrl: string;
  source: 'google' | 'osm';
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
    if (!existing || (store.phone && !existing.phone) || (store.rating && !existing.rating)) {
      seen.set(key, store);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.distanceKm - b.distanceKm);
}

interface GooglePlaceItem {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  primaryTypeDisplayName?: { text?: string };
  location?: { latitude?: number; longitude?: number };
}

async function fetchFromGooglePlaces(params: {
  apiKey: string;
  textQuery: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  districtName: string;
  categoryLabel: string;
}): Promise<LiveHardwareStore[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': params.apiKey,
        'X-Goog-FieldMask': [
          'places.id',
          'places.displayName',
          'places.formattedAddress',
          'places.nationalPhoneNumber',
          'places.internationalPhoneNumber',
          'places.websiteUri',
          'places.googleMapsUri',
          'places.rating',
          'places.userRatingCount',
          'places.regularOpeningHours.openNow',
          'places.primaryTypeDisplayName',
          'places.location',
        ].join(','),
      },
      body: JSON.stringify({
        textQuery: params.textQuery,
        regionCode: 'LK',
        maxResultCount: 20,
        locationBias: {
          circle: {
            center: { latitude: params.lat, longitude: params.lng },
            radius: Math.min(params.radiusMeters, 50000),
          },
        },
      }),
    });

    if (!res.ok) return [];
    const data = (await res.json()) as { places?: GooglePlaceItem[] };
    const places = data.places || [];

    return places
      .filter((p) => p.displayName?.text && p.location?.latitude && p.location?.longitude)
      .map((p, idx) => {
        const pLat = p.location!.latitude!;
        const pLng = p.location!.longitude!;
        const name = p.displayName!.text!.trim();
        return {
          id: `g_${p.id || idx}`,
          name,
          address: p.formattedAddress || `${params.districtName}, Sri Lanka`,
          district: params.districtName,
          categoryLabel: p.primaryTypeDisplayName?.text || params.categoryLabel,
          phone: p.nationalPhoneNumber || p.internationalPhoneNumber || null,
          website: p.websiteUri || null,
          openingHours: null,
          openNow: typeof p.regularOpeningHours?.openNow === 'boolean' ? p.regularOpeningHours.openNow : null,
          rating: typeof p.rating === 'number' ? p.rating : null,
          reviewCount: typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
          lat: pLat,
          lng: pLng,
          distanceKm: haversineKm(params.lat, params.lng, pLat, pLng),
          mapsUrl:
            p.googleMapsUri ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${p.formattedAddress || params.districtName} Sri Lanka`)}`,
          source: 'google' as const,
        };
      });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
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

async function fetchNominatimFallback(params: {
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
          openNow: null,
          rating: null,
          reviewCount: null,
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

  // 1. Primary: Google Places API (New) when GOOGLE_PLACES_API_KEY or GOOGLE_MAPS_API_KEY is configured
  const googleKey =
    process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';

  if (googleKey) {
    const googleStores = await fetchFromGooglePlaces({
      apiKey: googleKey,
      textQuery,
      lat,
      lng,
      radiusMeters,
      districtName: districtMeta.name,
      categoryLabel: category.shortLabel,
    });

    if (googleStores.length > 0) {
      return NextResponse.json(
        {
          stores: dedupeAndSort(googleStores),
          meta: {
            source: 'google',
            googlePlacesConfigured: true,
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
            'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
          },
        }
      );
    }
  }

  // 2. Live Zero-Key Fallback: OpenStreetMap Overpass + Nominatim live Sri Lanka stores
  const safeKw = keyword.replace(/["\\]/g, '').trim();
  const overpassQuery = `[out:json][timeout:10];
(
  nwr["shop"~"${category.osmShopRegex}",i]["name"](around:${radiusMeters},${lat},${lng});
  nwr["shop"]["name"~"${category.osmNameRegex}",i](around:${radiusMeters},${lat},${lng});
  nwr["craft"~"electrician|plumber|hvac|carpenter|metal_construction|painter|roofer",i]["name"](around:${radiusMeters},${lat},${lng});
);
out center 45;`;

  const [osmElements, nomStores] = await Promise.all([
    queryOverpass(overpassQuery),
    fetchNominatimFallback({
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
        openNow: null,
        rating: null,
        reviewCount: null,
        lat: pLat,
        lng: pLng,
        distanceKm: haversineKm(lat, lng, pLat, pLng),
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${tags['addr:street'] || districtMeta.name} Sri Lanka`)}`,
        source: 'osm' as const,
      };
    })
    .filter((item): item is LiveHardwareStore => item !== null);

  // Merge OSM + Nominatim and apply optional keyword filter cleanly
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

  // If a hyper-specific category is sparse in a rural area, broaden to nearby general hardware depots within 25km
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
          openNow: null,
          rating: null,
          reviewCount: null,
          lat: pLat,
          lng: pLng,
          distanceKm: haversineKm(lat, lng, pLat, pLng),
          mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${districtMeta.name} Sri Lanka`)}`,
          source: 'osm' as const,
        };
      })
      .filter((item): item is LiveHardwareStore => item !== null);
    merged = dedupeAndSort([...merged, ...broadStores]);
  }

  return NextResponse.json(
    {
      stores: merged.slice(0, 24),
      meta: {
        source: 'osm',
        googlePlacesConfigured: false,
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
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
      },
    }
  );
}
