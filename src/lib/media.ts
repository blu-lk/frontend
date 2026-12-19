import { resolveMediaUrl } from './api';

const STUDIO_FALLBACK_PHOTOS = [
  '/images/workforce/electrical-craft.jpg',
  '/images/workforce/solar-colombo.jpg',
  '/images/workforce/hvac-plant.jpg',
  '/images/workforce/hero-technician.jpg',
];

const EDITORIAL_BLOG_PHOTOS = [
  '/images/workforce/electrical-craft.jpg',
  '/images/workforce/solar-colombo.jpg',
  '/images/workforce/hvac-plant.jpg',
  '/images/workforce/hero-technician.jpg',
];

const CATEGORY_PHOTO_MAP: [RegExp, string][] = [
  [/appliance|ac|cool|hvac|refrig/i, '/images/workforce/hvac-plant.jpg'],
  [/solar|pv|renew|energy/i, '/images/workforce/solar-colombo.jpg'],
  [/electr|light|power|wire|switch/i, '/images/workforce/electrical-craft.jpg'],
  [/plumb|mep|mech|auto|weld|industr|maint/i, '/images/workforce/hero-technician.jpg'],
];

export function isPlaceholderAsset(url?: string | null): boolean {
  if (!url) return true;
  return /default\.png|default\.jpg|placeholder|ChatGPT-Image/i.test(url);
}

export function getCategoryPhoto(name: string, dbUrl?: string | null, index = 0): string {
  const resolved = resolveMediaUrl(dbUrl);
  if (resolved && !isPlaceholderAsset(resolved)) {
    return resolved;
  }
  for (const [pattern, fallback] of CATEGORY_PHOTO_MAP) {
    if (pattern.test(name)) return fallback;
  }
  return STUDIO_FALLBACK_PHOTOS[index % STUDIO_FALLBACK_PHOTOS.length];
}

export function getServicePhoto(
  name: string,
  categoryName?: string | null,
  attachments?: string[] | null,
  index = 0
): string {
  const first = attachments?.find((a) => !isPlaceholderAsset(a));
  const resolved = resolveMediaUrl(first);
  if (resolved) return resolved;

  const haystack = `${name} ${categoryName || ''}`;
  for (const [pattern, fallback] of CATEGORY_PHOTO_MAP) {
    if (pattern.test(haystack)) return fallback;
  }
  return STUDIO_FALLBACK_PHOTOS[index % STUDIO_FALLBACK_PHOTOS.length];
}

export function getBlogPhoto(id: number, attachments?: string[] | null): string {
  const first = attachments?.find((a) => !isPlaceholderAsset(a));
  const resolved = resolveMediaUrl(first);
  if (resolved) return resolved;
  return EDITORIAL_BLOG_PHOTOS[Math.abs(id) % EDITORIAL_BLOG_PHOTOS.length];
}
