import type { MetadataRoute } from 'next';
import { apiFetch } from '@/lib/api';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    '',
    '/services',
    '/categories',
    '/blog',
    '/about',
    '/partner',
    '/contact',
    '/tools',
    '/tools/card',
    '/tools/portfolio',
    '/tools/warranty',
    '/tools/electricity',
    '/tools/bookings',
    '/tools/home',
    '/tools/estimate',
    '/tools/studio',
    '/tools/sign',
    '/tools/business',
    '/tools/pdf',
    '/tools/sheets',
    '/tools/docs',
    '/tools/image',
    '/tools/qr',
    '/tools/diagrams',
    '/tools/developer',
    '/legal/privacy-policy',
    '/legal/terms',
    '/legal/refund-policy',
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: new Date(),
    changeFrequency: p === '' || p === '/services' || p === '/blog' ? 'daily' : 'weekly',
    priority: p === '' ? 1.0 : p === '/services' || p === '/tools' ? 0.9 : 0.7,
  }));

  try {
    const [svcRes, blogRes] = await Promise.allSettled([
      apiFetch<{ data?: { id: number }[] }>('/api/web/services?per_page=50&page=1', {
        token: null,
        cache: 'no-store',
      }),
      apiFetch<{ data?: { id: number; created_at?: string }[] }>('/api/web/blogs', {
        token: null,
        cache: 'no-store',
      }),
    ]);

    if (svcRes.status === 'fulfilled') {
      for (const s of svcRes.value.data || []) {
        entries.push({
          url: `${SITE_URL}/services/${s.id}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      }
    }

    if (blogRes.status === 'fulfilled') {
      for (const b of blogRes.value.data || []) {
        entries.push({
          url: `${SITE_URL}/blog/${b.id}`,
          lastModified: b.created_at ? new Date(b.created_at) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.75,
        });
      }
    }
  } catch {
    // static sitemap entries remain intact
  }

  return entries;
}
