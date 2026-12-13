import { resolveMediaUrl } from './api';

const STUDIO_FALLBACK_PHOTOS = [
  '/images/studio/hero-residence.jpg',
  '/images/studio/trade-cooling.jpg',
  '/images/studio/trade-electrical.jpg',
  '/images/studio/trade-cleaning.jpg',
  '/images/studio/trade-craft.jpg',
];

const EDITORIAL_BLOG_PHOTOS = [
  '/images/studio/hero-residence.jpg',
  '/images/studio/trade-cleaning.jpg',
  '/images/studio/trade-cooling.jpg',
  '/images/studio/trade-electrical.jpg',
  '/images/studio/trade-craft.jpg',
  '/images/editorial/how_often_should_you_repaint.png',
];

const CATEGORY_PHOTO_MAP: [RegExp, string][] = [
  [/appliance|ac|cool|hvac/i, '/images/studio/trade-cooling.jpg'],
  [/electr|light|power|wire/i, '/images/studio/trade-electrical.jpg'],
  [/clean|hygiene|sanit|kitchen/i, '/images/studio/trade-cleaning.jpg'],
  [/repair|plumb|handy|carp|fix|maint/i, '/images/studio/trade-craft.jpg'],
  [/paint|decor|wood|furnit|home/i, '/images/studio/hero-residence.jpg'],
  [/outdoor|garden|property|moving|deliver/i, '/images/editorial/wooden_chair_restoration_1.png'],
  [/beauty|wellness|event|life|cook|care/i, '/images/studio/trade-cleaning.jpg'],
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
